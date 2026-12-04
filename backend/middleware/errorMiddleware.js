const errorHandler = (err, req, res, next) => {
    if (process.env.NODE_ENV !== "production") {
        console.error(err.stack);
    } else {
        console.error(err.message);
    }

    const statusCode =
        err.name === "CastError" || err.name === "ValidationError"
            ? 400
            : res.statusCode && res.statusCode !== 200
              ? res.statusCode
              : 500;

    res.status(statusCode).json({
        success: false,
        message:
            statusCode === 500 && process.env.NODE_ENV === "production"
                ? "Internal server error"
                : err.message || "Server Error"
    });
};

module.exports = errorHandler;
