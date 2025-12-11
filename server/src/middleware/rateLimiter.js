const rateLimit = require("express-rate-limit");

// Enhanced rate limiter with user-based limiting
const createRateLimiter = (options) => {
	return rateLimit({
		...options,
		keyGenerator: (req) => {
			// Use user ID if authenticated, otherwise use IP
			return req.user?.id || req.ip;
		},
		skip: (req) => {
			// Skip rate limiting for health checks
			return req.path === "/health" || req.path === "/api/health";
		},
		onLimitReached: (req, res, options) => {
			console.warn(
				`Rate limit exceeded for ${req.user?.id || req.ip} on ${req.path}`
			);
		},
		standardHeaders: true,
		legacyHeaders: false,
	});
};

// General API rate limiter
const generalLimiter = createRateLimiter({
	windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
	max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
	message: {
		success: false,
		message: "Too many requests from this IP, please try again later.",
		timestamp: new Date().toISOString(),
	},
});

// Strict rate limiter for auth endpoints
const authLimiter = createRateLimiter({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 5, // limit each IP to 5 requests per windowMs
	message: {
		success: false,
		message: "Too many authentication attempts, please try again later.",
		timestamp: new Date().toISOString(),
	},
});

// Password reset rate limiter
const passwordResetLimiter = createRateLimiter({
	windowMs: 60 * 60 * 1000, // 1 hour
	max: 3, // limit each IP to 3 password reset requests per hour
	message: {
		success: false,
		message: "Too many password reset attempts, please try again later.",
		timestamp: new Date().toISOString(),
	},
});

// Admin endpoints rate limiter
const adminLimiter = createRateLimiter({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: 50, // limit each IP to 50 requests per windowMs
	message: {
		success: false,
		message: "Too many admin requests, please try again later.",
		timestamp: new Date().toISOString(),
	},
});

// Test creation rate limiter
const testCreationLimiter = createRateLimiter({
	windowMs: 60 * 60 * 1000, // 1 hour
	max: 10, // limit each IP to 10 test creations per hour
	message: {
		success: false,
		message: "Too many test creation attempts, please try again later.",
		timestamp: new Date().toISOString(),
	},
});

module.exports = {
	generalLimiter,
	authLimiter,
	passwordResetLimiter,
	adminLimiter,
	testCreationLimiter,
};
