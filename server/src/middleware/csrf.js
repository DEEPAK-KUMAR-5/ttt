const crypto = require("crypto");

// CSRF token generation
const generateCSRFToken = (req, res, next) => {
	const token = crypto.randomBytes(32).toString("hex");
	req.csrfToken = token;

	// Set secure cookie with proper configuration
	res.cookie("csrf-token", token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "strict",
		maxAge: 24 * 60 * 60 * 1000, // 24 hours
		path: "/",
	});

	// Also set the token in response headers for SPA access
	res.setHeader("X-CSRF-Token", token);
	next();
};

// CSRF token validation
const validateCSRFToken = (req, res, next) => {
	// Skip CSRF validation for GET, HEAD, OPTIONS requests
	if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
		return next();
	}

	const token = req.headers["x-csrf-token"] || req.body._csrf;
	const cookieToken = req.cookies["csrf-token"];

	if (!token || !cookieToken) {
		return res.status(403).json({
			success: false,
			message: "CSRF token missing",
			code: "CSRF_TOKEN_MISSING",
		});
	}

	if (token !== cookieToken) {
		return res.status(403).json({
			success: false,
			message: "Invalid CSRF token",
			code: "CSRF_TOKEN_INVALID",
		});
	}

	// Validate token format (should be 64 character hex string)
	if (!/^[a-f0-9]{64}$/.test(token)) {
		return res.status(403).json({
			success: false,
			message: "Malformed CSRF token",
			code: "CSRF_TOKEN_MALFORMED",
		});
	}

	next();
};

module.exports = {
	generateCSRFToken,
	validateCSRFToken,
};
