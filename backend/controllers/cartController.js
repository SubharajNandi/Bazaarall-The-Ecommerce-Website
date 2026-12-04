const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

/*
|--------------------------------------------------------------------------
| Get User Cart
|--------------------------------------------------------------------------
*/
const getCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

        if (!cart) {
            return res.status(200).json({
                success: true,
                items: []
            });
        }

        cart.items = cart.items.filter((item) => item.product !== null);
        res.status(200).json(cart);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch cart"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Add To Cart
|--------------------------------------------------------------------------
*/
const addToCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const qty = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

        if (typeof productId !== "string" || !mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Valid productId is required"
            });
        }

        if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be an integer between 1 and 100"
            });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        let cart = await Cart.findOne({ user: req.user._id });
        if (!cart) {
            cart = new Cart({
                user: req.user._id,
                items: []
            });
        }

        const existingItem = cart.items.find(
            (item) => item.product.toString() === productId
        );

        const nextQuantity = (existingItem ? existingItem.quantity : 0) + qty;
        if (product.stock < nextQuantity) {
            return res.status(400).json({
                success: false,
                message: "Insufficient product stock"
            });
        }

        if (existingItem) {
            existingItem.quantity = nextQuantity;
        } else {
            cart.items.push({
                product: productId,
                quantity: qty
            });
        }

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Product added to cart",
            cart
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update cart"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Remove From Cart
|--------------------------------------------------------------------------
*/
const removeFromCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ user: req.user._id });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            (item) => item.product.toString() !== req.params.productId
        );

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Item removed from cart"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to remove item from cart"
        });
    }
};

module.exports = {
    getCart,
    addToCart,
    removeFromCart
};
