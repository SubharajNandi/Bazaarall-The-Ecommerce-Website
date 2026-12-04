const fs = require("fs");
const path = require("path");
const Product = require("../models/Product");
const Order = fs.existsSync(path.join(__dirname, "../models/Order.js"))
    ? require("../models/Order")
    : require("../models/order");

/*
|--------------------------------------------------------------------------
| Dashboard Stats
|--------------------------------------------------------------------------
*/
const getDashboardStats = async (req, res) => {
    try {
        const [totalProducts, totalOrders, revenueAgg] = await Promise.all([
            Product.countDocuments(),
            Order.countDocuments(),
            Order.aggregate([
                { $group: { _id: null, total: { $sum: "$totalAmount" } } }
            ])
        ]);

        const revenue = revenueAgg[0]?.total || 0;

        res.status(200).json({
            success: true,
            totalProducts,
            totalOrders,
            revenue
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load dashboard stats"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Get All Orders
|--------------------------------------------------------------------------
*/
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            orders
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to load orders"
        });
    }
};

module.exports = {
    getDashboardStats,
    getAllOrders
};
