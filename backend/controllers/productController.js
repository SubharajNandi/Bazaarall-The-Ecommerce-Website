const Product = require("../models/Product");

const pickProductFields = (body) => {
    const fields = {};
    if (typeof body.name === "string") fields.name = body.name.trim();
    if (typeof body.description === "string") fields.description = body.description.trim();
    if (typeof body.category === "string") fields.category = body.category.trim();
    if (body.price !== undefined) fields.price = Number(body.price);
    if (body.stock !== undefined) fields.stock = Number(body.stock);
    if (typeof body.image === "string") fields.image = body.image.trim();
    return fields;
};

/*
|--------------------------------------------------------------------------
| Get All Products
|--------------------------------------------------------------------------
*/
const getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch products"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Get Single Product
|--------------------------------------------------------------------------
*/
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch product"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Create Product (Admin)
|--------------------------------------------------------------------------
*/
const createProduct = async (req, res) => {
    try {
        const data = pickProductFields(req.body);

        if (!data.name || !data.description || !data.category) {
            return res.status(400).json({
                success: false,
                message: "Name, description, and category are required"
            });
        }

        if (!Number.isFinite(data.price) || data.price < 0) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        }

        if (data.stock !== undefined && (!Number.isInteger(data.stock) || data.stock < 0)) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative integer"
            });
        }

        const product = await Product.create(data);

        res.status(201).json({
            success: true,
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to create product"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Update Product (Admin)
|--------------------------------------------------------------------------
*/
const updateProduct = async (req, res) => {
    try {
        const data = pickProductFields(req.body);

        if (data.price !== undefined && (!Number.isFinite(data.price) || data.price < 0)) {
            return res.status(400).json({
                success: false,
                message: "Price must be a valid non-negative number"
            });
        }

        if (data.stock !== undefined && (!Number.isInteger(data.stock) || data.stock < 0)) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative integer"
            });
        }

        const product = await Product.findByIdAndUpdate(req.params.id, data, {
            new: true,
            runValidators: true
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to update product"
        });
    }
};

/*
|--------------------------------------------------------------------------
| Delete Product (Admin)
|--------------------------------------------------------------------------
*/
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to delete product"
        });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};
