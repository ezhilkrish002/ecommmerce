const express = require("express");
const router = express.Router();

const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder
} = require("../controller/OrderController");

// CREATE
router.post("/orders", createOrder);

// READ (all orders)
router.get("/orders", getOrders);

// READ (single order)
router.get("/orders/:id", getOrderById);

// UPDATE
router.put("/orders/:id", updateOrder);

// DELETE
router.delete("/orders/:id", deleteOrder);

module.exports = router;