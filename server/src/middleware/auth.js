const jwt = require("jsonwebtoken");
const User = require("../models/user/User");
const ApiResponse = require("../utils/response");

// Protect routes - verify JWT token
const protect = async (req, res, next) => {
	let token;

	// Check for token in headers
	if (
		req.headers.authorization &&
		req.headers.authorization.startsWith("Bearer")
	) {
		try {
			// Get token from header
			token = req.headers.authorization.split(" ")[1];

			// Verify token
			const decoded = jwt.verify(token, process.env.JWT_SECRET);

			// Get user from token and populate subscription for authorization checks
			req.user = await User.findById(decoded.id)
				.select("-password")
				.populate("subscriptionId");

			if (!req.user) {
				return ApiResponse.unauthorized(res, "Not authorized, user not found");
			}

			// Check if user is active
			if (!req.user.isActive) {
				return ApiResponse.unauthorized(res, "Account is deactivated");
			}

			next();
		} catch (error) {
			console.error("Token verification error:", error);

			// Handle specific JWT errors
			if (error.name === "TokenExpiredError") {
				return ApiResponse.unauthorized(res, "Token has expired");
			} else if (error.name === "JsonWebTokenError") {
				return ApiResponse.unauthorized(res, "Invalid token");
			}

			return ApiResponse.unauthorized(res, "Not authorized, token failed");
		}
	} else {
		return ApiResponse.unauthorized(res, "Not authorized, no token");
	}
};

// Grant access to specific roles
const authorize = (...roles) => {
	return (req, res, next) => {
		if (!req.user) {
			return ApiResponse.unauthorized(res, "Not authorized, user not found");
		}

		if (!roles.includes(req.user.role)) {
			return ApiResponse.forbidden(
				res,
				`User role ${req.user.role} is not authorized to access this route`
			);
		}

		next();
	};
};

// Check if user has active subscription
const requireSubscription = (req, res, next) => {
	if (!req.user) {
		return ApiResponse.unauthorized(res, "Not authorized, user not found");
	}

	// Check if user has active subscription or is in trial period
	const now = new Date();
	const trialEnd = new Date(req.user.createdAt);
	trialEnd.setDate(
		trialEnd.getDate() + parseInt(process.env.TRIAL_PERIOD_DAYS || 7)
	);

	if (
		!req.user.subscriptionId ||
		(req.user.subscriptionId.status !== "active" && now > trialEnd)
	) {
		return ApiResponse.error(res, "Active subscription required", 403, {
			code: "SUBSCRIPTION_REQUIRED",
			trialEnd: trialEnd.toISOString(),
		});
	}

	next();
};

// Check test permissions based on subscription tier
const checkTestPermissions = (req, res, next) => {
	if (!req.user) {
		return ApiResponse.unauthorized(res, "Not authorized, user not found");
	}

	const subscription = req.user.subscriptionId;
	const now = new Date();
	const trialEnd = new Date(req.user.createdAt);
	trialEnd.setDate(
		trialEnd.getDate() + parseInt(process.env.TRIAL_PERIOD_DAYS || 7)
	);

	// If user is in trial period, allow unlimited tests
	if (now <= trialEnd) {
		return next();
	}

	// Check subscription limits
	if (!subscription || subscription.status !== "active") {
		return ApiResponse.error(
			res,
			"Active subscription required to take tests",
			403,
			{
				code: "SUBSCRIPTION_REQUIRED",
			}
		);
	}

	// Check monthly test limits based on tier
	const tier = subscription.tier || "free";
	const monthlyLimit = getMonthlyTestLimit(tier);

	if (
		monthlyLimit !== "unlimited" &&
		req.user.stats.testsThisMonth >= monthlyLimit
	) {
		return ApiResponse.error(
			res,
			`Monthly test limit reached for ${tier} tier`,
			403,
			{
				code: "TEST_LIMIT_EXCEEDED",
				limit: monthlyLimit,
				used: req.user.stats.testsThisMonth,
			}
		);
	}

	next();
};

// Helper function to get monthly test limits
const getMonthlyTestLimit = (tier) => {
	switch (tier) {
		case "free":
			return parseInt(process.env.FREE_TIER_TESTS_PER_MONTH || 5);
		case "basic":
			return parseInt(process.env.BASIC_TIER_TESTS_PER_MONTH || 50);
		case "premium":
			return "unlimited";
		default:
			return parseInt(process.env.FREE_TIER_TESTS_PER_MONTH || 5);
	}
};

module.exports = {
	protect,
	authorize,
	requireSubscription,
	checkTestPermissions,
};
