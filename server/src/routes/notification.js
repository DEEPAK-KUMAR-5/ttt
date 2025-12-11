const express = require("express");
const {
	getNotifications,
	getUnreadCount,
	markAsRead,
	markAllAsRead,
	deleteNotification,
	createNotification,
	updateNotificationPreferences,
} = require("../controllers/notificationController");
const { protect, authorize } = require("../middleware/auth");
const { validateNotification } = require("../middleware/validation");

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get("/", protect, getNotifications);

// @route   GET /api/notifications/unread-count
// @desc    Get unread notification count
// @access  Private
router.get("/unread-count", protect, getUnreadCount);

// @route   PUT /api/notifications/mark-read
// @desc    Mark notifications as read
// @access  Private
router.put("/mark-read", protect, markAsRead);

// @route   PUT /api/notifications/mark-all-read
// @desc    Mark all notifications as read
// @access  Private
router.put("/mark-all-read", protect, markAllAsRead);

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete("/:id", protect, deleteNotification);

// @route   POST /api/notifications
// @desc    Create notification (admin only)
// @access  Private (Admin)
router.post(
	"/",
	protect,
	authorize("admin"),
	validateNotification,
	createNotification
);

// @route   PUT /api/notifications/preferences
// @desc    Update notification preferences
// @access  Private
router.put("/preferences", protect, updateNotificationPreferences);

module.exports = router;





