const Question = require("../models/question/Question");
const Subject = require("../models/question/Subject");
const Topic = require("../models/question/Topic");

class QuestionService {
	// Get questions with filters
	static async getQuestions(filters = {}, pagination = { page: 1, limit: 20 }) {
		const { search, subject, topic, difficulty, type } = filters;
		const { page, limit } = pagination;

		const query = {};

		if (search) {
			query.$or = [
				{ question: { $regex: search, $options: "i" } },
				{ explanation: { $regex: search, $options: "i" } },
			];
		}

		if (subject) query.subject = subject;
		if (topic) query.topic = topic;
		if (difficulty) query.difficulty = difficulty;
		if (type) query.type = type;

		const questions = await Question.find(query)
			.populate("subject", "name color")
			.populate("topic", "name")
			.populate("createdBy", "fullName")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Question.countDocuments(query);

		return {
			questions,
			pagination: {
				current: page,
				pages: Math.ceil(total / limit),
				total,
			},
		};
	}

	// Get question by ID
	static async getQuestionById(questionId) {
		const question = await Question.findById(questionId)
			.populate("subject", "name color")
			.populate("topic", "name")
			.populate("createdBy", "fullName");

		if (!question) {
			throw new Error("Question not found");
		}

		return question;
	}

	// Create question
	static async createQuestion(questionData, createdBy) {
		const question = await Question.create({
			...questionData,
			createdBy,
		});

		return question;
	}

	// Update question
	static async updateQuestion(questionId, updateData, userId) {
		const question = await Question.findById(questionId);
		if (!question) {
			throw new Error("Question not found");
		}

		// Check if user is authorized to update
		if (question.createdBy.toString() !== userId) {
			throw new Error("Unauthorized to update this question");
		}

		const updatedQuestion = await Question.findByIdAndUpdate(
			questionId,
			updateData,
			{ new: true, runValidators: true }
		);

		return updatedQuestion;
	}

	// Delete question
	static async deleteQuestion(questionId, userId) {
		const question = await Question.findById(questionId);
		if (!question) {
			throw new Error("Question not found");
		}

		// Check if user is authorized to delete
		if (question.createdBy.toString() !== userId) {
			throw new Error("Unauthorized to delete this question");
		}

		await Question.findByIdAndDelete(questionId);
		return true;
	}

	// Get subjects
	static async getSubjects() {
		return await Subject.find({ isActive: true }).sort({ order: 1, name: 1 });
	}

	// Get topics by subject
	static async getTopicsBySubject(subjectId) {
		return await Topic.find({
			subject: subjectId,
			isActive: true,
		}).sort({ order: 1, name: 1 });
	}

	// Get question statistics
	static async getQuestionStats() {
		const totalQuestions = await Question.countDocuments();
		const questionsBySubject = await Question.aggregate([
			{
				$group: {
					_id: "$subject",
					count: { $sum: 1 },
				},
			},
			{
				$lookup: {
					from: "subjects",
					localField: "_id",
					foreignField: "_id",
					as: "subject",
				},
			},
			{
				$unwind: "$subject",
			},
			{
				$project: {
					subject: "$subject.name",
					count: 1,
				},
			},
		]);

		const questionsByDifficulty = await Question.aggregate([
			{
				$group: {
					_id: "$difficulty",
					count: { $sum: 1 },
				},
			},
		]);

		return {
			totalQuestions,
			questionsBySubject,
			questionsByDifficulty,
		};
	}

	// Search questions
	static async searchQuestions(searchQuery, filters = {}) {
		const { subject, topic, difficulty, page = 1, limit = 20 } = filters;

		const query = {};

		if (searchQuery) {
			query.$or = [
				{ question: { $regex: searchQuery, $options: "i" } },
				{ explanation: { $regex: searchQuery, $options: "i" } },
			];
		}

		if (subject) query.subject = subject;
		if (topic) query.topic = topic;
		if (difficulty) query.difficulty = difficulty;

		const questions = await Question.find(query)
			.populate("subject", "name color")
			.populate("topic", "name")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Question.countDocuments(query);

		return {
			questions,
			pagination: {
				current: page,
				pages: Math.ceil(total / limit),
				total,
			},
		};
	}
}

module.exports = QuestionService;

