const mongoose = require("mongoose");

const securityHeaders = (req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    next();
};

const authBuckets = new Map();
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 30;

const rateLimitAuth = (req, res, next) => {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const record = authBuckets.get(ip);

    if (!record || now > record.resetAt) {
        authBuckets.set(ip, { count: 1, resetAt: now + AUTH_WINDOW_MS });
        return next();
    }

    if (record.count >= AUTH_MAX_ATTEMPTS) {
        return res.status(429).json({
            success: false,
            message: "Too many authentication attempts. Please try again later."
        });
    }

    record.count += 1;
    return next();
};

const validateObjectId = (paramName = "id") => (req, res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
        return res.status(400).json({
            success: false,
            message: `Invalid ${paramName} parameter`
        });
    }
    return next();
};

module.exports = {
    securityHeaders,
    rateLimitAuth,
    validateObjectId
};
