const express = require("express");
const { protect } = require("../middleware/auth");
const User = require("../models/user/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/response");

const router = express.Router();

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
router.get(
	"/profile",
	protect,
	asyncHandler(async (req, res) => {
		const user = await User.findById(req.user.id);

		// Await the async canTakeTest method
		const canTakeTestResult = await user.canTakeTest();

		ApiResponse.success(res, {
			user: {
				id: user._id,
				email: user.email,
				fullName: user.fullName,
				avatar: user.avatar,
				role: user.role,
				subscription: user.subscription,
				preferences: user.preferences,
				stats: user.stats,
				isInTrial: user.isInTrialPeriod(),
				canTakeTest: canTakeTestResult,
			},
		});
	})
);

// @desc    Update user preferences
// @route   PUT /api/users/preferences
// @access  Private
router.put(
	"/preferences",
	protect,
	asyncHandler(async (req, res) => {
		const { notifications, testSettings } = req.body;

		const updateData = {};
		if (notifications) updateData["preferences.notifications"] = notifications;
		if (testSettings) updateData["preferences.testSettings"] = testSettings;

		const user = await User.findByIdAndUpdate(
			req.user.id,
			{ $set: updateData },
			{ new: true, runValidators: true }
		);

		ApiResponse.success(res, { user }, "Preferences updated successfully");
	})
);

module.exports = router;
