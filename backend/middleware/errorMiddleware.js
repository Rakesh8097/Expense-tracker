
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;

    let message = err.isOperational
        ? err.message
        : "Internal Server Error";

    console.error("ERROR:", err);

    res.status(statusCode).json({
        success: false,
        status: err.status || "error",
        message: message
    });
};

module.exports = errorMiddleware;
