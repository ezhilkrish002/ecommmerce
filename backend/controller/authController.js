// backend/controller/authController.js

const User = require("../model/User");
const jwt  = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const SALT_ROUNDS = Number(process.env.SALT_ROUNDS) || 10;

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// ── REGISTER ──────────────────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters" });

    const existing = await User.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({ name, email, password: hashedPassword });

    res.status(201).json({
      _id:     user._id,
      name:    user.name,
      email:   user.email,
      isAdmin: user.isAdmin,
      token:   generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "No account found with this email" });

    // Google-only accounts (password = Firebase UID, not bcrypt hash)
    if (!user.password.startsWith("$2"))
      return res.status(401).json({ message: "This account uses Google Sign-In. Please use Google login." });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: "Incorrect password" });

    res.json({
      _id:      user._id,
      name:     user.name,
      email:    user.email,
      isAdmin:  user.isAdmin,
      photoURL: user.photoURL || null,
      token:    generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── GOOGLE AUTH ───────────────────────────────────────────────────────────────
const googleAuth = async (req, res) => {
  try {
    const { name, email, uid, photoURL } = req.body;

    if (!email || !uid)
      return res.status(400).json({ message: "Invalid Google credentials" });

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: name || "User",
        email,
        password: uid,
        photoURL: photoURL || "",
        isAdmin: false,
      });
    } else if (photoURL && user.photoURL !== photoURL) {
      user.photoURL = photoURL;
      await user.save();
    }

    res.json({
      _id:      user._id,
      name:     user.name,
      email:    user.email,
      isAdmin:  user.isAdmin,
      photoURL: user.photoURL || photoURL || null,
      token:    generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── GET ALL USERS (admin only) ────────────────────────────────────────────────
const getUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── TOGGLE ADMIN (admin only) ─────────────────────────────────────────────────
const toggleAdmin = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.isAdmin = !user.isAdmin;
    await user.save();

    res.json({ _id: user._id, name: user.name, email: user.email, isAdmin: user.isAdmin });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── DELETE USER (admin only) ──────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, googleAuth, getUsers, toggleAdmin, deleteUser };