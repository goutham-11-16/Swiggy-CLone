const express = require("express");
const { db } = require("../firebase");
const { ROLES, ORDER_STATUS, DEFAULT_DELIVERY_FEE } = require("../constants");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// POST /api/orders (Customer places a new order)
router.post("/", requireAuth, requireRole(ROLES.CUSTOMER), async (req, res, next) => {
  try {
    const { restaurantId, items, deliveryAddress } = req.body || {};

    if (!restaurantId || !Array.isArray(items) || items.length === 0 || !deliveryAddress) {
      return res.status(400).json({
        error: "restaurantId, non-empty items array, and deliveryAddress are required.",
      });
    }

    const restRef = db.collection("restaurants").doc(restaurantId);
    const restSnap = await restRef.get();
    if (!restSnap.exists) {
      return res.status(404).json({ error: "Restaurant not found." });
    }
    const restaurant = restSnap.data();

    // Look up authoritative menu prices from Firestore
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!item.itemId || !Number.isFinite(qty) || qty <= 0) {
        return res.status(400).json({ error: "Each item needs itemId and positive quantity." });
      }
      const menuSnap = await restRef.collection("menu").doc(item.itemId).get();
      if (!menuSnap.exists) {
        return res.status(404).json({ error: `Menu item not found: ${item.itemId}` });
      }
      const menuData = menuSnap.data();
      if (menuData.isAvailable === false) {
        return res.status(400).json({ error: `Menu item is out of stock: ${menuData.name}` });
      }
      const lineTotal = Number(menuData.price) * qty;
      subtotal += lineTotal;
      orderItems.push({
        itemId: menuSnap.id,
        name: menuData.name,
        price: Number(menuData.price),
        quantity: qty,
      });
    }

    const deliveryFee = DEFAULT_DELIVERY_FEE;
    const total = subtotal + deliveryFee;
    const now = new Date().toISOString();

    const orderData = {
      customerId: req.user.uid,
      customerName: req.user.profile?.name || "",
      restaurantId,
      restaurantName: restaurant.name || "",
      restaurantAddress: restaurant.address || "",
      restaurantOwnerId: restaurant.ownerId,
      deliveryPartnerId: null,
      items: orderItems,
      subtotal,
      deliveryFee,
      total,
      deliveryAddress: String(deliveryAddress).trim(),
      status: ORDER_STATUS.PLACED,
      statusHistory: [
        { status: ORDER_STATUS.PLACED, updatedBy: req.user.uid, updatedAt: now },
      ],
      createdAt: now,
      updatedAt: now,
    };

    const ref = await db.collection("orders").add(orderData);
    return res.status(201).json({ order: { id: ref.id, ...orderData } });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/my (Customer's active & past orders)
router.get("/my", requireAuth, requireRole(ROLES.CUSTOMER), async (req, res, next) => {
  try {
    const snap = await db
      .collection("orders")
      .where("customerId", "==", req.user.uid)
      .orderBy("createdAt", "desc")
      .get();

    const orders = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

// GET /api/orders/:id (Authorized participants only)
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const snap = await db.collection("orders").doc(req.params.id).get();
    if (!snap.exists) {
      return res.status(404).json({ error: "Order not found." });
    }
    const order = { id: snap.id, ...snap.data() };
    const uid = req.user.uid;
    const isParticipant =
      order.customerId === uid ||
      order.restaurantOwnerId === uid ||
      order.deliveryPartnerId === uid ||
      (req.user.role === ROLES.DELIVERY &&
        order.status === ORDER_STATUS.READY_FOR_PICKUP &&
        !order.deliveryPartnerId);

    if (!isParticipant) {
      return res.status(403).json({ error: "Forbidden." });
    }

    return res.json({ order });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
