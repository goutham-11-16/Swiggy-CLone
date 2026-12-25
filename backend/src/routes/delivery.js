const express = require("express");
const { db } = require("../firebase");
const { ROLES, ORDER_STATUS, DELIVERY_TRANSITIONS } = require("../constants");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// All routes below require delivery partner role
router.use(requireAuth, requireRole(ROLES.DELIVERY));

// PATCH /api/delivery/availability
router.patch("/availability", async (req, res, next) => {
  try {
    const { isOnline } = req.body || {};
    if (typeof isOnline !== "boolean") {
      return res.status(400).json({ error: "isOnline (boolean) is required." });
    }

    const now = new Date().toISOString();
    await db.collection("users").doc(req.user.uid).update({ isOnline, updatedAt: now });
    return res.json({ isOnline, updatedAt: now });
  } catch (err) {
    return next(err);
  }
});

// GET /api/delivery/orders/available
router.get("/orders/available", async (req, res, next) => {
  try {
    const snap = await db
      .collection("orders")
      .where("status", "==", ORDER_STATUS.READY_FOR_PICKUP)
      .where("deliveryPartnerId", "==", null)
      .orderBy("createdAt", "desc")
      .get();

    const orders = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

// POST /api/delivery/orders/:orderId/accept
router.post("/orders/:orderId/accept", async (req, res, next) => {
  try {
    const orderRef = db.collection("orders").doc(req.params.orderId);
    const now = new Date().toISOString();

    const updatedOrder = await db.runTransaction(async (tx) => {
      const snap = await tx.get(orderRef);
      if (!snap.exists) {
        const err = new Error("Order not found.");
        err.status = 404;
        throw err;
      }
      const order = snap.data();
      if (order.status !== ORDER_STATUS.READY_FOR_PICKUP) {
        const err = new Error(`Order is not ready for pickup (current: ${order.status}).`);
        err.status = 400;
        throw err;
      }
      if (order.deliveryPartnerId) {
        const err = new Error("Order has already been accepted by another delivery partner.");
        err.status = 409;
        throw err;
      }

      tx.update(orderRef, {
        deliveryPartnerId: req.user.uid,
        deliveryPartnerName: req.user.profile?.name || "",
        updatedAt: now,
      });

      return {
        id: snap.id,
        ...order,
        deliveryPartnerId: req.user.uid,
        deliveryPartnerName: req.user.profile?.name || "",
        updatedAt: now,
      };
    });

    return res.json({ order: updatedOrder });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    return next(err);
  }
});

// PATCH /api/delivery/orders/:orderId/status
router.patch("/orders/:orderId/status", async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const orderRef = db.collection("orders").doc(req.params.orderId);
    const snap = await orderRef.get();

    if (!snap.exists) {
      return res.status(404).json({ error: "Order not found." });
    }

    const order = snap.data();
    if (order.deliveryPartnerId !== req.user.uid) {
      return res.status(403).json({ error: "Forbidden. You are not assigned to this order." });
    }

    const allowedNext = DELIVERY_TRANSITIONS[order.status] || [];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({
        error: `Cannot change order from ${order.status} to ${status}. Allowed: ${allowedNext.join(", ") || "none"}.`,
      });
    }

    const now = new Date().toISOString();
    const statusHistory = [
      ...(order.statusHistory || []),
      { status, updatedBy: req.user.uid, updatedAt: now },
    ];

    await orderRef.update({ status, statusHistory, updatedAt: now });
    return res.json({ order: { id: snap.id, ...order, status, statusHistory, updatedAt: now } });
  } catch (err) {
    return next(err);
  }
});

// GET /api/delivery/orders/history
router.get("/orders/history", async (req, res, next) => {
  try {
    const snap = await db
      .collection("orders")
      .where("deliveryPartnerId", "==", req.user.uid)
      .orderBy("createdAt", "desc")
      .get();

    const orders = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    const delivered = orders.filter((o) => o.status === ORDER_STATUS.DELIVERED);
    const totalEarnings = delivered.reduce((sum, o) => sum + (Number(o.deliveryFee) || 0), 0);

    return res.json({
      orders,
      summary: {
        completedDeliveries: delivered.length,
        totalEarnings,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
