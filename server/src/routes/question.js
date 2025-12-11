const express = require("express");
const { body, validationResult } = require("express-validator");
const { protect, authorize } = require("../middleware/auth");
const Question = require("../models/question/Question");
const Subject = require("../models/question/Subject");
const Topic = require("../models/question/Topic");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/response");

const router = express.Router();

// @desc    Get all subjects
// @route   GET /api/questions/subjects
// @access  Public
router.get(
	"/subjects",
	asyncHandler(async (req, res) => {
		const subjects = await Subject.find({ isActive: true }).sort({
			order: 1,
			name: 1,
		});

		ApiResponse.success(res, { subjects });
	})
);

// @desc    Get topics by subject
// @route   GET /api/questions/subjects/:subjectId/topics
// @access  Public
router.get(
	"/subjects/:subjectId/topics",
	asyncHandler(async (req, res) => {
		const topics = await Topic.find({
			subject: req.params.subjectId,
			isActive: true,
		}).sort({ order: 1, name: 1 });

		ApiResponse.success(res, { topics });
	})
);

// @desc    Search questions
// @route   GET /api/questions/search
// @access  Public
router.get(
	"/search",
	asyncHandler(async (req, res) => {
		const {
			q: searchQuery,
			subject,
			topic,
			difficulty,
			page = 1,
			limit = 20,
		} = req.query;

		const filters = {
			subject,
			topic,
			difficulty,
			page: parseInt(page),
			limit: parseInt(limit),
		};

		const result = await Question.searchQuestions(searchQuery, filters);

		ApiResponse.success(res, result);
	})
);

// @desc    Get question by ID
// @route   GET /api/questions/:id
// @access  Public
router.get(
	"/:id",
	asyncHandler(async (req, res) => {
		const question = await Question.findById(req.params.id)
			.populate("subject", "name color")
			.populate("topic", "name")
			.populate("createdBy", "fullName");

		if (!question) {
			return ApiResponse.notFound(res, "Question not found");
		}

		ApiResponse.success(res, { question });
	})
);

module.exports = router;
