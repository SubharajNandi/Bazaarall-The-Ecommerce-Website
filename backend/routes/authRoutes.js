const express = require("express");
const {
    registerUser,
    loginUser,
    getProfile
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { rateLimitAuth } = require("../middleware/securityMiddleware");

const router = express.Router();

router.post("/register", rateLimitAuth, registerUser);
router.post("/login", rateLimitAuth, loginUser);
router.get("/profile", protect, getProfile);

module.exports = router;
