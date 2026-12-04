const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorMiddleware");
const { securityHeaders } = require("./middleware/securityMiddleware");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

const allowedOrigin = process.env.CORS_ORIGIN;
app.use(
    cors(
        allowedOrigin
            ? { origin: allowedOrigin.split(",").map((o) => o.trim()), credentials: true }
            : {}
    )
);

app.use(securityHeaders);
app.use(express.json({ limit: "100kb" }));

/*
|--------------------------------------------------------------------------
| Health Check & API Routes
|--------------------------------------------------------------------------
*/
app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));

/*
|--------------------------------------------------------------------------
| Serve Frontend Static Files (Render & Production)
|--------------------------------------------------------------------------
*/
const frontendRoot = path.join(__dirname, "../frontend");
const pagesRoot = path.join(frontendRoot, "pages");

app.use(express.static(frontendRoot));
app.use(express.static(pagesRoot));

app.get("/", (req, res) => {
    res.sendFile(path.join(pagesRoot, "index.html"));
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    });
}

module.exports = app;
