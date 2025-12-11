const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
			unique: true,
		},
		tier: {
			type: String,
			enum: ["free", "basic", "premium"],
			default: "free",
		},
		status: {
			type: String,
			enum: ["active", "inactive", "cancelled", "expired", "trial"],
			default: "trial",
		},
		startDate: {
			type: Date,
			default: Date.now,
		},
		endDate: {
			type: Date,
			default: null,
		},
		trialEndDate: {
			type: Date,
			default: function () {
				const trialDays = parseInt(process.env.TRIAL_PERIOD_DAYS || 7);
				const endDate = new Date();
				endDate.setDate(endDate.getDate() + trialDays);
				return endDate;
			},
		},
		billingCycle: {
			type: String,
			enum: ["monthly", "yearly"],
			default: "monthly",
		},
		price: {
			type: Number,
			default: 0, // in cents
		},
		currency: {
			type: String,
			default: "USD",
		},
		stripeCustomerId: {
			type: String,
			default: null,
		},
		stripeSubscriptionId: {
			type: String,
			default: null,
		},
		stripePriceId: {
			type: String,
			default: null,
		},
	features: {
		testsPerMonth: {
			type: Number,
			default: 5, // Default to free tier, will be set by pre-save middleware
		},
		customTests: {
			type: Boolean,
			default: false, // Default to free tier
		},
		advancedAnalytics: {
			type: Boolean,
			default: false, // Default to free tier
		},
		prioritySupport: {
			type: Boolean,
			default: false, // Default to free tier
		},
		exportResults: {
			type: Boolean,
			default: false, // Default to free tier
		},
		apiAccess: {
			type: Boolean,
			default: false, // Default to free tier
		},
	},
		usage: {
			testsThisMonth: {
				type: Number,
				default: 0,
			},
			lastResetDate: {
				type: Date,
				default: Date.now,
			},
			totalTests: {
				type: Number,
				default: 0,
			},
		},
		paymentHistory: [
			{
				amount: {
					type: Number,
					required: true,
				},
				currency: {
					type: String,
					default: "USD",
				},
			status: {
				type: String,
				enum: ["pending", "succeeded", "failed", "refunded"],
				required: true,
			},
				stripePaymentIntentId: {
					type: String,
					default: null,
				},
				paidAt: {
					type: Date,
					default: Date.now,
				},
				description: {
					type: String,
					default: null,
				},
			},
		],
		cancellation: {
			cancelledAt: {
				type: Date,
				default: null,
			},
			cancelledBy: {
				type: String,
				enum: ["user", "admin", "system"],
				default: null,
			},
			reason: {
				type: String,
				default: null,
			},
			effectiveDate: {
				type: Date,
				default: null,
			},
		},
	},
	{
		timestamps: true,
	}
);

// Index for performance - Note: Some indexes are already defined in config/indexes.js
subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ tier: 1 });
subscriptionSchema.index({ endDate: 1 });
subscriptionSchema.index({ stripeCustomerId: 1 });

// Pre-save middleware to set features based on tier
// Fixed: Function defaults don't work during direct creation, so we use middleware
subscriptionSchema.pre("save", function (next) {
	if (this.isModified("tier") || this.isNew) {
		// Set features based on tier using the getFeaturesForTier method
		this.features = this.getFeaturesForTier(this.tier);
	}
	next();
});

// Method to check if subscription is active
subscriptionSchema.methods.isActive = function () {
	const now = new Date();

	// Check if in trial period
	if (this.status === "trial" && now <= this.trialEndDate) {
		return true;
	}

	// Check if subscription is active and not expired
	if (this.status === "active" && (!this.endDate || now <= this.endDate)) {
		return true;
	}

	return false;
};

// Method to check if user can take tests
subscriptionSchema.methods.canTakeTest = function () {
	if (!this.isActive()) {
		return { canTake: false, reason: "subscription_inactive" };
	}

	// Check monthly test limit
	const monthlyLimit = this.features.testsPerMonth;
	if (monthlyLimit !== -1 && this.usage.testsThisMonth >= monthlyLimit) {
		return {
			canTake: false,
			reason: "monthly_limit_exceeded",
			limit: monthlyLimit,
		};
	}

	return { canTake: true, reason: "subscription_active" };
};

