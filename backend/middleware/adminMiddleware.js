// backend/middleware/adminMiddleware.js
// FIXED: was using ES Module syntax (import/export) — backend uses CommonJS (require)

const adminOnly = (req, res, next) => {
  // protect middleware must run before this — it sets req.user
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized — not logged in" });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Access denied — admin only" });
  }

  next();
};

module.exports = { adminOnly };