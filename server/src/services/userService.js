const User = require("../models/user/User");
const {
	validatePasswordStrength,
	isCommonPassword,
} = require("../utils/security");

class UserService {
	// Create user
	static async createUser(userData) {
		const { email, password, fullName } = userData;

		// Validate password strength
		const passwordValidation = validatePasswordStrength(password);
		if (!passwordValidation.valid) {
			throw new Error(passwordValidation.message);
		}

		// Check for common passwords
		if (isCommonPassword(password)) {
			throw new Error(
				"Password is too common. Please choose a more secure password."
			);
		}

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
		});

		return user;
	}

	// Get user by ID
	static async getUserById(userId, includePassword = false) {
		const selectFields = includePassword ? "+password" : "";
		return await User.findById(userId).select(selectFields);
	}

	// Get user by email
	static async getUserByEmail(email, includePassword = false) {
		const selectFields = includePassword ? "+password" : "";
		return await User.findOne({ email }).select(selectFields);
	}

	// Update user
	static async updateUser(userId, updateData) {
		const user = await User.findByIdAndUpdate(userId, updateData, {
			new: true,
			runValidators: true,
		});

		if (!user) {
			throw new Error("User not found");
		}

		return user;
	}

	// Update user password
	static async updateUserPassword(userId, currentPassword, newPassword) {
		// Get user with password
		const user = await User.findById(userId).select("+password");
		if (!user) {
			throw new Error("User not found");
		}

		// Check current password
		const isMatch = await user.matchPassword(currentPassword);
		if (!isMatch) {
			throw new Error("Current password is incorrect");
		}

		// Validate new password strength
		const passwordValidation = validatePasswordStrength(newPassword);
		if (!passwordValidation.valid) {
			throw new Error(passwordValidation.message);
		}

		// Check for common passwords
		if (isCommonPassword(newPassword)) {
			throw new Error(
				"Password is too common. Please choose a more secure password."
			);
		}

		// Update password
		user.password = newPassword;
		await user.save();

		return user;
	}

	// Deactivate user
	static async deactivateUser(userId) {
		const user = await User.findById(userId);
		if (!user) {
			throw new Error("User not found");
		}

		user.isActive = false;
		await user.save();

		return user;
	}

	// Get user statistics
	static async getUserStats(userId) {
		const user = await User.findById(userId);
		if (!user) {
			throw new Error("User not found");
		}

		return {
			totalTests: user.stats.totalTests || 0,
			completedTests: user.stats.completedTests || 0,
			averageScore: user.stats.averageScore || 0,
			bestScore: user.stats.bestScore || 0,
			studyTime: user.stats.studyTime || 0,
		};
	}

	// Update user statistics
	static async updateUserStats(userId, statsData) {
		const user = await User.findById(userId);
		if (!user) {
			throw new Error("User not found");
		}

		// Update stats
		Object.keys(statsData).forEach((key) => {
			if (user.stats[key] !== undefined) {
				user.stats[key] = statsData[key];
			}
		});

		await user.save();
		return user;
	}

	// Search users
	static async searchUsers(filters, pagination = { page: 1, limit: 20 }) {
		const { search, role, status } = filters;
		const { page, limit } = pagination;

		const query = {};

		if (search) {
			query.$or = [
				{ fullName: { $regex: search, $options: "i" } },
				{ email: { $regex: search, $options: "i" } },
			];
		}

		if (role) query.role = role;
		if (status) query.isActive = status === "active";

		const users = await User.find(query)
			.select("-password")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await User.countDocuments(query);

		return {
			users,
			pagination: {
				current: page,
				pages: Math.ceil(total / limit),
				total,
			},
		};
	}
}

module.exports = UserService;

