const express = require("express");
const { body, validationResult } = require("express-validator");
const Test = require("../models/test/Test");
const TestTemplate = require("../models/test/TestTemplate");
const { protect, checkTestPermissions } = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/response");

const router = express.Router();

// @desc    Get all test templates
// @route   GET /api/tests/templates
// @access  Public
router.get(
	"/templates",
	asyncHandler(async (req, res) => {
		const { type, subjects, difficulty, page = 1, limit = 20 } = req.query;

		const filters = {
			type,
			subjects: subjects ? subjects.split(",") : undefined,
			difficulty,
			isPublic: true,
			page: parseInt(page),
			limit: parseInt(limit),
		};

		const result = await TestTemplate.searchTemplates("", filters);

		// Fixed: Wrap data in object for consistent API response format
		ApiResponse.success(res, { templates: result.templates, pagination: result.pagination }, "Templates retrieved successfully");
	})
);

// @desc    Get test template by ID
// @route   GET /api/tests/templates/:id
// @access  Public
router.get(
	"/templates/:id",
	asyncHandler(async (req, res) => {
		const template = await TestTemplate.findById(req.params.id)
			.populate("subjects", "name color")
			.populate("topics", "name")
			.populate("createdBy", "fullName");

		if (!template) {
			return ApiResponse.notFound(res, "Test template not found");
		}

		ApiResponse.success(res, { template });
	})
);

// @desc    Create new test from template
// @route   POST /api/tests
// @access  Private
router.post(
	"/",
	protect,
	checkTestPermissions,
	[
		body("templateId").isMongoId().withMessage("Valid template ID is required"),
		body("customSettings")
			.optional()
			.isObject()
			.withMessage("Custom settings must be an object"),
		body("customSettings.timeLimit")
			.optional()
			.isInt({ min: 5, max: 300 })
			.withMessage("Time limit must be between 5 and 300 minutes"),
		body("customSettings.questionCount")
			.optional()
			.isInt({ min: 1, max: 200 })
			.withMessage("Question count must be between 1 and 200"),
	],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { templateId } = req.body;

		// Get template
		const template = await TestTemplate.findById(templateId);
		if (!template) {
			return ApiResponse.notFound(res, "Test template not found");
		}

		// Validate template
		const validation = await template.validateTemplate();
		if (!validation.isValid) {
			return ApiResponse.error(
				res,
				"Template validation failed",
				400,
				validation.errors
			);
		}

		// Generate questions
		const questions = await template.generateQuestions();

		// Create test
		const test = await Test.create({
			user: req.user.id,
			template: templateId,
			timeLimit: template.timeLimit,
			timeRemaining: template.timeLimit * 60, // convert to seconds
			questions: questions.map((q) => q._id),
			settings: template.settings,
			results: {
				totalQuestions: questions.length,
				score: 0,
				correctAnswers: 0,
				incorrectAnswers: 0,
				unansweredQuestions: questions.length,
				accuracy: 0,
				timeTaken: 0,
				subjectWiseScores: [],
			},
		});

	// Populate questions for response (options are embedded, no need to populate)
	await test.populate("questions");

		// Update template stats
		template.stats.totalAttempts += 1;
		template.stats.lastUsed = new Date();
		await template.save();

		ApiResponse.success(res, { test }, "Test created successfully", 201);
	})
);

// @desc    Get test by ID
// @route   GET /api/tests/:id
// @access  Private
router.get(
	"/:id",
	protect,
	asyncHandler(async (req, res) => {
	const test = await Test.findById(req.params.id)
		.populate("questions")
		.populate("template", "name description settings");

		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Update time remaining
		await test.updateTimeRemaining();

		ApiResponse.success(res, { test });
	})
);

// @desc    Submit answer
// @route   POST /api/tests/:id/answer
// @access  Private
router.post(
	"/:id/answer",
	protect,
	[
		body("questionId").isMongoId().withMessage("Valid question ID is required"),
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
	],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const {
			questionId,
			selectedOptionId,
			timeSpent = 0,
			notes = "",
		} = req.body;

		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Check if test is in progress
		if (test.status !== "in_progress") {
			return ApiResponse.error(res, "Test is not in progress", 400);
		}

		// Check if test is expired
		if (test.isExpired()) {
			test.status = "expired";
			await test.save();
			return ApiResponse.error(res, "Test has expired", 400);
		}

		// Submit answer
		await test.submitAnswer(questionId, selectedOptionId, timeSpent, notes);

		ApiResponse.success(res, null, "Answer submitted successfully");
	})
);

