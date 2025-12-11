const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema(
	{
		email: {
			type: String,
			required: [true, "Please add an email"],
			lowercase: true,
			match: [
				/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,})+$/,
				"Please add a valid email",
			],
		},
		password: {
			type: String,
			required: [true, "Please add a password"],
			minlength: 6,
			select: false,
		},
		fullName: {
			type: String,
			required: [true, "Please add a full name"],
			trim: true,
			maxlength: [50, "Name cannot be more than 50 characters"],
		},
		avatar: {
			type: String,
			default: null,
		},
		googleId: {
			type: String,
			default: null,
			sparse: true,
		},
		role: {
			type: String,
			enum: ["student", "instructor", "admin"],
			default: "student",
		},
		// Subscription reference - actual subscription data is in Subscription model
		subscriptionId: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Subscription",
			default: null,
		},
		preferences: {
			notifications: {
				email: {
					type: Boolean,
					default: true,
				},
				testReminders: {
					type: Boolean,
					default: true,
				},
				results: {
					type: Boolean,
					default: true,
				},
			},
			testSettings: {
				defaultTimeLimit: {
					type: Number,
					default: 30, // minutes
				},
				showExplanations: {
					type: Boolean,
					default: true,
				},
				autoSubmit: {
					type: Boolean,
					default: false,
				},
			},
		},
		stats: {
			totalTests: {
				type: Number,
				default: 0,
			},
			testsThisMonth: {
				type: Number,
				default: 0,
			},
			averageScore: {
				type: Number,
				default: 0,
			},
			totalTimeSpent: {
				type: Number,
				default: 0, // in minutes
			},
			lastTestDate: {
				type: Date,
				default: null,
			},
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		emailVerified: {
			type: Boolean,
			default: false,
		},
		emailVerificationToken: {
			type: String,
			default: null,
		},
		emailVerificationExpires: {
			type: Date,
			default: null,
		},
		passwordResetToken: {
			type: String,
			default: null,
		},
		passwordResetExpires: {
			type: Date,
			default: null,
		},
		refreshToken: {
			type: String,
			default: null,
		},
		lastLoginAt: {
			type: Date,
			default: Date.now,
		},
	},
	{
		timestamps: true,
	}
);

// Index for performance - Note: email index is already defined in schema definition above
userSchema.index({ subscriptionId: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ lastLoginAt: -1 });
userSchema.index({ refreshToken: 1 });

// Encrypt password using bcrypt
userSchema.pre("save", async function (next) {
	if (!this.isModified("password")) {
		return next();
	}

	const salt = await bcrypt.genSalt(parseInt(process.env.BCRYPT_ROUNDS || 12));
	this.password = await bcrypt.hash(this.password, salt);
	next();
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function () {
	return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
		expiresIn: process.env.JWT_EXPIRE || "7d",
	});
};

// Generate refresh token
userSchema.methods.getRefreshToken = function () {
	return jwt.sign({ id: this._id }, process.env.JWT_REFRESH_SECRET, {
		expiresIn: process.env.JWT_REFRESH_EXPIRE || "30d",
	});
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
	return await bcrypt.compare(enteredPassword, this.password);
};

// Check if user is in trial period
userSchema.methods.isInTrialPeriod = function () {
	const now = new Date();
	const trialEnd = new Date(this.createdAt);
	trialEnd.setDate(
		trialEnd.getDate() + parseInt(process.env.TRIAL_PERIOD_DAYS || 7)
	);

	return now <= trialEnd;
};

// Check if user can take tests
userSchema.methods.canTakeTest = async function () {
	const now = new Date();
	const trialEnd = new Date(this.createdAt);
	trialEnd.setDate(
		trialEnd.getDate() + parseInt(process.env.TRIAL_PERIOD_DAYS || 7)
	);

	// If in trial period, allow unlimited tests
	if (now <= trialEnd) {
		return { canTake: true, reason: "trial_period" };
	}

	// Get user's subscription
	const Subscription = require("../subscription/Subscription");
	let subscription = null;
	if (this.subscriptionId) {
		subscription = await Subscription.findById(this.subscriptionId);
	}

	// Check subscription
	if (!subscription) {
		return { canTake: false, reason: "no_subscription" };
	}

	// Use subscription's canTakeTest method
	return subscription.canTakeTest();
};

// Get monthly test limit based on tier
userSchema.methods.getMonthlyTestLimit = function (tier) {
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

// Reset monthly test count (called by cron job)
userSchema.methods.resetMonthlyTestCount = function () {
	this.stats.testsThisMonth = 0;
	return this.save();
};

// Update user stats after test completion
userSchema.methods.updateTestStats = function (score, timeSpent) {
	this.stats.totalTests += 1;
	this.stats.testsThisMonth += 1;
	this.stats.lastTestDate = new Date();
	this.stats.totalTimeSpent += timeSpent;

	// Calculate new average score
	const totalScore =
		this.stats.averageScore * (this.stats.totalTests - 1) + score;
	this.stats.averageScore = Math.round(totalScore / this.stats.totalTests);

	return this.save();
};

// Get trial days remaining
userSchema.methods.getTrialDaysRemaining = function () {
	const now = new Date();
	const trialEnd = new Date(this.createdAt);
	trialEnd.setDate(
		trialEnd.getDate() + parseInt(process.env.TRIAL_PERIOD_DAYS || 7)
	);

	const diffTime = trialEnd - now;
	const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

	return Math.max(0, diffDays);
};

// Get subscription features
userSchema.methods.getSubscriptionFeatures = async function () {
	const Subscription = require("../subscription/Subscription");

	// Get user's subscription
	let subscription = null;
	if (this.subscriptionId) {
		subscription = await Subscription.findById(this.subscriptionId);
	}

	const tier = subscription?.tier || "free";

	switch (tier) {
		case "free":
			return {
				testsPerMonth: parseInt(process.env.FREE_TIER_TESTS_PER_MONTH || 5),
				customTests: false,
				advancedAnalytics: false,
				prioritySupport: false,
				exportResults: false,
				apiAccess: false,
			};
		case "basic":
			return {
				testsPerMonth: parseInt(process.env.BASIC_TIER_TESTS_PER_MONTH || 50),
				customTests: true,
				advancedAnalytics: false,
				prioritySupport: false,
				exportResults: true,
				apiAccess: false,
			};
		case "premium":
			return {
				testsPerMonth: -1, // unlimited
				customTests: true,
				advancedAnalytics: true,
				prioritySupport: true,
				exportResults: true,
				apiAccess: true,
			};
		default:
			return {
				testsPerMonth: parseInt(process.env.FREE_TIER_TESTS_PER_MONTH || 5),
				customTests: false,
				advancedAnalytics: false,
				prioritySupport: false,
				exportResults: false,
				apiAccess: false,
			};
	}
};

module.exports = mongoose.model("User", userSchema);
