const express = require("express");
const { db } = require("../firebase");
const { ROLES, RESTAURANT_TRANSITIONS } = require("../constants");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

// All routes below require restaurant partner role
router.use(requireAuth, requireRole(ROLES.RESTAURANT));

async function getOwnedRestaurantRef(ownerId) {
  const directRef = db.collection("restaurants").doc(ownerId);
  const directSnap = await directRef.get();
  if (directSnap.exists) return directRef;

  const q = await db
    .collection("restaurants")
    .where("ownerId", "==", ownerId)
    .limit(1)
    .get();
  if (q.empty) return null;
  return q.docs[0].ref;
}

// POST /api/restaurant/menu
router.post("/menu", async (req, res, next) => {
  try {
    const restRef = await getOwnedRestaurantRef(req.user.uid);
    if (!restRef) {
      return res.status(404).json({ error: "Restaurant profile not found for this account." });
    }

    const { name, description = "", price, category = "Main Course", isVeg = true, isAvailable = true, imageUrl = "" } = req.body || {};
    if (!name || price === undefined || !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ error: "name and valid non-negative price are required." });
    }

    const now = new Date().toISOString();
    const item = {
      restaurantId: restRef.id,
      name: String(name).trim(),
      description: String(description).trim(),
      price: Number(price),
      category: String(category).trim(),
      isVeg: Boolean(isVeg),
      isAvailable: Boolean(isAvailable),
      imageUrl: String(imageUrl).trim(),
      createdAt: now,
      updatedAt: now,
    };

    const ref = await restRef.collection("menu").add(item);
    return res.status(201).json({ item: { id: ref.id, ...item } });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/restaurant/menu/:itemId
router.patch("/menu/:itemId", async (req, res, next) => {
  try {
    const restRef = await getOwnedRestaurantRef(req.user.uid);
    if (!restRef) {
      return res.status(404).json({ error: "Restaurant profile not found." });
    }

    const itemRef = restRef.collection("menu").doc(req.params.itemId);
    const snap = await itemRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: "Menu item not found." });
    }

    const allowed = ["name", "description", "price", "category", "isVeg", "isAvailable", "imageUrl"];
    const updates = { updatedAt: new Date().toISOString() };
    for (const key of allowed) {
      if (req.body && req.body[key] !== undefined) {
        updates[key] = key === "price" ? Number(req.body[key]) : req.body[key];
      }
    }

    await itemRef.update(updates);
    const updated = await itemRef.get();
    return res.json({ item: { id: updated.id, ...updated.data() } });
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/restaurant/menu/:itemId
router.delete("/menu/:itemId", async (req, res, next) => {
  try {
    const restRef = await getOwnedRestaurantRef(req.user.uid);
    if (!restRef) {
      return res.status(404).json({ error: "Restaurant profile not found." });
    }

    const itemRef = restRef.collection("menu").doc(req.params.itemId);
    const snap = await itemRef.get();
    if (!snap.exists) {
      return res.status(404).json({ error: "Menu item not found." });
    }

    await itemRef.delete();
    return res.json({ deleted: true, itemId: req.params.itemId });
  } catch (err) {
    return next(err);
  }
});

// GET /api/restaurant/orders
router.get("/orders", async (req, res, next) => {
  try {
    const snap = await db
      .collection("orders")
      .where("restaurantOwnerId", "==", req.user.uid)
      .orderBy("createdAt", "desc")
      .get();

    const orders = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.json({ orders });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/restaurant/orders/:orderId/status
router.patch("/orders/:orderId/status", async (req, res, next) => {
  try {
    const { status } = req.body || {};
    const orderRef = db.collection("orders").doc(req.params.orderId);
    const snap = await orderRef.get();

    if (!snap.exists) {
      return res.status(404).json({ error: "Order not found." });
    }

    const order = snap.data();
    if (order.restaurantOwnerId !== req.user.uid) {
      return res.status(403).json({ error: "Forbidden. You do not own this order's restaurant." });
    }

    const allowedNext = RESTAURANT_TRANSITIONS[order.status] || [];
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

module.exports = router;
