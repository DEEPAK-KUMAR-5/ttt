const Test = require("../models/test/Test");
const TestTemplate = require("../models/test/TestTemplate");
const Question = require("../models/question/Question");

class TestService {
	// Create test from template
	static async createTestFromTemplate(userId, templateId, customSettings = {}) {
		const template = await TestTemplate.findById(templateId);
		if (!template) {
			throw new Error("Test template not found");
		}

		// Get questions based on template settings
		const questions = await this.getQuestionsForTemplate(
			template,
			customSettings
		);

		// Create test
		const test = await Test.create({
			user: userId,
			template: templateId,
			questions: questions.map((q) => q._id),
			settings: {
				...template.settings,
				...customSettings,
			},
			status: "in_progress",
		});

		return test;
	}

	// Get questions for template
	static async getQuestionsForTemplate(template, customSettings = {}) {
		const { subjects, topics, difficulty, questionCount } = {
			...template.settings,
			...customSettings,
		};

		const query = {};

		if (subjects && subjects.length > 0) {
			query.subject = { $in: subjects };
		}

		if (topics && topics.length > 0) {
			query.topic = { $in: topics };
		}

		if (difficulty && difficulty.length > 0) {
			query.difficulty = { $in: difficulty };
		}

		// Get random questions
		const questions = await Question.aggregate([
			{ $match: query },
			{ $sample: { size: questionCount || 20 } },
		]);

		return questions;
	}

	// Submit test answer
	static async submitTestAnswer(testId, questionId, answer, userId) {
		const test = await Test.findById(testId);
		if (!test) {
			throw new Error("Test not found");
		}

		if (test.user.toString() !== userId) {
			throw new Error("Unauthorized");
		}

		if (test.status !== "in_progress") {
			throw new Error("Test is not in progress");
		}

		// Update answer
		const questionIndex = test.answers.findIndex(
			(a) => a.question.toString() === questionId
		);

		if (questionIndex >= 0) {
			test.answers[questionIndex].answer = answer;
			test.answers[questionIndex].answeredAt = new Date();
		} else {
			test.answers.push({
				question: questionId,
				answer,
				answeredAt: new Date(),
			});
		}

		await test.save();
		return test;
	}

	// Complete test
	static async completeTest(testId, userId) {
		const test = await Test.findById(testId)
			.populate("questions")
			.populate("answers.question");

		if (!test) {
			throw new Error("Test not found");
		}

		if (test.user.toString() !== userId) {
			throw new Error("Unauthorized");
		}

		if (test.status !== "in_progress") {
			throw new Error("Test is not in progress");
		}

		// Calculate score
		const score = this.calculateTestScore(test);

		// Update test
		test.status = "completed";
		test.score = score;
		test.completedAt = new Date();
		await test.save();

		return test;
	}

	// Calculate test score
	static calculateTestScore(test) {
		let correctAnswers = 0;
		let totalQuestions = test.questions.length;

		test.questions.forEach((question) => {
			const answer = test.answers.find(
				(a) => a.question.toString() === question._id.toString()
			);

			if (answer && answer.answer === question.correctAnswer) {
				correctAnswers++;
			}
		});

		return Math.round((correctAnswers / totalQuestions) * 100);
	}

	// Get test results
	static async getTestResults(testId, userId) {
		const test = await Test.findById(testId)
			.populate("questions")
			.populate("template", "name description")
			.populate("user", "fullName email");

		if (!test) {
			throw new Error("Test not found");
		}

		if (test.user._id.toString() !== userId) {
			throw new Error("Unauthorized");
		}

		return test;
	}

	// Get user's test history
	static async getUserTestHistory(
		userId,
		filters = {},
		pagination = { page: 1, limit: 20 }
	) {
		const { status, subject, dateFrom, dateTo } = filters;
		const { page, limit } = pagination;

		const query = { user: userId };

		if (status) query.status = status;
		if (dateFrom || dateTo) {
			query.createdAt = {};
			if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
			if (dateTo) query.createdAt.$lte = new Date(dateTo);
		}

		const tests = await Test.find(query)
			.populate("template", "name description")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Test.countDocuments(query);

		return {
			tests,
			pagination: {
				current: page,
				pages: Math.ceil(total / limit),
				total,
			},
		};
	}

	// Get test analytics
	static async getTestAnalytics(userId, period = "30d") {
		const now = new Date();
		let startDate;

		switch (period) {
			case "7d":
				startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
				break;
			case "30d":
				startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
				break;
			case "90d":
				startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
				break;
			default:
				startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
		}

		const tests = await Test.find({
			user: userId,
			status: "completed",
			completedAt: { $gte: startDate },
		});

		const totalTests = tests.length;
		const averageScore =
			totalTests > 0
				? tests.reduce((sum, test) => sum + test.score, 0) / totalTests
				: 0;
		const bestScore =
			totalTests > 0 ? Math.max(...tests.map((test) => test.score)) : 0;

		return {
			totalTests,
			averageScore: Math.round(averageScore),
			bestScore,
			period,
		};
	}
}

module.exports = TestService;
