// backend/routes/authRoutes.js
const express = require("express");
const router  = express.Router();

const { login, register, googleAuth, getUsers, toggleAdmin, deleteUser } = require("../controller/authController");
const { protect }   = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Public
router.post("/login",    login);
router.post("/register", register);
router.post("/google",   googleAuth);

// Admin — user management
router.get("/users",              protect, adminOnly, getUsers);
router.put("/users/:id/toggle",   protect, adminOnly, toggleAdmin);
router.delete("/users/:id",       protect, adminOnly, deleteUser);

module.exports = router;