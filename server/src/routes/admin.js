const express = require("express");
const { body, param, query } = require("express-validator"); // Fixed: Add express-validator
const {
	getDashboardStats,
	getAllUsers,
	getUserById,
	updateUserRole,
	getAllQuestions,
	createQuestion,
	updateQuestion,
	deleteQuestion,
	getAuditLogs,
	getAuditStats,
	getSystemSettings,
	updateSystemSetting,
	createSystemSetting,
	deleteSystemSetting,
	getAnalytics,
} = require("../controllers/adminController");
const { protect, authorize } = require("../middleware/auth");
const { validateAdmin } = require("../middleware/validation");

const router = express.Router();

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
router.get("/dashboard", protect, authorize("admin"), getDashboardStats);

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
router.get("/users", protect, authorize("admin"), getAllUsers);

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
router.get("/users/:id", protect, authorize("admin"), getUserById);

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
router.put(
	"/users/:id/role",
	protect,
	authorize("admin"),
	[
		param("id").isMongoId().withMessage("Valid user ID is required"),
		body("role")
			.isIn(["student", "instructor", "admin"])
			.withMessage("Role must be student, instructor, or admin"),
	],
	updateUserRole
);

// @desc    Get all questions
// @route   GET /api/admin/questions
// @access  Private (Admin only)
router.get("/questions", protect, authorize("admin"), getAllQuestions);

// @desc    Create question
// @route   POST /api/admin/questions
// @access  Private (Admin only)
router.post(
	"/questions",
	protect,
	authorize("admin"),
	[
		body("prompt").notEmpty().withMessage("Question prompt is required"),
		body("subject").isMongoId().withMessage("Valid subject ID is required"),
		body("topic").isMongoId().withMessage("Valid topic ID is required"),
		body("difficulty")
			.isIn(["easy", "medium", "hard"])
			.withMessage("Difficulty must be easy, medium, or hard"),
		body("options").isArray({ min: 2 }).withMessage("At least 2 options are required"),
	],
	createQuestion
);

// @desc    Update question
// @route   PUT /api/admin/questions/:id
// @access  Private (Admin only)
router.put(
	"/questions/:id",
	protect,
	authorize("admin"),
	[
		param("id").isMongoId().withMessage("Valid question ID is required"),
		body("prompt").optional().notEmpty().withMessage("Question prompt cannot be empty"),
		body("subject").optional().isMongoId().withMessage("Valid subject ID is required"),
		body("topic").optional().isMongoId().withMessage("Valid topic ID is required"),
		body("difficulty")
			.optional()
			.isIn(["easy", "medium", "hard"])
			.withMessage("Difficulty must be easy, medium, or hard"),
	],
	updateQuestion
);

// @desc    Delete question
// @route   DELETE /api/admin/questions/:id
// @access  Private (Admin only)
router.delete("/questions/:id", protect, authorize("admin"), deleteQuestion);

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin only)
router.get("/audit-logs", protect, authorize("admin"), getAuditLogs);

// @desc    Get audit statistics
// @route   GET /api/admin/audit-stats
// @access  Private (Admin only)
router.get("/audit-stats", protect, authorize("admin"), getAuditStats);

// @desc    Get system settings
// @route   GET /api/admin/settings
// @access  Private (Admin only)
router.get("/settings", protect, authorize("admin"), getSystemSettings);

// @desc    Update system setting
// @route   PUT /api/admin/settings/:key
// @access  Private (Admin only)
router.put(
	"/settings/:key",
	protect,
	authorize("admin"),
	[
		param("key").notEmpty().withMessage("Setting key is required"),
		body("value").notEmpty().withMessage("Setting value is required"),
	],
	updateSystemSetting
);

// @desc    Create system setting
// @route   POST /api/admin/settings
// @access  Private (Admin only)
router.post(
	"/settings",
	protect,
	authorize("admin"),
	[
		body("key").notEmpty().withMessage("Setting key is required"),
		body("value").notEmpty().withMessage("Setting value is required"),
		body("category").notEmpty().withMessage("Setting category is required"),
		body("description").optional().isString().withMessage("Description must be a string"),
	],
	createSystemSetting
);

// @desc    Delete system setting
// @route   DELETE /api/admin/settings/:key
// @access  Private (Admin only)
router.delete(
	"/settings/:key",
	protect,
	authorize("admin"),
	deleteSystemSetting
);

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private (Admin only)
router.get("/analytics", protect, authorize("admin"), getAnalytics);

module.exports = router;
