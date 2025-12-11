const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (userId) => {
	return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRE || "7d",
	});
};

// Generate refresh token
const generateRefreshToken = (userId) => {
	return jwt.sign({ id: userId }, process.env.JWT_REFRESH_SECRET, {
		expiresIn: process.env.JWT_REFRESH_EXPIRE || "30d",
	});
};

// Verify JWT token
const verifyToken = (token, secret = process.env.JWT_SECRET) => {
	try {
		return jwt.verify(token, secret);
	} catch (error) {
		return null;
	}
};

// Verify refresh token
const verifyRefreshToken = (token) => {
	try {
		return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
	} catch (error) {
		return null;
	}
};

// Legacy function names for backward compatibility
const getSignedJwtToken = generateToken;
const getRefreshToken = generateRefreshToken;

module.exports = {
	generateToken,
	generateRefreshToken,
	verifyToken,
	verifyRefreshToken,
	// Legacy exports
	getSignedJwtToken,
	getRefreshToken,
};