// @desc    Navigate to question
// @route   POST /api/tests/:id/navigate
// @access  Private
router.post(
	"/:id/navigate",
	protect,
	[
		body("questionIndex")
			.isInt({ min: 0 })
			.withMessage("Valid question index is required"),
	],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { questionIndex } = req.body;

		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Check if test is in progress
		if (test.status !== "in_progress") {
			return ApiResponse.error(res, "Test is not in progress", 400);
		}

		// Check if question index is valid
		if (questionIndex < 0 || questionIndex >= test.questions.length) {
			return ApiResponse.error(res, "Invalid question index", 400);
		}

		// Update current question index
		test.currentQuestionIndex = questionIndex;
		await test.save();

		ApiResponse.success(res, null, "Navigation successful");
	})
);

// @desc    Complete test
// @route   POST /api/tests/:id/complete
// @access  Private
router.post(
	"/:id/complete",
	protect,
	asyncHandler(async (req, res) => {
		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Check if test is in progress
		if (test.status !== "in_progress") {
			return ApiResponse.error(res, "Test is not in progress", 400);
		}

		// Complete test
		await test.completeTest();

	// Populate results for response (options are embedded, no need to populate)
	await test.populate("questions");

		ApiResponse.success(res, { test }, "Test completed successfully");
	})
);

// @desc    Abandon test
// @route   POST /api/tests/:id/abandon
// @access  Private
router.post(
	"/:id/abandon",
	protect,
	asyncHandler(async (req, res) => {
		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Check if test is in progress
		if (test.status !== "in_progress") {
			return ApiResponse.error(res, "Test is not in progress", 400);
		}

		// Abandon test
		await test.abandonTest();

		ApiResponse.success(res, null, "Test abandoned successfully");
	})
);

// @desc    Get test results
// @route   GET /api/tests/:id/results
// @access  Private
router.get(
	"/:id/results",
	protect,
	asyncHandler(async (req, res) => {
	const test = await Test.findById(req.params.id)
		.populate("questions")
		.populate("template", "name description");

		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Check if test is completed
		if (test.status !== "completed") {
			return ApiResponse.error(res, "Test is not completed", 400);
		}

		ApiResponse.success(res, { test });
	})
);

// @desc    Get user's test history
// @route   GET /api/tests/history
// @access  Private
router.get(
	"/history",
	protect,
	asyncHandler(async (req, res) => {
		const { page = 1, limit = 20, status } = req.query;

		// Use _id from the user object (set by auth middleware)
		const userId = req.user._id;

		const query = { user: userId };
		if (status) query.status = status;

		const tests = await Test.find(query)
			.populate("template", "name description")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Test.countDocuments(query);

		ApiResponse.paginated(
			res,
			{ tests },
			{
				current: page,
				pages: Math.ceil(total / limit),
				total,
			}
		);
	})
);

// @desc    Bookmark question during test
// @route   POST /api/tests/:id/bookmark
// @access  Private
router.post(
	"/:id/bookmark",
	protect,
	[body("questionId").isMongoId().withMessage("Valid question ID is required")],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { questionId } = req.body;

		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Check if test is in progress
		if (test.status !== "in_progress") {
			return ApiResponse.error(res, "Test is not in progress", 400);
		}

		// Check if question exists in test
		const questionExists = test.questions.some(
			(q) => q.toString() === questionId
		);
		if (!questionExists) {
			return ApiResponse.error(res, "Question not found in test", 400);
		}

		// Implement bookmark storage in database
		const Bookmark = require("../models/bookmark/Bookmark");
		
		try {
			// Check if bookmark already exists
			const existingBookmark = await Bookmark.findOne({
				user: req.user.id,
				question: questionId,
			});

			if (existingBookmark) {
				return ApiResponse.error(res, "Question already bookmarked", 400);
			}

			// Create new bookmark
			await Bookmark.createBookmark({
				user: req.user.id,
				question: questionId,
			});

			ApiResponse.success(res, null, "Question bookmarked successfully");
		} catch (error) {
			console.error("Error creating bookmark:", error);
			ApiResponse.error(res, "Failed to bookmark question", 500);
		}
	})
);

// @desc    Remove bookmark from question
// @route   DELETE /api/tests/:id/bookmark
// @access  Private
router.delete(
	"/:id/bookmark",
	protect,
	[body("questionId").isMongoId().withMessage("Valid question ID is required")],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { questionId } = req.body;

		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return ApiResponse.notFound(res, "Test not found");
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return ApiResponse.forbidden(res, "Not authorized to access this test");
		}

		// Implement bookmark removal from database
		const Bookmark = require("../models/bookmark/Bookmark");
		
		try {
			// Find and remove bookmark
			const bookmark = await Bookmark.findOneAndDelete({
				user: req.user.id,
				question: questionId,
			});

			if (!bookmark) {
				return ApiResponse.error(res, "Bookmark not found", 404);
			}

			ApiResponse.success(res, null, "Bookmark removed successfully");
		} catch (error) {
			console.error("Error removing bookmark:", error);
			ApiResponse.error(res, "Failed to remove bookmark", 500);
		}
	})
);

module.exports = router;
