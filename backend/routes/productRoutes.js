const express = require("express");
const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const { validateObjectId } = require("../middleware/securityMiddleware");

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", validateObjectId("id"), getProductById);

router.post("/", protect, adminOnly, createProduct);
router.put("/:id", protect, adminOnly, validateObjectId("id"), updateProduct);
router.delete("/:id", protect, adminOnly, validateObjectId("id"), deleteProduct);

module.exports = router;
