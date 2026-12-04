const fs = require("fs");
const path = require("path");
const Order = fs.existsSync(path.join(__dirname, "../models/Order.js"))
    ? require("../models/Order")
    : require("../models/order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const ALLOWED_STATUSES = [
    "Processing",
    "Packed",
    "Shipped",
    "Out for Delivery",
    "Delivered"
];

/*
|--------------------------------------------------------------------------
| Create Order
|--------------------------------------------------------------------------
*/
const createOrder = async (req, res) => {
    try {
        const { shippingAddress } = req.body;

        if (typeof shippingAddress !== "string" || shippingAddress.trim().length < 5) {
            return res.status(400).json({
                success: false,
                message: "A valid shipping address is required"
            });
        }

        const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        const validItems = cart.items.filter((item) => item.product !== null);
        if (validItems.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid products in cart"
            });
        }

        for (const item of validItems) {
            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid item quantity in cart"
                });
            }
            if (item.product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.product.name}`
                });
            }
        }

        // Decrement stock atomically per item before creating the order
        const decremented = [];
        for (const item of validItems) {
            const updated = await Product.findOneAndUpdate(
                { _id: item.product._id, stock: { $gte: item.quantity } },
                { $inc: { stock: -item.quantity } },
                { new: true }
            );
            if (!updated) {
                for (const rollbackItem of decremented) {
                    await Product.findByIdAndUpdate(rollbackItem.id, {
                        $inc: { stock: rollbackItem.qty }
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for ${item.product.name}`
                });
            }
            decremented.push({ id: item.product._id, qty: item.quantity });
        }

        const orderItems = validItems.map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
            price: item.product.price
        }));

        const totalAmount = orderItems.reduce(
            (total, item) => total + item.price * item.quantity,
            0
        );

        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            shippingAddress: shippingAddress.trim().slice(0, 500),
            totalAmount
        });

        cart.items = [];
        await cart.save();

        res.status(201).json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to create order"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Get My Orders
|--------------------------------------------------------------------------
*/
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate("items.product")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch orders"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Get Single Order (Owner or Admin only)
|--------------------------------------------------------------------------
*/
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("user", "name email")
            .populate("items.product");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const isOwner = order.user && order.user._id.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch order"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Update Order Status (Admin)
|--------------------------------------------------------------------------
*/
const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus } = req.body;
        if (!ALLOWED_STATUSES.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        order.orderStatus = orderStatus;
        await order.save();

        res.status(200).json({
            success: true,
            order
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update order status"
        });
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getOrderById,
    updateOrderStatus
};
