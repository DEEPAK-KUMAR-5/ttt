const ApiResponse = require("../utils/response");
const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
	let error = { ...err };
	error.message = err.message;

	// Get request ID for better tracing
	const requestId = req.requestId || "unknown";

	// Log error with structured logging
	logger.error("Application Error", {
		requestId,
		message: err.message,
		stack: err.stack,
		url: req.originalUrl,
		method: req.method,
		ip: req.ip,
		userAgent: req.get("User-Agent"),
		userId: req.user?.id,
		timestamp: new Date().toISOString(),
	});

	// Also log to console for development
	console.error("❌ Error:", err);

	// Mongoose bad ObjectId
	if (err.name === "CastError") {
		const message = "Invalid ID format";
		error = { message, statusCode: 400, code: "INVALID_ID_FORMAT" };
	}

	// Mongoose duplicate key
	if (err.code === 11000) {
		const field = Object.keys(err.keyValue || {})[0] || "field";
		const message = `${field} already exists`;
		error = { message, statusCode: 409, code: "DUPLICATE_FIELD", field };
	}

	// Mongoose validation error
	if (err.name === "ValidationError") {
		const message = Object.values(err.errors)
			.map((val) => val.message)
			.join(", ");
		const details = Object.values(err.errors).map((val) => ({
			field: val.path,
			message: val.message,
			value: val.value,
		}));
		error = { message, statusCode: 400, code: "VALIDATION_ERROR", details };
	}

	// JWT errors
	if (err.name === "JsonWebTokenError") {
		const message = "Invalid or malformed token";
		error = { message, statusCode: 401, code: "INVALID_TOKEN" };
	}

	if (err.name === "TokenExpiredError") {
		const message = "Token has expired";
		error = { message, statusCode: 401, code: "TOKEN_EXPIRED" };
	}

	// Rate limit errors
	if (err.status === 429) {
		error.code = "RATE_LIMIT_EXCEEDED";
	}

	// CSRF errors
	if (
		err.code === "CSRF_TOKEN_MISSING" ||
		err.code === "CSRF_TOKEN_INVALID" ||
		err.code === "CSRF_TOKEN_MALFORMED"
	) {
		error.statusCode = 403;
	}

	// Permission errors
	if (err.message && err.message.includes("Access denied")) {
		error.statusCode = 403;
		error.code = "ACCESS_DENIED";
	}

	// Not found errors
	if (err.message && err.message.includes("not found")) {
		error.statusCode = 404;
		error.code = "RESOURCE_NOT_FOUND";
	}

	// Default to 500 if no status code
	if (!error.statusCode) {
		error.statusCode = 500;
		error.code = "INTERNAL_SERVER_ERROR";
	}

	// Use ApiResponse for consistent error format
	const statusCode = error.statusCode || 500;
	const message = error.message || "An unexpected error occurred";

	// Prepare additional error data
	const errorData = {
		code: error.code || "UNKNOWN_ERROR",
		requestId,
		timestamp: new Date().toISOString(),
	};

	// Add validation details if available
	if (error.details) {
		errorData.details = error.details;
	}

	// Add field information for duplicate errors
	if (error.field) {
		errorData.field = error.field;
	}

	// Add stack trace in development
	if (process.env.NODE_ENV === "development") {
		errorData.stack = err.stack;
		errorData.originalError = {
			name: err.name,
			message: err.message,
			code: err.code,
		};
	}

	ApiResponse.error(res, message, statusCode, errorData);
};

module.exports = errorHandler;
