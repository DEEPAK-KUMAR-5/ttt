const Subscription = require("../models/subscription/Subscription");
const User = require("../models/user/User");
const { validationResult } = require("express-validator");

// @desc    Get subscription plans
// @route   GET /api/subscriptions/plans
// @access  Public
const getSubscriptionPlans = async (req, res) => {
	try {
		// Fixed: Method name is getPlans(), not getSubscriptionPlans()
		const plans = Subscription.getPlans();

		res.json({
			success: true,
			data: { plans },
		});
	} catch (error) {
		console.error("Get subscription plans error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting subscription plans",
		});
	}
};

// @desc    Get user subscription
// @route   GET /api/subscriptions/me
// @access  Private
const getUserSubscription = async (req, res) => {
	try {
		const userId = req.user.id;

		// Get user with subscription
		const user = await User.findById(userId);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Check if user has an active subscription
		const hasActiveSubscription =
			user.subscription &&
			(user.subscription.status === "active" || user.isInTrialPeriod());

		res.json({
			success: true,
			data: {
				subscription: user.subscription,
				hasActiveSubscription,
				isInTrial: user.isInTrialPeriod(),
				trialDaysRemaining: user.getTrialDaysRemaining(),
				features: user.getSubscriptionFeatures(),
			},
		});
	} catch (error) {
		console.error("Get user subscription error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting user subscription",
		});
	}
};

// @desc    Check subscription status
// @route   GET /api/subscriptions/status
// @access  Private
const checkSubscriptionStatus = async (req, res) => {
	try {
		const userId = req.user.id;

	const user = await User.findById(userId);
	if (!user) {
		return res.status(404).json({
			success: false,
			message: "User not found",
		});
	}

	// Fixed: canTakeTest is async, must await it
	const canTakeTestResult = await user.canTakeTest();

	const status = {
		hasActiveSubscription:
			user.subscription &&
			(user.subscription.status === "active" || user.isInTrialPeriod()),
		isInTrial: user.isInTrialPeriod(),
		trialDaysRemaining: user.getTrialDaysRemaining(),
		canTakeTest: canTakeTestResult,
		monthlyTestLimit: user.getMonthlyTestLimit(),
		testsUsedThisMonth: user.stats.testsCompletedThisMonth || 0,
		subscription: user.subscription,
	};

		res.json({
			success: true,
			data: { status },
		});
	} catch (error) {
		console.error("Check subscription status error:", error);
		res.status(500).json({
			success: false,
			message: "Server error checking subscription status",
		});
	}
};

// @desc    Create subscription
// @route   POST /api/subscriptions
// @access  Private
const createSubscription = async (req, res) => {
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

		const { tier, billingCycle, paymentMethodId } = req.body;
		const userId = req.user.id;

		// Check if user already has an active subscription
		const user = await User.findById(userId);
		if (user.subscription && user.subscription.status === "active") {
			return res.status(400).json({
				success: false,
				message: "User already has an active subscription",
			});
		}

	// Get subscription plan details
	// Fixed: Method name is getPlans(), not getSubscriptionPlans()
	const plans = Subscription.getPlans();
	const plan = plans.find(
		(p) => p.tier === tier && p.billingCycle === billingCycle
	);

		if (!plan) {
			return res.status(400).json({
				success: false,
				message: "Invalid subscription plan",
			});
		}

		// Create subscription
		const subscription = await Subscription.create({
			user: userId,
			tier,
			status: "pending",
			billingCycle,
			price: plan.price,
			features: plan.features,
			startDate: new Date(),
			nextBillingDate: new Date(
				Date.now() +
					(billingCycle === "monthly" ? 30 : 365) * 24 * 60 * 60 * 1000
			),
		});

		// Update user subscription
		user.subscription = {
			tier,
			status: "pending",
			subscriptionId: subscription._id,
			startDate: subscription.startDate,
			endDate: subscription.nextBillingDate,
		};
		await user.save();

		// TODO: Process payment with Stripe
		// For now, we'll simulate successful payment
		subscription.status = "active";
		subscription.stripeSubscriptionId = "sub_" + Date.now();
		await subscription.save();

		user.subscription.status = "active";
		await user.save();

		res.status(201).json({
			success: true,
			message: "Subscription created successfully",
			data: { subscription },
		});
	} catch (error) {
		console.error("Create subscription error:", error);
		res.status(500).json({
			success: false,
			message: "Server error creating subscription",
		});
	}
};

// @desc    Update subscription
// @route   PUT /api/subscriptions/:id
// @access  Private
const updateSubscription = async (req, res) => {
	try {
		const { id } = req.params;
		const { tier, billingCycle } = req.body;
		const userId = req.user.id;

		const subscription = await Subscription.findById(id);
		if (!subscription) {
			return res.status(404).json({
				success: false,
				message: "Subscription not found",
			});
		}

		// Check if user owns the subscription
		if (subscription.user.toString() !== userId) {
			return res.status(403).json({
				success: false,
				message: "Access denied",
			});
		}

		// Update subscription
		const result = await subscription.upgrade(tier, billingCycle);

		res.json({
			success: true,
			message: "Subscription updated successfully",
			data: { subscription: result },
		});
	} catch (error) {
		console.error("Update subscription error:", error);
		res.status(500).json({
			success: false,
			message: "Server error updating subscription",
		});
	}
};

// @desc    Cancel subscription
// @route   PUT /api/subscriptions/:id/cancel
// @access  Private
const cancelSubscription = async (req, res) => {
	try {
		const { id } = req.params;
		const userId = req.user.id;

		const subscription = await Subscription.findById(id);
		if (!subscription) {
			return res.status(404).json({
				success: false,
				message: "Subscription not found",
			});
		}

		// Check if user owns the subscription
		if (subscription.user.toString() !== userId) {
			return res.status(403).json({
				success: false,
				message: "Access denied",
			});
		}

		// Cancel subscription
		const result = await subscription.cancel();

		res.json({
			success: true,
			message: "Subscription cancelled successfully",
			data: { subscription: result },
		});
	} catch (error) {
		console.error("Cancel subscription error:", error);
		res.status(500).json({
			success: false,
			message: "Server error cancelling subscription",
		});
	}
};

// @desc    Get subscription usage
// @route   GET /api/subscriptions/:id/usage
// @access  Private
const getSubscriptionUsage = async (req, res) => {
	try {
		const { id } = req.params;
		const userId = req.user.id;

		const subscription = await Subscription.findById(id);
		if (!subscription) {
			return res.status(404).json({
				success: false,
				message: "Subscription not found",
			});
		}

		// Check if user owns the subscription
		if (subscription.user.toString() !== userId) {
			return res.status(403).json({
				success: false,
				message: "Access denied",
			});
		}

		res.json({
			success: true,
			data: {
				usage: subscription.usage,
				limits: subscription.features,
				resetDate: subscription.nextBillingDate,
			},
		});
	} catch (error) {
		console.error("Get subscription usage error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting subscription usage",
		});
	}
};

module.exports = {
	getSubscriptionPlans,
	getUserSubscription,
	checkSubscriptionStatus,
	createSubscription,
	updateSubscription,
	cancelSubscription,
	getSubscriptionUsage,
};
