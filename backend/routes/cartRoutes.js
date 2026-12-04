const express = require("express");
const {
    getCart,
    addToCart,
    removeFromCart
} = require("../controllers/cartController");
const { protect } = require("../middleware/authMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");

const router = express.Router();

router.get("/", protect, getCart);
router.post("/add", protect, addToCart);
router.delete("/remove/:productId", protect, validateObjectId("productId"), removeFromCart);

module.exports = router;
