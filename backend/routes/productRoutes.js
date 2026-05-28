// backend/routes/productRoutes.js
const express = require("express");
const router  = express.Router();

const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require("../controller/ProductController");
const { protect }   = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Public — anyone can read products
router.get("/products",     getProducts);
router.get("/products/:id", getProductById);

// Admin only — create, update, delete
router.post("/products",        protect, adminOnly, createProduct);
router.put("/products/:id",     protect, adminOnly, updateProduct);
router.delete("/products/:id",  protect, adminOnly, deleteProduct);

module.exports = router;