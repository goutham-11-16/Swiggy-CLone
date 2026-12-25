const express = require("express");
const { auth, db } = require("../firebase");
const { VALID_ROLES, ROLES } = require("../constants");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// POST /api/auth/register
// Creates a Firebase Auth user + Firestore profile document with the requested role.
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, role, phone = "", address = "", restaurant } = req.body || {};

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: "name, email, password, and role are required." });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: `role must be one of: ${VALID_ROLES.join(", ")}` });
    }

    const userRecord = await auth.createUser({
      email: String(email).trim().toLowerCase(),
      password: String(password),
      displayName: String(name).trim(),
    });

    await auth.setCustomUserClaims(userRecord.uid, { role });

    const now = new Date().toISOString();
    const profile = {
      uid: userRecord.uid,
      name: String(name).trim(),
      email: userRecord.email,
      role,
      phone: String(phone).trim(),
      address: String(address).trim(),
      isOnline: role === ROLES.DELIVERY ? false : null,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection("users").doc(userRecord.uid).set(profile);

    // If registering as a restaurant partner, create their restaurant doc too.
    let restaurantDoc = null;
    if (role === ROLES.RESTAURANT) {
      restaurantDoc = {
        ownerId: userRecord.uid,
        name: restaurant?.name ? String(restaurant.name).trim() : `${profile.name}'s Kitchen`,
        cuisine: Array.isArray(restaurant?.cuisine) ? restaurant.cuisine : ["Indian"],
        address: restaurant?.address ? String(restaurant.address).trim() : profile.address,
        rating: 4.0,
        deliveryTimeMins: Number(restaurant?.deliveryTimeMins) || 30,
        costForTwo: Number(restaurant?.costForTwo) || 400,
        imageUrl: restaurant?.imageUrl ? String(restaurant.imageUrl) : "",
        isOpen: true,
        createdAt: now,
        updatedAt: now,
      };
      await db.collection("restaurants").doc(userRecord.uid).set(restaurantDoc);
      restaurantDoc = { id: userRecord.uid, ...restaurantDoc };
    }

    const customToken = await auth.createCustomToken(userRecord.uid, { role });

    return res.status(201).json({
      user: profile,
      restaurant: restaurantDoc,
      customToken,
      note: "Exchange customToken using Firebase Client SDK signInWithCustomToken() or sign in with email/password.",
    });
  } catch (err) {
    if (err.code === "auth/email-already-exists") {
      return res.status(409).json({ error: "An account with this email already exists." });
    }
    if (err.code === "auth/invalid-password") {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }
    return next(err);
  }
});

// POST /api/auth/login
// Verifies a Firebase ID token sent from the client SDK and returns the user profile.
// (Clients should sign in with Firebase Auth SDK signInWithEmailAndPassword and send idToken.)
router.post("/login", async (req, res, next) => {
  try {
    const { idToken } = req.body || {};
    if (!idToken) {
      return res.status(400).json({
        error: "idToken is required. Sign in with Firebase Auth client SDK and pass the ID token.",
      });
    }

    const decoded = await auth.verifyIdToken(idToken);
    const snap = await db.collection("users").doc(decoded.uid).get();
    if (!snap.exists) {
      return res.status(404).json({ error: "User profile not found in Firestore." });
    }

    return res.json({ user: snap.data() });
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired idToken." });
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res) => {
  if (!req.user.profile) {
    return res.status(404).json({ error: "User profile not found." });
  }
  return res.json({ user: req.user.profile });
});

module.exports = router;
