const User = require("../models/user/User");
const { validationResult } = require("express-validator");

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
	try {
		// Fixed: Correct field name is "subscriptionId", not "subscription.subscriptionId"
		const user = await User.findById(req.user.id).populate(
			"subscriptionId",
			"tier status features"
		);

		res.json({
			success: true,
			data: {
				user: {
					id: user._id,
					email: user.email,
					fullName: user.fullName,
					role: user.role,
					subscription: user.subscription,
					preferences: user.preferences,
					stats: user.stats,
					createdAt: user.createdAt,
					lastLoginAt: user.lastLoginAt,
				},
			},
		});
	} catch (error) {
		console.error("Get user profile error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting user profile",
		});
	}
};

// @desc    Update user preferences
// @route   PUT /api/users/preferences
// @access  Private
const updateUserPreferences = async (req, res) => {
	try {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return res.status(400).json({
				success: false,
				message: "Validation failed",
				errors: errors.array(),
			});
		}

		const { preferences } = req.body;
		const userId = req.user.id;

		const user = await User.findByIdAndUpdate(
			userId,
			{ preferences: { ...preferences } },
			{ new: true, runValidators: true }
		);

		res.json({
			success: true,
			message: "Preferences updated successfully",
			data: {
				user: {
					id: user._id,
					email: user.email,
					fullName: user.fullName,
					preferences: user.preferences,
				},
			},
		});
	} catch (error) {
		console.error("Update user preferences error:", error);
		res.status(500).json({
			success: false,
			message: "Server error updating preferences",
		});
	}
};

// @desc    Get user statistics
// @route   GET /api/users/stats
// @access  Private
const getUserStats = async (req, res) => {
	try {
		const user = await User.findById(req.user.id);

	// Await the async canTakeTest method
	const canTakeTestResult = await user.canTakeTest();

	res.json({
		success: true,
		data: {
			stats: user.stats,
			subscription: user.subscription,
			canTakeTest: canTakeTestResult,
		},
	});
	} catch (error) {
		console.error("Get user stats error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting user statistics",
		});
	}
};

// @desc    Update user statistics
// @route   PUT /api/users/stats
// @access  Private
const updateUserStats = async (req, res) => {
	try {
		const { score, timeSpent } = req.body;
		const userId = req.user.id;

		const user = await User.findById(userId);
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Use the proper updateTestStats method from the User model
		// This ensures data integrity and proper calculation of averageScore
		await user.updateTestStats(score, timeSpent);

		// Fetch updated user to return current stats
		const updatedUser = await User.findById(userId).select("stats");

		res.json({
			success: true,
			message: "Statistics updated successfully",
			data: { stats: updatedUser.stats },
		});
	} catch (error) {
		console.error("Update user stats error:", error);
		res.status(500).json({
			success: false,
			message: "Server error updating statistics",
		});
	}
};

// @desc    Get user test history
// @route   GET /api/users/tests
// @access  Private
const getUserTests = async (req, res) => {
	try {
		const { page = 1, limit = 10, status, type, dateFrom, dateTo } = req.query;
		const userId = req.user.id;

		// Build filter object
		const filter = { user: userId };
		if (status) filter.status = status;
		if (type) {
			const TestTemplate = require("../models/test/TestTemplate");
			const templates = await TestTemplate.find({ type }).select("_id");
			filter.template = { $in: templates.map((t) => t._id) };
		}
		if (dateFrom || dateTo) {
			filter.createdAt = {};
			if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
			if (dateTo) filter.createdAt.$lte = new Date(dateTo);
		}

		const Test = require("../models/test/Test");
		const tests = await Test.find(filter)
			.populate("template", "name description type")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Test.countDocuments(filter);

		res.json({
			success: true,
			data: {
				tests,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / limit),
					total,
				},
			},
		});
	} catch (error) {
		console.error("Get user tests error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting user tests",
		});
	}
};

// @desc    Delete user account
// @route   DELETE /api/users/account
// @access  Private
const deleteUserAccount = async (req, res) => {
	try {
		const { password } = req.body;
		const userId = req.user.id;

		// Verify password
		const user = await User.findById(userId).select("+password");
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		const isPasswordValid = await user.matchPassword(password);
		if (!isPasswordValid) {
			return res.status(400).json({
				success: false,
				message: "Invalid password",
			});
		}

		// Fixed: Implement cascade delete with transaction for data integrity
		// Delete user and all related data atomically
		const mongoose = require("mongoose");
		const Test = require("../models/test/Test");
		const Subscription = require("../models/subscription/Subscription");
		const Notification = require("../models/notification/Notification");
		const Bookmark = require("../models/bookmark/Bookmark");

		const session = await mongoose.startSession();
		
		try {
			await session.withTransaction(async () => {
				// Delete all related data in correct order (to avoid foreign key issues)
				await Test.deleteMany({ user: userId }, { session });
				await Bookmark.deleteMany({ user: userId }, { session });
				await Notification.deleteMany({ user: userId }, { session });
				await Subscription.deleteMany({ user: userId }, { session });
				
				// Finally delete user
				await User.findByIdAndDelete(userId, { session });
			});
		} finally {
			await session.endSession();
		}

		res.json({
			success: true,
			message: "Account and all related data deleted successfully",
		});
	} catch (error) {
		console.error("Delete user account error:", error);
		res.status(500).json({
			success: false,
			message: "Server error deleting account",
		});
	}
};

module.exports = {
	getUserProfile,
	updateUserPreferences,
	getUserStats,
	updateUserStats,
	getUserTests,
	deleteUserAccount,
};
