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

		ApiResponse.success(res, result);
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
// @route   POST /api/tests/create
// @access  Private
router.post(
	"/create",
	protect,
	checkTestPermissions,
	[body("templateId").isMongoId().withMessage("Valid template ID is required")],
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
			return ApiResponse.error(res, "Template validation failed", 400, validation.errors);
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
		});

		// Populate questions for response
		await test.populate({
			path: "questions",
			populate: {
				path: "options",
				select: "optionText optionOrder optionLetter",
			},
		});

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
router.get("/:id", protect, asyncHandler(async (req, res) => {
	const test = await Test.findById(req.params.id)
		.populate({
			path: "questions",
			populate: {
				path: "options",
				select: "optionText optionOrder optionLetter",
			},
		})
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
}));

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
				return res.status(404).json({
					success: false,
					message: "Test not found",
				});
			}

			// Check if user owns the test
			if (test.user.toString() !== req.user.id) {
				return res.status(403).json({
					success: false,
					message: "Not authorized to access this test",
				});
			}

			// Check if test is in progress
			if (test.status !== "in_progress") {
				return res.status(400).json({
					success: false,
					message: "Test is not in progress",
				});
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
		} catch (error) {
			console.error("Submit answer error:", error);
			ApiResponse.error(res, "Server error", 500);
		}
	}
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
	async (req, res) => {
		try {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

			const { questionIndex } = req.body;

			// Get test
			const test = await Test.findById(req.params.id);
			if (!test) {
				return res.status(404).json({
					success: false,
					message: "Test not found",
				});
			}

			// Check if user owns the test
			if (test.user.toString() !== req.user.id) {
				return res.status(403).json({
					success: false,
					message: "Not authorized to access this test",
				});
			}

			// Check if test is in progress
			if (test.status !== "in_progress") {
				return res.status(400).json({
					success: false,
					message: "Test is not in progress",
				});
			}

			// Check if question index is valid
			if (questionIndex < 0 || questionIndex >= test.questions.length) {
				return res.status(400).json({
					success: false,
					message: "Invalid question index",
				});
			}

			// Update current question index
			test.currentQuestionIndex = questionIndex;
			await test.save();

			res.json({
				success: true,
				message: "Navigation successful",
			});
		} catch (error) {
			console.error("Navigate error:", error);
			res.status(500).json({
				success: false,
				message: "Server error",
			});
		}
	}
);

// @desc    Complete test
// @route   POST /api/tests/:id/complete
// @access  Private
router.post("/:id/complete", protect, async (req, res) => {
	try {
		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return res.status(404).json({
				success: false,
				message: "Test not found",
			});
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return res.status(403).json({
				success: false,
				message: "Not authorized to access this test",
			});
		}

		// Check if test is in progress
		if (test.status !== "in_progress") {
			return res.status(400).json({
				success: false,
				message: "Test is not in progress",
			});
		}

		// Complete test
		await test.completeTest();

		// Populate results for response
		await test.populate({
			path: "questions",
			populate: {
				path: "options",
				select: "optionText optionOrder optionLetter isCorrect",
			},
		});

		res.json({
			success: true,
			message: "Test completed successfully",
			data: { test },
		});
	} catch (error) {
		console.error("Complete test error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
});

// @desc    Abandon test
// @route   POST /api/tests/:id/abandon
// @access  Private
router.post("/:id/abandon", protect, async (req, res) => {
	try {
		// Get test
		const test = await Test.findById(req.params.id);
		if (!test) {
			return res.status(404).json({
				success: false,
				message: "Test not found",
			});
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return res.status(403).json({
				success: false,
				message: "Not authorized to access this test",
			});
		}

		// Check if test is in progress
		if (test.status !== "in_progress") {
			return res.status(400).json({
				success: false,
				message: "Test is not in progress",
			});
		}

		// Abandon test
		await test.abandonTest();

		res.json({
			success: true,
			message: "Test abandoned successfully",
		});
	} catch (error) {
		console.error("Abandon test error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
});

// @desc    Get test results
// @route   GET /api/tests/:id/results
// @access  Private
router.get("/:id/results", protect, async (req, res) => {
	try {
		const test = await Test.findById(req.params.id)
			.populate({
				path: "questions",
				populate: {
					path: "options",
					select: "optionText optionOrder optionLetter isCorrect",
				},
			})
			.populate("template", "name description");

		if (!test) {
			return res.status(404).json({
				success: false,
				message: "Test not found",
			});
		}

		// Check if user owns the test
		if (test.user.toString() !== req.user.id) {
			return res.status(403).json({
				success: false,
				message: "Not authorized to access this test",
			});
		}

		// Check if test is completed
		if (test.status !== "completed") {
			return res.status(400).json({
				success: false,
				message: "Test is not completed",
			});
		}

		res.json({
			success: true,
			data: { test },
		});
	} catch (error) {
		console.error("Get test results error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
});

// @desc    Get user's test history
// @route   GET /api/tests/history
// @access  Private
router.get("/history", protect, async (req, res) => {
	try {
		const { page = 1, limit = 20, status } = req.query;

		const query = { user: req.user.id };
		if (status) query.status = status;

		const tests = await Test.find(query)
			.populate("template", "name description")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Test.countDocuments(query);

		res.json({
			success: true,
			data: {
				tests,
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total,
					pages: Math.ceil(total / limit),
				},
			},
		});
	} catch (error) {
		console.error("Get test history error:", error);
		res.status(500).json({
			success: false,
			message: "Server error",
		});
	}
});

module.exports = router;
