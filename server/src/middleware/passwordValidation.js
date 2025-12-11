const ApiResponse = require("../utils/response");

// Password validation middleware
const validatePassword = (req, res, next) => {
	const { password } = req.body;

	if (!password) {
		return ApiResponse.error(res, "Password is required", 400);
	}

	// Check minimum length
	if (password.length < 8) {
		return ApiResponse.error(
			res,
			"Password must be at least 8 characters long",
			400
		);
	}

	// Check maximum length
	if (password.length > 128) {
		return ApiResponse.error(
			res,
			"Password must be no more than 128 characters long",
			400
		);
	}

	// Check for at least one lowercase letter
	if (!/[a-z]/.test(password)) {
		return ApiResponse.error(
			res,
			"Password must contain at least one lowercase letter",
			400
		);
	}

	// Check for at least one uppercase letter
	if (!/[A-Z]/.test(password)) {
		return ApiResponse.error(
			res,
			"Password must contain at least one uppercase letter",
			400
		);
	}

	// Check for at least one number
	if (!/\d/.test(password)) {
		return ApiResponse.error(
			res,
			"Password must contain at least one number",
			400
		);
	}

	// Check for at least one special character
	if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
		return ApiResponse.error(
			res,
			"Password must contain at least one special character",
			400
		);
	}

	// Check for common weak passwords
	const commonPasswords = [
		"password",
		"123456",
		"qwerty",
		"abc123",
		"password123",
		"admin",
		"letmein",
		"welcome",
		"monkey",
		"dragon",
		"master",
		"hello",
		"login",
		"princess",
		"qwertyuiop",
	];

	if (commonPasswords.includes(password.toLowerCase())) {
		return ApiResponse.error(
			res,
			"Password is too common, please choose a stronger password",
			400
		);
	}

	// Check for repeated characters (more than 3 in a row)
	if (/(.)\1{3,}/.test(password)) {
		return ApiResponse.error(
			res,
			"Password cannot contain more than 3 consecutive identical characters",
			400
		);
	}

	// Check for sequential characters (more than 3 in a row)
	const sequentialPatterns = [
		"abcdefghijklmnopqrstuvwxyz",
		"zyxwvutsrqponmlkjihgfedcba",
		"0123456789",
		"9876543210",
	];

	for (const pattern of sequentialPatterns) {
		for (let i = 0; i <= pattern.length - 4; i++) {
			const sequence = pattern.substring(i, i + 4);
			if (password.toLowerCase().includes(sequence)) {
				return ApiResponse.error(
					res,
					"Password cannot contain sequential characters",
					400
				);
			}
		}
	}

	// Check for keyboard patterns
	const keyboardPatterns = [
		"qwertyuiop",
		"asdfghjkl",
		"zxcvbnm",
		"qwerty",
		"asdfgh",
		"zxcvbn",
	];

	for (const pattern of keyboardPatterns) {
		if (password.toLowerCase().includes(pattern)) {
			return ApiResponse.error(
				res,
				"Password cannot contain keyboard patterns",
				400
			);
		}
	}

	next();
};

module.exports = { validatePassword };