// Method to increment test usage
subscriptionSchema.methods.incrementTestUsage = function () {
	this.usage.testsThisMonth += 1;
	this.usage.totalTests += 1;
	return this.save();
};

// Method to reset monthly usage
subscriptionSchema.methods.resetMonthlyUsage = function () {
	this.usage.testsThisMonth = 0;
	this.usage.lastResetDate = new Date();
	return this.save();
};

// Method to upgrade subscription
subscriptionSchema.methods.upgrade = function (newTier, stripeData = {}) {
	this.tier = newTier;
	this.status = "active";
	this.startDate = new Date();

	// Set end date based on billing cycle
	const endDate = new Date();
	if (this.billingCycle === "yearly") {
		endDate.setFullYear(endDate.getFullYear() + 1);
	} else {
		endDate.setMonth(endDate.getMonth() + 1);
	}
	this.endDate = endDate;

	// Update Stripe data if provided
	if (stripeData.customerId) this.stripeCustomerId = stripeData.customerId;
	if (stripeData.subscriptionId)
		this.stripeSubscriptionId = stripeData.subscriptionId;
	if (stripeData.priceId) this.stripePriceId = stripeData.priceId;

	// Update features based on new tier
	this.features = this.getFeaturesForTier(newTier);

	return this.save();
};

// Method to cancel subscription
subscriptionSchema.methods.cancel = function (reason, cancelledBy = "user") {
	this.status = "cancelled";
	this.cancellation = {
		cancelledAt: new Date(),
		cancelledBy,
		reason,
		effectiveDate: this.endDate || new Date(),
	};

	return this.save();
};

// Method to get features for tier
subscriptionSchema.methods.getFeaturesForTier = function (tier) {
	const features = {
		testsPerMonth: 0,
		customTests: false,
		advancedAnalytics: false,
		prioritySupport: false,
		exportResults: false,
		apiAccess: false,
	};

	switch (tier) {
		case "free":
			features.testsPerMonth = parseInt(
				process.env.FREE_TIER_TESTS_PER_MONTH || 5
			);
			break;
		case "basic":
			features.testsPerMonth = parseInt(
				process.env.BASIC_TIER_TESTS_PER_MONTH || 50
			);
			features.customTests = true;
			features.exportResults = true;
			break;
		case "premium":
			features.testsPerMonth = -1; // unlimited
			features.customTests = true;
			features.advancedAnalytics = true;
			features.prioritySupport = true;
			features.exportResults = true;
			features.apiAccess = true;
			break;
	}

	return features;
};

// Static method to get subscription plans
subscriptionSchema.statics.getPlans = function () {
	return [
		{
			tier: "free",
			name: "Free",
			price: 0,
			currency: "USD",
			billingCycle: "monthly",
			features: {
				testsPerMonth: parseInt(process.env.FREE_TIER_TESTS_PER_MONTH || 5),
				customTests: false,
				advancedAnalytics: false,
				prioritySupport: false,
				exportResults: false,
				apiAccess: false,
			},
			description: "Perfect for getting started",
		},
		{
			tier: "basic",
			name: "Basic",
			price: 999, // $9.99 in cents
			currency: "USD",
			billingCycle: "monthly",
			features: {
				testsPerMonth: parseInt(process.env.BASIC_TIER_TESTS_PER_MONTH || 50),
				customTests: true,
				advancedAnalytics: false,
				prioritySupport: false,
				exportResults: true,
				apiAccess: false,
			},
			description: "Great for regular practice",
		},
		{
			tier: "premium",
			name: "Premium",
			price: 1999, // $19.99 in cents
			currency: "USD",
			billingCycle: "monthly",
			features: {
				testsPerMonth: -1, // unlimited
				customTests: true,
				advancedAnalytics: true,
				prioritySupport: true,
				exportResults: true,
				apiAccess: true,
			},
			description: "Everything you need to succeed",
		},
	];
};

module.exports = mongoose.model("Subscription", subscriptionSchema);
