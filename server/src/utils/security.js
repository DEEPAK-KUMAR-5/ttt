const crypto = require("crypto");
const bcrypt = require("bcryptjs");

// Generate secure random string
const generateSecureToken = (length = 32) => {
	return crypto.randomBytes(length).toString("hex");
};

// Generate secure random number
const generateSecureNumber = (min = 100000, max = 999999) => {
	return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Hash sensitive data
const hashSensitiveData = async (data) => {
	const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 12;
	return await bcrypt.hash(data, saltRounds);
};

// Verify sensitive data
const verifySensitiveData = async (data, hash) => {
	return await bcrypt.compare(data, hash);
};

// Sanitize input
const sanitizeInput = (input) => {
	if (typeof input !== "string") return input;

	// Remove potentially dangerous characters
	return input
		.replace(/[<>]/g, "") // Remove < and >
		.replace(/javascript:/gi, "") // Remove javascript: protocol
		.replace(/on\w+=/gi, "") // Remove event handlers
		.trim();
};

// Validate password strength
const validatePasswordStrength = (password) => {
	const minLength = parseInt(process.env.PASSWORD_MIN_LENGTH) || 6;
	const maxLength = parseInt(process.env.PASSWORD_MAX_LENGTH) || 128;

	if (password.length < minLength) {
		return {
			valid: false,
			message: `Password must be at least ${minLength} characters long`,
		};
	}

	if (password.length > maxLength) {
		return {
			valid: false,
			message: `Password must be no more than ${maxLength} characters long`,
		};
	}

	// Check for at least one uppercase letter
	if (!/[A-Z]/.test(password)) {
		return {
			valid: false,
			message: "Password must contain at least one uppercase letter",
		};
	}

	// Check for at least one lowercase letter
	if (!/[a-z]/.test(password)) {
		return {
			valid: false,
			message: "Password must contain at least one lowercase letter",
		};
	}

	// Check for at least one number
	if (!/\d/.test(password)) {
		return {
			valid: false,
			message: "Password must contain at least one number",
		};
	}

	// Check for at least one special character
	if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
		return {
			valid: false,
			message: "Password must contain at least one special character",
		};
	}

	return { valid: true };
};

// Check for common passwords
const isCommonPassword = (password) => {
	const commonPasswords = [
		"password",
		"123456",
		"123456789",
		"qwerty",
		"abc123",
		"password123",
		"admin",
		"letmein",
		"welcome",
		"monkey",
		"1234567890",
		"password1",
		"qwerty123",
		"dragon",
		"master",
	];

	return commonPasswords.includes(password.toLowerCase());
};

// Generate CSRF token
const generateCSRFToken = () => {
	return crypto.randomBytes(32).toString("hex");
};

// Verify CSRF token with timing attack protection
const verifyCSRFToken = (token, sessionToken) => {
	if (!token || !sessionToken) {
		return false;
	}

	// Use crypto.timingSafeEqual for constant-time comparison
	const crypto = require("crypto");
	const tokenBuffer = Buffer.from(token, "utf8");
	const sessionBuffer = Buffer.from(sessionToken, "utf8");

	// Ensure both buffers are the same length to prevent timing attacks
	if (tokenBuffer.length !== sessionBuffer.length) {
		return false;
	}

	return crypto.timingSafeEqual(tokenBuffer, sessionBuffer);
};

// Rate limiting by user ID
const userRateLimit = new Map();

const checkUserRateLimit = (userId, maxRequests = 10, windowMs = 60000) => {
	const now = Date.now();
	const userKey = `user_${userId}`;

	if (!userRateLimit.has(userKey)) {
		userRateLimit.set(userKey, { count: 1, resetTime: now + windowMs });
		return true;
	}

	const userLimit = userRateLimit.get(userKey);

	if (now > userLimit.resetTime) {
		userLimit.count = 1;
		userLimit.resetTime = now + windowMs;
		return true;
	}

	if (userLimit.count >= maxRequests) {
		return false;
	}

	userLimit.count++;
	return true;
};

// Clean up expired rate limit entries
const cleanupRateLimit = () => {
	const now = Date.now();
	let cleanedCount = 0;
	for (const [key, value] of userRateLimit.entries()) {
		if (now > value.resetTime) {
			userRateLimit.delete(key);
			cleanedCount++;
		}
	}
	if (cleanedCount > 0) {
		console.log(`🧹 Cleaned up ${cleanedCount} expired rate limit entries`);
	}
};

// Run cleanup every 5 minutes
const cleanupInterval = setInterval(cleanupRateLimit, 5 * 60 * 1000);

// Graceful shutdown cleanup
process.on("SIGINT", () => {
	clearInterval(cleanupInterval);
	userRateLimit.clear();
	console.log("🧹 Rate limit cleanup stopped");
});

process.on("SIGTERM", () => {
	clearInterval(cleanupInterval);
	userRateLimit.clear();
	console.log("🧹 Rate limit cleanup stopped");
});

module.exports = {
	generateSecureToken,
	generateSecureNumber,
	hashSensitiveData,
	verifySensitiveData,
	sanitizeInput,
	validatePasswordStrength,
	isCommonPassword,
	generateCSRFToken,
	verifyCSRFToken,
	checkUserRateLimit,
};
