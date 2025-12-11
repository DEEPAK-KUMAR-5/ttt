const { body, param, query, validationResult } = require("express-validator");
const ApiResponse = require("../utils/response");

// Generic validation handler
const handleValidationErrors = (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return ApiResponse.validationError(res, errors.array());
	}
	next();
};

// Common validation rules
const commonValidations = {
	// MongoDB ObjectId validation
	objectId: (field) =>
		param(field).isMongoId().withMessage(`Invalid ${field} ID`),

	// Email validation
	email: () =>
		body("email")
			.isEmail()
			.normalizeEmail()
			.withMessage("Please provide a valid email"),

	// Password validation
	password: () =>
		body("password")
			.isLength({ min: 8, max: 128 })
			.withMessage("Password must be between 8 and 128 characters")
			.matches(
				/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/
			)
			.withMessage(
				"Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character"
			)
			.custom((value) => {
				// Check for common weak passwords
				const commonPasswords = [
					"password",
					"123456",
					"qwerty",
					"abc123",
					"password123",
				];
				if (commonPasswords.includes(value.toLowerCase())) {
					throw new Error(
						"Password is too common, please choose a stronger password"
					);
				}
				return true;
			}),

	// Name validation
	name: (field = "name") =>
		body(field)
			.trim()
			.isLength({ min: 2, max: 50 })
			.withMessage(`${field} must be between 2 and 50 characters`)
			.matches(/^[a-zA-Z\s'-]+$/)
			.withMessage(
				`${field} can only contain letters, spaces, hyphens, and apostrophes`
			),

	// Pagination validation
	pagination: () => [
		query("page")
			.optional()
			.isInt({ min: 1 })
			.withMessage("Page must be a positive integer"),
		query("limit")
			.optional()
			.isInt({ min: 1, max: 100 })
			.withMessage("Limit must be between 1 and 100"),
	],

	// Search query validation
	searchQuery: () =>
		query("q")
			.optional()
			.isLength({ min: 1, max: 100 })
			.withMessage("Search query must be between 1 and 100 characters")
			.custom((value) => {
				if (value && /<script|javascript:|on\w+=/i.test(value)) {
					throw new Error(
						"Search query contains potentially dangerous content"
					);
				}
				return true;
			}),
};

// Specific validation sets
const authValidations = {
	register: [
		commonValidations.email(),
		commonValidations.password(),
		commonValidations.name("fullName"),
		handleValidationErrors,
	],

	login: [
		commonValidations.email(),
		body("password").notEmpty().withMessage("Password is required"),
		handleValidationErrors,
	],

	changePassword: [
		body("currentPassword")
			.notEmpty()
			.withMessage("Current password is required"),
		commonValidations.password(),
		handleValidationErrors,
	],
};

const testValidations = {
	create: [
		body("templateId")
			.optional()
			.isMongoId()
			.withMessage("Template ID must be a valid MongoDB ObjectId"),
		body("subjects")
			.isArray({ min: 1, max: 10 })
			.withMessage("At least 1 and at most 10 subjects must be selected"),
		body("subjects.*")
			.isMongoId()
			.withMessage("Each subject must be a valid MongoDB ObjectId"),
		body("topics")
			.optional()
			.isArray({ max: 50 })
			.withMessage("Maximum 50 topics allowed"),
		body("topics.*")
			.optional()
			.isMongoId()
			.withMessage("Each topic must be a valid MongoDB ObjectId"),
		body("difficulty")
			.isIn(["easy", "medium", "hard", "mixed"])
			.withMessage("Difficulty must be easy, medium, hard, or mixed"),
		body("questionCount")
			.isInt({ min: 1, max: 200 })
			.withMessage("Question count must be between 1 and 200"),
		body("timeLimit")
			.optional()
			.isInt({ min: 5, max: 300 })
			.withMessage("Time limit must be between 5 and 300 minutes"),
		body("customSettings")
			.optional()
			.isObject()
			.withMessage("Custom settings must be an object"),
		handleValidationErrors,
	],

	submitAnswer: [
		commonValidations.objectId("questionId"),
		body("selectedOptionId")
			.isMongoId()
			.withMessage("Valid option ID is required"),
		body("timeSpent")
			.optional()
			.isInt({ min: 0 })
			.withMessage("Time spent must be a positive integer"),
		body("notes")
			.optional()
			.isString()
			.isLength({ max: 500 })
			.withMessage("Notes cannot exceed 500 characters"),
		handleValidationErrors,
	],

	navigate: [
		body("questionIndex")
			.isInt({ min: 0 })
			.withMessage("Valid question index is required"),
		handleValidationErrors,
	],
};

const adminValidations = {
	updateUser: [
		commonValidations.name("fullName").optional(),
		body("email")
			.optional()
			.isEmail()
			.normalizeEmail()
			.withMessage("Please provide a valid email"),
		body("role")
			.optional()
			.isIn(["user", "admin"])
			.withMessage("Role must be either 'user' or 'admin'"),
		body("isActive")
			.optional()
			.isBoolean()
			.withMessage("isActive must be a boolean"),
		handleValidationErrors,
	],
	updateUserRole: [
		body("role")
			.isIn(["user", "admin", "moderator"])
			.withMessage("Role must be user, admin, or moderator"),
		handleValidationErrors,
	],
	createSystemSetting: [
		body("key")
			.trim()
			.isLength({ min: 1, max: 100 })
			.withMessage("Key must be between 1 and 100 characters"),
		body("value").notEmpty().withMessage("Value is required"),
		body("type")
			.isIn(["string", "number", "boolean", "object", "array"])
			.withMessage("Type must be string, number, boolean, object, or array"),
		body("category")
			.isIn([
				"general",
				"security",
				"notifications",
				"testing",
				"subscriptions",
				"features",
				"maintenance",
			])
			.withMessage("Invalid category"),
		body("description")
			.trim()
			.isLength({ min: 1, max: 500 })
			.withMessage("Description must be between 1 and 500 characters"),
		handleValidationErrors,
	],
	updateSystemSetting: [
		body("value").notEmpty().withMessage("Value is required"),
		handleValidationErrors,
	],
};

const questionValidations = {
	search: [
		...commonValidations.pagination(),
		commonValidations.searchQuery(),
		query("subject").optional().isMongoId().withMessage("Invalid subject ID"),
		query("topic").optional().isMongoId().withMessage("Invalid topic ID"),
		query("difficulty")
			.optional()
			.isIn(["easy", "medium", "hard"])
			.withMessage("Difficulty must be easy, medium, or hard"),
		handleValidationErrors,
	],
};

// Notification validations
const notificationValidations = {
	create: [
		body("userId").isMongoId().withMessage("Valid user ID is required"),
		body("title")
			.trim()
			.isLength({ min: 1, max: 100 })
			.withMessage("Title must be between 1 and 100 characters"),
		body("message")
			.trim()
			.isLength({ min: 1, max: 500 })
			.withMessage("Message must be between 1 and 500 characters"),
		body("type")
			.optional()
			.isIn(["info", "success", "warning", "error"])
			.withMessage("Type must be info, success, warning, or error"),
		body("category")
			.isIn(["test", "progress", "system", "achievement", "reminder"])
			.withMessage(
				"Category must be test, progress, system, achievement, or reminder"
			),
		body("actionUrl")
			.optional()
			.isURL()
			.withMessage("Action URL must be valid"),
		body("actionText")
			.optional()
			.isLength({ max: 50 })
			.withMessage("Action text must be less than 50 characters"),
		handleValidationErrors,
	],
	markRead: [
		body("notificationIds")
			.isArray({ min: 1 })
			.withMessage("Notification IDs array is required"),
		body("notificationIds.*")
			.isMongoId()
			.withMessage("Each notification ID must be valid"),
		handleValidationErrors,
	],
	preferences: [
		body("notifications")
			.isObject()
			.withMessage("Notifications preferences must be an object"),
		body("notifications.email")
			.optional()
			.isBoolean()
			.withMessage("Email preference must be boolean"),
		body("notifications.testReminders")
			.optional()
			.isBoolean()
			.withMessage("Test reminders preference must be boolean"),
		body("notifications.results")
			.optional()
			.isBoolean()
			.withMessage("Results preference must be boolean"),
		handleValidationErrors,
	],
};

// Bookmark validations
const bookmarkValidations = {
	toggle: [
		body("questionId").isMongoId().withMessage("Valid question ID is required"),
		body("notes")
			.optional()
			.isLength({ max: 500 })
			.withMessage("Notes must be less than 500 characters"),
		body("tags").optional().isArray().withMessage("Tags must be an array"),
		body("tags.*")
			.optional()
			.isLength({ max: 50 })
			.withMessage("Each tag must be less than 50 characters"),
		handleValidationErrors,
	],
	update: [
		body("notes")
			.optional()
			.isLength({ max: 500 })
			.withMessage("Notes must be less than 500 characters"),
		body("tags").optional().isArray().withMessage("Tags must be an array"),
		body("tags.*")
			.optional()
			.isLength({ max: 50 })
			.withMessage("Each tag must be less than 50 characters"),
		handleValidationErrors,
	],
};

// Validation middleware wrapper
const validateNotification = (validationType) => {
	return notificationValidations[validationType] || [];
};

const validateBookmark = (validationType) => {
	return bookmarkValidations[validationType] || [];
};

const validateAdmin = (validationType) => {
	return adminValidations[validationType] || [];
};

module.exports = {
	commonValidations,
	authValidations,
	testValidations,
	adminValidations,
	questionValidations,
	notificationValidations,
	bookmarkValidations,
	validateNotification,
	validateBookmark,
	validateAdmin,
	handleValidationErrors,
};
