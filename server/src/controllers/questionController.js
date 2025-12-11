const Question = require("../models/question/Question");
const Subject = require("../models/question/Subject");
const Topic = require("../models/question/Topic");
const { validationResult } = require("express-validator");

// @desc    Get all subjects
// @route   GET /api/questions/subjects
// @access  Public
const getSubjects = async (req, res) => {
	try {
		const subjects = await Subject.find({ isActive: true })
			.populate("topics", "name order isActive")
			.sort({ order: 1, name: 1 });

		res.json({
			success: true,
			data: { subjects },
		});
	} catch (error) {
		console.error("Get subjects error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting subjects",
		});
	}
};

// @desc    Get topics by subject
// @route   GET /api/questions/subjects/:subjectId/topics
// @access  Public
const getTopicsBySubject = async (req, res) => {
	try {
		const { subjectId } = req.params;
		const { page = 1, limit = 20 } = req.query;

		const topics = await Topic.find({
			subject: subjectId,
			isActive: true,
		})
			.populate("subject", "name icon color")
			.sort({ order: 1, name: 1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Topic.countDocuments({
			subject: subjectId,
			isActive: true,
		});

		res.json({
			success: true,
			data: {
				topics,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / limit),
					total,
				},
			},
		});
	} catch (error) {
		console.error("Get topics by subject error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting topics",
		});
	}
};

// @desc    Search questions
// @route   GET /api/questions/search
// @access  Public
const searchQuestions = async (req, res) => {
	try {
		const {
			page = 1,
			limit = 20,
			query,
			subject,
			topic,
			difficulty,
			type,
			tags,
		} = req.query;

		// Build filter object
		const filter = { isActive: true };

		if (query) {
			filter.$or = [
				{ prompt: { $regex: query, $options: "i" } },
				{ explanation: { $regex: query, $options: "i" } },
				{ tags: { $in: [new RegExp(query, "i")] } },
			];
		}

		if (subject) filter.subject = subject;
		if (topic) filter.topic = topic;
		if (difficulty) filter.difficulty = difficulty;
		if (type) filter.type = type;
		if (tags) {
			const tagArray = Array.isArray(tags) ? tags : [tags];
			filter.tags = { $in: tagArray };
		}

		const questions = await Question.find(filter)
			.populate("subject", "name icon color")
			.populate("topic", "name")
			.select("-correctAnswer") // Exclude correct answer for security
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Question.countDocuments(filter);

		res.json({
			success: true,
			data: {
				questions,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / limit),
					total,
				},
			},
		});
	} catch (error) {
		console.error("Search questions error:", error);
		res.status(500).json({
			success: false,
			message: "Server error searching questions",
		});
	}
};

// @desc    Get question by ID
// @route   GET /api/questions/:id
// @access  Public
const getQuestion = async (req, res) => {
	try {
		const question = await Question.findById(req.params.id)
			.populate("subject", "name icon color")
			.populate("topic", "name");

		if (!question) {
			return res.status(404).json({
				success: false,
				message: "Question not found",
			});
		}

		// Exclude correct answers for security
		const questionData = question.toObject();
		questionData.options = questionData.options.map((option) => ({
			...option,
			isCorrect: undefined, // Hide correct answer
		}));

		res.json({
			success: true,
			data: { question: questionData },
		});
	} catch (error) {
		console.error("Get question error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting question",
		});
	}
};

// @desc    Get random questions
// @route   GET /api/questions/random
// @access  Public
const getRandomQuestions = async (req, res) => {
	try {
		const {
			count = 10,
			subject,
			topic,
			difficulty,
			excludeIds = [],
		} = req.query;

		// Build filter object
		const filter = { isActive: true };
		if (subject) filter.subject = subject;
		if (topic) filter.topic = topic;
		if (difficulty) filter.difficulty = difficulty;
		if (excludeIds.length > 0) {
			filter._id = { $nin: excludeIds };
		}

		const questions = await Question.getRandomQuestions(
			parseInt(count),
			filter
		);

		// Exclude correct answers for security
		const questionsData = questions.map((q) => {
			const questionObj = q.toObject();
			questionObj.options = questionObj.options.map((option) => ({
				...option,
				isCorrect: undefined, // Hide correct answer
			}));
			return questionObj;
		});

		res.json({
			success: true,
			data: { questions: questionsData },
		});
	} catch (error) {
		console.error("Get random questions error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting random questions",
		});
	}
};

// @desc    Get question statistics
// @route   GET /api/questions/:id/stats
// @access  Public
const getQuestionStats = async (req, res) => {
	try {
		const question = await Question.findById(req.params.id);

		if (!question) {
			return res.status(404).json({
				success: false,
				message: "Question not found",
			});
		}

		res.json({
			success: true,
			data: {
				stats: question.stats,
			},
		});
	} catch (error) {
		console.error("Get question stats error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting question statistics",
		});
	}
};

// @desc    Update question statistics
// @route   PUT /api/questions/:id/stats
// @access  Private
const updateQuestionStats = async (req, res) => {
	try {
		const { isCorrect, timeSpent } = req.body;
		const questionId = req.params.id;

		const question = await Question.findById(questionId);
		if (!question) {
			return res.status(404).json({
				success: false,
				message: "Question not found",
			});
		}

		// Update question statistics
		const result = await question.updateStats(isCorrect, timeSpent);

		res.json({
			success: true,
			message: "Question statistics updated successfully",
			data: { stats: result },
		});
	} catch (error) {
		console.error("Update question stats error:", error);
		res.status(500).json({
			success: false,
			message: "Server error updating question statistics",
		});
	}
};

// @desc    Get question difficulty distribution
// @route   GET /api/questions/difficulty-distribution
// @access  Public
const getDifficultyDistribution = async (req, res) => {
	try {
		const { subject, topic } = req.query;

		// Build filter object
		const filter = { isActive: true };
		if (subject) filter.subject = subject;
		if (topic) filter.topic = topic;

		const distribution = await Question.aggregate([
			{ $match: filter },
			{
				$group: {
					_id: "$difficulty",
					count: { $sum: 1 },
				},
			},
			{ $sort: { _id: 1 } },
		]);

		res.json({
			success: true,
			data: { distribution },
		});
	} catch (error) {
		console.error("Get difficulty distribution error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting difficulty distribution",
		});
	}
};

module.exports = {
	getSubjects,
	getTopicsBySubject,
	searchQuestions,
	getQuestion,
	getRandomQuestions,
	getQuestionStats,
	updateQuestionStats,
	getDifficultyDistribution,
};
