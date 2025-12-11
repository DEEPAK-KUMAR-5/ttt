const Notification = require("../models/notification/Notification");
const User = require("../models/user/User");
const ApiResponse = require("../utils/response");

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
	try {
		const userId = req.user.id;
		const { page = 1, limit = 20, category, isRead, type } = req.query;

		const options = {
			page: parseInt(page),
			limit: parseInt(limit),
			category,
			isRead: isRead === "true" ? true : isRead === "false" ? false : undefined,
			type,
		};

		const notifications = await Notification.getUserNotifications(
			userId,
			options
		);
		const total = await Notification.countDocuments({
			user: userId,
			...(category && { category }),
			...(isRead !== undefined && { isRead: isRead === "true" }),
			...(type && { type }),
		});

		res.json(
			ApiResponse.success("Notifications retrieved successfully", {
				notifications,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / parseInt(limit)),
					total,
					limit: parseInt(limit),
				},
			})
		);
	} catch (error) {
		console.error("Get notifications error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving notifications"));
	}
};

// @desc    Get unread notification count
// @route   GET /api/notifications/unread-count
// @access  Private
const getUnreadCount = async (req, res) => {
	try {
		const userId = req.user.id;
		const count = await Notification.getUnreadCount(userId);

		res.json(
			ApiResponse.success("Unread count retrieved successfully", { count })
		);
	} catch (error) {
		console.error("Get unread count error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving unread count"));
	}
};

// @desc    Mark notifications as read
// @route   PUT /api/notifications/mark-read
// @access  Private
const markAsRead = async (req, res) => {
	try {
		const userId = req.user.id;
		const { notificationIds } = req.body;

		if (!notificationIds || !Array.isArray(notificationIds)) {
			return res
				.status(400)
				.json(ApiResponse.error("Notification IDs are required"));
		}

		const result = await Notification.markAsRead(notificationIds, userId);

		res.json(
			ApiResponse.success(
				`${result.modifiedCount} notifications marked as read`
			)
		);
	} catch (error) {
		console.error("Mark as read error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error marking notifications as read"));
	}
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/mark-all-read
// @access  Private
const markAllAsRead = async (req, res) => {
	try {
		const userId = req.user.id;
		const result = await Notification.markAllAsRead(userId);

		res.json(
			ApiResponse.success(
				`${result.modifiedCount} notifications marked as read`
			)
		);
	} catch (error) {
		console.error("Mark all as read error:", error);
		res
			.status(500)
			.json(
				ApiResponse.error("Server error marking all notifications as read")
			);
	}
};

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = async (req, res) => {
	try {
		const userId = req.user.id;
		const { id } = req.params;

		const notification = await Notification.deleteNotification(id, userId);

		if (!notification) {
			return res.status(404).json(ApiResponse.error("Notification not found"));
		}

		res.json(ApiResponse.success("Notification deleted successfully"));
	} catch (error) {
		console.error("Delete notification error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error deleting notification"));
	}
};

// @desc    Create notification (admin only)
// @route   POST /api/notifications
// @access  Private (Admin)
const createNotification = async (req, res) => {
	try {
		const {
			userId,
			title,
			message,
			type,
			category,
			actionUrl,
			actionText,
			metadata,
		} = req.body;

		const notificationData = {
			user: userId,
			title,
			message,
			type: type || "info",
			category,
			actionUrl,
			actionText,
			metadata: metadata || {},
		};

		const notification = await Notification.createNotification(
			notificationData
		);

		res.status(201).json(
			ApiResponse.success("Notification created successfully", {
				notification,
			})
		);
	} catch (error) {
		console.error("Create notification error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error creating notification"));
	}
};

// @desc    Update notification preferences
// @route   PUT /api/notifications/preferences
// @access  Private
const updateNotificationPreferences = async (req, res) => {
	try {
		const userId = req.user.id;
		const { notifications } = req.body;

		const user = await User.findById(userId);
		if (!user) {
			return res.status(404).json(ApiResponse.error("User not found"));
		}

		// Update notification preferences
		if (notifications) {
			user.preferences.notifications = {
				...user.preferences.notifications,
				...notifications,
			};
		}

		await user.save();

		res.json(
			ApiResponse.success("Notification preferences updated successfully", {
				preferences: user.preferences,
			})
		);
	} catch (error) {
		console.error("Update notification preferences error:", error);
		res
			.status(500)
			.json(
				ApiResponse.error("Server error updating notification preferences")
			);
	}
};

module.exports = {
	getNotifications,
	getUnreadCount,
	markAsRead,
	markAllAsRead,
	deleteNotification,
	createNotification,
	updateNotificationPreferences,
};





