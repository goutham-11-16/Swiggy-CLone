const express = require("express");
const { db } = require("../firebase");

const router = express.Router();

// GET /api/restaurants?search=...&cuisine=...&openOnly=true
router.get("/", async (req, res, next) => {
  try {
    const { search = "", cuisine = "", openOnly = "" } = req.query;
    const snap = await db.collection("restaurants").get();

    let restaurants = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    if (openOnly === "true") {
      restaurants = restaurants.filter((r) => r.isOpen === true);
    }

    if (cuisine) {
      const target = String(cuisine).trim().toLowerCase();
      restaurants = restaurants.filter(
        (r) =>
          Array.isArray(r.cuisine) &&
          r.cuisine.some((c) => String(c).toLowerCase().includes(target))
      );
    }

    if (search) {
      const q = String(search).trim().toLowerCase();
      restaurants = restaurants.filter(
        (r) =>
          String(r.name || "").toLowerCase().includes(q) ||
          (Array.isArray(r.cuisine) &&
            r.cuisine.some((c) => String(c).toLowerCase().includes(q)))
      );
    }

    return res.json({ restaurants });
  } catch (err) {
    return next(err);
  }
});

// GET /api/restaurants/:id
// Returns restaurant details and its menu items.
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const restRef = db.collection("restaurants").doc(id);
    const restSnap = await restRef.get();

    if (!restSnap.exists) {
      return res.status(404).json({ error: "Restaurant not found." });
    }

    const menuSnap = await restRef.collection("menu").get();
    const menu = menuSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

    return res.json({
      restaurant: { id: restSnap.id, ...restSnap.data() },
      menu,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
