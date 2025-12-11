const User = require("../models/user/User");
const {
	generateToken,
	generateRefreshToken,
	verifyToken,
} = require("../utils/jwt");
const bcrypt = require("bcryptjs");

class AuthService {
	/**
	 * Register a new user
	 * @param {Object} userData - User registration data
	 * @returns {Object} User and tokens
	 */
	static async register(userData) {
		const { email, password, fullName } = userData;

		// Check if user already exists
		const existingUser = await User.findOne({ email });
		if (existingUser) {
			throw new Error("User already exists with this email");
		}

		// Create user
		const user = await User.create({
			email,
			password,
			fullName,
			role: "user",
			subscription: {
				tier: "trial",
				status: "active",
				trialStartDate: new Date(),
				trialEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days trial
			},
		});

		// Generate tokens
		const token = generateToken(user._id);
		const refreshToken = generateRefreshToken(user._id);

		// Save refresh token to user
		user.refreshToken = refreshToken;
		await user.save();

		return {
			user: {
				id: user._id,
				email: user.email,
				fullName: user.fullName,
				role: user.role,
				subscription: user.subscription,
			},
			token,
			refreshToken,
		};
	}

	/**
	 * Login user
	 * @param {Object} credentials - Login credentials
	 * @returns {Object} User and tokens
	 */
	static async login(credentials) {
		const { email, password } = credentials;

		// Find user and include password
		const user = await User.findOne({ email }).select("+password");
		if (!user) {
			throw new Error("Invalid credentials");
		}

		// Check password
		const isPasswordValid = await user.matchPassword(password);
		if (!isPasswordValid) {
			throw new Error("Invalid credentials");
		}

		// Update last login
		user.lastLoginAt = new Date();
		await user.save();

		// Generate tokens
		const token = generateToken(user._id);
		const refreshToken = generateRefreshToken(user._id);

		// Save refresh token to user
		user.refreshToken = refreshToken;
		await user.save();

		return {
			user: {
				id: user._id,
				email: user.email,
				fullName: user.fullName,
				role: user.role,
				subscription: user.subscription,
			},
			token,
			refreshToken,
		};
	}

	/**
	 * Refresh access token
	 * @param {string} refreshToken - Refresh token
	 * @returns {Object} New tokens
	 */
	static async refreshAccessToken(refreshToken) {
		// Verify refresh token
		const decoded = verifyToken(refreshToken, process.env.JWT_REFRESH_SECRET);
		if (!decoded) {
			throw new Error("Invalid refresh token");
		}

		// Find user
		const user = await User.findById(decoded.id);
		if (!user || user.refreshToken !== refreshToken) {
			throw new Error("Invalid refresh token");
		}

		// Generate new tokens
		const newToken = generateToken(user._id);
		const newRefreshToken = generateRefreshToken(user._id);

		// Update refresh token
		user.refreshToken = newRefreshToken;
		await user.save();

		return {
			token: newToken,
			refreshToken: newRefreshToken,
		};
	}

	/**
	 * Logout user
	 * @param {string} userId - User ID
	 */
	static async logout(userId) {
		// Clear refresh token
		await User.findByIdAndUpdate(userId, { refreshToken: null });
	}

	/**
	 * Change user password
	 * @param {string} userId - User ID
	 * @param {string} currentPassword - Current password
	 * @param {string} newPassword - New password
	 */
	static async changePassword(userId, currentPassword, newPassword) {
		// Get user with password
		const user = await User.findById(userId).select("+password");
		if (!user) {
			throw new Error("User not found");
		}

		// Verify current password
		const isCurrentPasswordValid = await user.matchPassword(currentPassword);
		if (!isCurrentPasswordValid) {
			throw new Error("Current password is incorrect");
		}

		// Update password
		user.password = newPassword;
		await user.save();
	}

	/**
	 * Verify user permissions
	 * @param {string} userId - User ID
	 * @param {Array} requiredRoles - Required roles
	 * @returns {Object} User and permissions
	 */
	static async verifyPermissions(userId, requiredRoles = []) {
		const user = await User.findById(userId);
		if (!user) {
			throw new Error("User not found");
		}

		// Check if user has required role
		if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
			throw new Error("Insufficient permissions");
		}

		return {
			user,
			hasPermission: true,
		};
	}

	/**
	 * Check if user can take a test
	 * @param {string} userId - User ID
	 * @returns {Object} Test permissions
	 */
	static async checkTestPermissions(userId) {
		const user = await User.findById(userId);
		if (!user) {
			throw new Error("User not found");
		}

		const canTakeTest = user.canTakeTest();
		const monthlyLimit = user.getMonthlyTestLimit();
		const testsUsed = user.stats.testsCompletedThisMonth || 0;

		return {
			canTakeTest,
			monthlyLimit,
			testsUsed,
			remainingTests: Math.max(0, monthlyLimit - testsUsed),
		};
	}

	/**
	 * Update user last activity
	 * @param {string} userId - User ID
	 */
	static async updateLastActivity(userId) {
		await User.findByIdAndUpdate(userId, {
			lastActivityAt: new Date(),
		});
	}
}

module.exports = AuthService;
