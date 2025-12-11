const { body, query, param } = require("express-validator");

// Enhanced sanitization function
const sanitizeString = (str) => {
	if (typeof str !== "string") return str;

	return str
		.trim()
		.replace(/[<>]/g, "") // Remove < and >
		.replace(/javascript:/gi, "") // Remove javascript: protocol
		.replace(/on\w+=/gi, "") // Remove event handlers
		.replace(/data:/gi, "") // Remove data: protocol
		.replace(/vbscript:/gi, "") // Remove vbscript: protocol
		.replace(/[\x00-\x1F\x7F]/g, ""); // Remove control characters
};

// Sanitize request body
const sanitizeBody = (req, res, next) => {
	if (req.body) {
		// Remove any potentially dangerous characters
		Object.keys(req.body).forEach((key) => {
			if (typeof req.body[key] === "string") {
				req.body[key] = sanitizeString(req.body[key]);
			} else if (Array.isArray(req.body[key])) {
				req.body[key] = req.body[key].map((item) =>
					typeof item === "string" ? sanitizeString(item) : item
				);
			} else if (typeof req.body[key] === "object" && req.body[key] !== null) {
				// Recursively sanitize nested objects
				req.body[key] = sanitizeObject(req.body[key]);
			}
		});
	}
	next();
};

// Recursively sanitize objects
const sanitizeObject = (obj) => {
	if (typeof obj !== "object" || obj === null) return obj;

	const sanitized = {};
	Object.keys(obj).forEach((key) => {
		if (typeof obj[key] === "string") {
			sanitized[key] = sanitizeString(obj[key]);
		} else if (Array.isArray(obj[key])) {
			sanitized[key] = obj[key].map((item) =>
				typeof item === "string" ? sanitizeString(item) : item
			);
		} else if (typeof obj[key] === "object" && obj[key] !== null) {
			sanitized[key] = sanitizeObject(obj[key]);
		} else {
			sanitized[key] = obj[key];
		}
	});
	return sanitized;
};

// Sanitize query parameters
const sanitizeQuery = (req, res, next) => {
	if (req.query) {
		Object.keys(req.query).forEach((key) => {
			if (typeof req.query[key] === "string") {
				req.query[key] = sanitizeString(req.query[key]);
			}
		});
	}
	next();
};

// Sanitize route parameters
const sanitizeParams = (req, res, next) => {
	if (req.params) {
		Object.keys(req.params).forEach((key) => {
			if (typeof req.params[key] === "string") {
				req.params[key] = sanitizeString(req.params[key]);
			}
		});
	}
	next();
};

module.exports = {
	sanitizeBody,
	sanitizeQuery,
	sanitizeParams,
};
