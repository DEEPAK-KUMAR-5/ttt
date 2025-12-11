const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: false, // Can be null for system events
		},
		action: {
			type: String,
			required: true,
			enum: [
				"user_login",
				"user_logout",
				"user_register",
				"user_update",
				"user_delete",
				"test_start",
				"test_complete",
				"test_abandon",
				"question_create",
				"question_update",
				"question_delete",
				"question_approve",
				"question_reject",
				"admin_action",
				"system_event",
				"subscription_create",
				"subscription_update",
				"subscription_cancel",
				"notification_send",
				"bookmark_create",
				"bookmark_delete",
			],
		},
		resource: {
			type: String,
			required: true,
			enum: [
				"user",
				"test",
				"question",
				"subscription",
				"notification",
				"bookmark",
				"system",
			],
		},
		resourceId: {
			type: mongoose.Schema.Types.ObjectId,
			required: false,
		},
		description: {
			type: String,
			required: true,
			trim: true,
			maxlength: [500, "Description cannot be more than 500 characters"],
		},
		details: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
		ipAddress: {
			type: String,
			required: false,
		},
		userAgent: {
			type: String,
			required: false,
		},
		severity: {
			type: String,
			enum: ["low", "medium", "high", "critical"],
			default: "low",
		},
		status: {
			type: String,
			enum: ["success", "failure", "warning"],
			default: "success",
		},
	},
	{
		timestamps: true,
	}
);

// Indexes for performance
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ resource: 1, resourceId: 1 });
auditLogSchema.index({ severity: 1, createdAt: -1 });
auditLogSchema.index({ status: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

// Static method to create audit log
auditLogSchema.statics.createLog = function (logData) {
	return this.create(logData);
};

// Static method to get audit logs
auditLogSchema.statics.getAuditLogs = function (filters = {}, options = {}) {
	const {
		page = 1,
		limit = 50,
		startDate,
		endDate,
		action,
		resource,
		severity,
		status,
		userId,
	} = { ...filters, ...options };

	const query = {};

	// Add filters
	if (startDate || endDate) {
		query.createdAt = {};
		if (startDate) query.createdAt.$gte = new Date(startDate);
		if (endDate) query.createdAt.$lte = new Date(endDate);
	}
	if (action) query.action = action;
	if (resource) query.resource = resource;
	if (severity) query.severity = severity;
	if (status) query.status = status;
	if (userId) query.user = userId;

	return this.find(query)
		.populate("user", "fullName email")
		.sort({ createdAt: -1 })
		.skip((page - 1) * limit)
		.limit(limit);
};

// Static method to get audit statistics
auditLogSchema.statics.getAuditStats = function (filters = {}) {
	const { startDate, endDate } = filters;
	const query = {};

	if (startDate || endDate) {
		query.createdAt = {};
		if (startDate) query.createdAt.$gte = new Date(startDate);
		if (endDate) query.createdAt.$lte = new Date(endDate);
	}

	return this.aggregate([
		{ $match: query },
		{
			$group: {
				_id: null,
				totalLogs: { $sum: 1 },
				successCount: {
					$sum: { $cond: [{ $eq: ["$status", "success"] }, 1, 0] },
				},
				failureCount: {
					$sum: { $cond: [{ $eq: ["$status", "failure"] }, 1, 0] },
				},
				warningCount: {
					$sum: { $cond: [{ $eq: ["$status", "warning"] }, 1, 0] },
				},
				criticalCount: {
					$sum: { $cond: [{ $eq: ["$severity", "critical"] }, 1, 0] },
				},
				actionStats: {
					$push: {
						action: "$action",
						severity: "$severity",
						status: "$status",
					},
				},
			},
		},
		{
			$project: {
				_id: 0,
				totalLogs: 1,
				successCount: 1,
				failureCount: 1,
				warningCount: 1,
				criticalCount: 1,
				successRate: {
					$multiply: [{ $divide: ["$successCount", "$totalLogs"] }, 100],
				},
			},
		},
	]);
};

module.exports = mongoose.model("AuditLog", auditLogSchema);





