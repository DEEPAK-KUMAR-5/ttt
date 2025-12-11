const logger = require("../utils/logger");
const { v4: uuidv4 } = require("uuid");

// Request logging middleware
const requestLogger = (req, res, next) => {
	req.startTime = Date.now();

	// Generate unique request ID
	const requestId = uuidv4();
	req.requestId = requestId;

	// Add request ID to response headers
	res.setHeader("X-Request-ID", requestId);

	logger.info(`${req.method} ${req.originalUrl}`, {
		requestId,
		method: req.method,
		url: req.originalUrl,
		ip: req.ip,
		userAgent: req.get("User-Agent"),
		timestamp: new Date().toISOString(),
	});

	next();
};

// Security logging middleware
const securityLogger = (req, res, next) => {
	// Log suspicious activities
	if (req.body && Object.keys(req.body).length > 50) {
		logger.warn("Large request body detected", {
			requestId: req.requestId,
			ip: req.ip,
			url: req.originalUrl,
			bodySize: JSON.stringify(req.body).length,
		});
	}

	next();
};

// Error logging middleware
const errorLogger = (err, req, res, next) => {
	logger.error("Request error", {
		requestId: req.requestId,
		error: err.message,
		stack: err.stack,
		method: req.method,
		url: req.originalUrl,
		ip: req.ip,
		userId: req.user?.id,
		timestamp: new Date().toISOString(),
	});

	next(err);
};

module.exports = {
	requestLogger,
	securityLogger,
	errorLogger,
};
