// backend/middleware/authMiddleware.js
// FIXED: was using ES Module syntax (import/export) — backend uses CommonJS (require)
// FIXED: now fetches full user from DB so req.user.isAdmin works correctly

const jwt  = require("jsonwebtoken");
const User = require("../model/User");

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // { id }

    // Fetch full user so req.user.isAdmin is available for adminMiddleware
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(401).json({ message: "User not found" });

    req.user = user; // { _id, name, email, isAdmin, ... }
    next();
  } catch {
    res.status(401).json({ message: "Token is not valid" });
  }
};

module.exports = { protect };