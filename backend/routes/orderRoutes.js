const express = require("express");
const {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderStatus
} = require("../controllers/orderController");
const { protect } = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");

const router = express.Router();

router.post("/", protect, createOrder);
router.get("/", protect, getMyOrders);
router.get("/:id", protect, validateObjectId("id"), getOrderById);
router.put("/:id/status", protect, adminOnly, validateObjectId("id"), updateOrderStatus);

module.exports = router;
