const express = require("express");
const {
    getDashboardStats,
    getAllOrders
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const router = express.Router();

router.get("/stats", protect, adminOnly, getDashboardStats);
router.get("/orders", protect, adminOnly, getAllOrders);

module.exports = router;
