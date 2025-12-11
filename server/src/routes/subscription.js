const express = require("express");
const { body, validationResult } = require("express-validator");
const { protect } = require("../middleware/auth");
const Subscription = require("../models/subscription/Subscription");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/response");

const router = express.Router();

// @desc    Get subscription plans
// @route   GET /api/subscriptions/plans
// @access  Public
router.get(
	"/plans",
	asyncHandler(async (req, res) => {
		const plans = Subscription.getPlans();

		ApiResponse.success(res, { plans });
	})
);

// @desc    Get user subscription
// @route   GET /api/subscriptions/me
// @access  Private
router.get(
	"/me",
	protect,
	asyncHandler(async (req, res) => {
		let subscription = await Subscription.findOne({ user: req.user.id });

		// Create free subscription if none exists
		if (!subscription) {
			subscription = await Subscription.create({
				user: req.user.id,
				tier: "free",
				status: "trial",
			});
		}

		ApiResponse.success(res, { subscription });
	})
);

// @desc    Check subscription status
// @route   GET /api/subscriptions/status
// @access  Private
router.get(
	"/status",
	protect,
	asyncHandler(async (req, res) => {
		const subscription = await Subscription.findOne({ user: req.user.id });

		if (!subscription) {
			return ApiResponse.success(res, {
				isActive: false,
				canTakeTest: false,
				reason: "no_subscription",
			});
		}

		const isActive = subscription.isActive();
		const canTakeTest = subscription.canTakeTest();

		ApiResponse.success(res, {
			isActive,
			canTakeTest: canTakeTest.canTake,
			reason: canTakeTest.reason,
			subscription,
		});
	})
);

module.exports = router;
