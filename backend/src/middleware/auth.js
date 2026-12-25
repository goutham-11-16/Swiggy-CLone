const { auth, db } = require("../firebase");

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    if (!header.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "Missing Authorization header. Send 'Authorization: Bearer <Firebase_ID_Token>'.",
      });
    }

    const token = header.slice("Bearer ".length).trim();
    const decoded = await auth.verifyIdToken(token);

    const userSnap = await db.collection("users").doc(decoded.uid).get();
    const profile = userSnap.exists ? userSnap.data() : null;

    req.user = {
      uid: decoded.uid,
      email: decoded.email || profile?.email || "",
      role: profile?.role || decoded.role || null,
      profile,
    };

    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired auth token." });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(403).json({
        error: "User profile/role not found. Complete registration via POST /api/auth/register.",
      });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: `Forbidden. Required role: ${allowedRoles.join(" or ")}.`,
      });
    }
    return next();
  };
}

module.exports = { requireAuth, requireRole };
