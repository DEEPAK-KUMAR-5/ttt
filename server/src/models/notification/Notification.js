const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		title: {
			type: String,
			required: [true, "Please add a notification title"],
			trim: true,
			maxlength: [100, "Title cannot be more than 100 characters"],
		},
		message: {
			type: String,
			required: [true, "Please add a notification message"],
			trim: true,
			maxlength: [500, "Message cannot be more than 500 characters"],
		},
		type: {
			type: String,
			enum: ["info", "success", "warning", "error"],
			default: "info",
		},
		category: {
			type: String,
			enum: ["test", "progress", "system", "achievement", "reminder"],
			required: true,
		},
		isRead: {
			type: Boolean,
			default: false,
		},
		actionUrl: {
			type: String,
			default: null,
		},
		actionText: {
			type: String,
			default: null,
		},
		metadata: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
		expiresAt: {
			type: Date,
			default: null,
		},
	},
	{
		timestamps: true,
	}
);

// Indexes for performance
notificationSchema.index({ user: 1, isRead: 1 });
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Static method to create notification
notificationSchema.statics.createNotification = function (notificationData) {
	return this.create(notificationData);
};

// Static method to get user notifications
notificationSchema.statics.getUserNotifications = function (
	userId,
	options = {}
) {
	const { page = 1, limit = 20, category, isRead, type } = options;

	const query = { user: userId };

	if (category) query.category = category;
	if (isRead !== undefined) query.isRead = isRead;
	if (type) query.type = type;

	return this.find(query)
		.sort({ createdAt: -1 })
		.skip((page - 1) * limit)
		.limit(limit)
		.populate("user", "fullName email");
};

// Static method to mark notifications as read
notificationSchema.statics.markAsRead = function (notificationIds, userId) {
	return this.updateMany(
		{
			_id: { $in: notificationIds },
			user: userId,
		},
		{ isRead: true }
	);
};

// Static method to mark all notifications as read
notificationSchema.statics.markAllAsRead = function (userId) {
	return this.updateMany({ user: userId, isRead: false }, { isRead: true });
};

// Static method to delete notification
notificationSchema.statics.deleteNotification = function (
	notificationId,
	userId
) {
	return this.findOneAndDelete({
		_id: notificationId,
		user: userId,
	});
};

// Static method to get unread count
notificationSchema.statics.getUnreadCount = function (userId) {
	return this.countDocuments({ user: userId, isRead: false });
};

module.exports = mongoose.model("Notification", notificationSchema);





