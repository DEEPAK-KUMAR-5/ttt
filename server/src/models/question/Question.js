const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
	{
		prompt: {
			type: String,
			required: [true, "Please add a question prompt"],
			trim: true,
			maxlength: [1000, "Question prompt cannot be more than 1000 characters"],
		},
		explanation: {
			type: String,
			trim: true,
			maxlength: [2000, "Explanation cannot be more than 2000 characters"],
		},
		difficulty: {
			type: String,
			enum: ["easy", "medium", "hard"],
			required: [true, "Please select a difficulty level"],
		},
		subject: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Subject",
			required: [true, "Please select a subject"],
		},
		topic: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Topic",
			required: [true, "Please select a topic"],
		},
		options: [
			{
				optionText: {
					type: String,
					required: [true, "Please add option text"],
					trim: true,
					maxlength: [500, "Option text cannot be more than 500 characters"],
				},
				isCorrect: {
					type: Boolean,
					default: false,
				},
				explanation: {
					type: String,
					trim: true,
					maxlength: [
						1000,
						"Option explanation cannot be more than 1000 characters",
					],
				},
				optionOrder: {
					type: Number,
					required: true,
				},
				optionLetter: {
					type: String,
					required: true,
					enum: ["A", "B", "C", "D", "E", "F"],
				},
			},
		],
		media: {
			type: {
				type: String,
				enum: ["image", "video", "audio"],
				default: null,
			},
			url: {
				type: String,
				default: null,
			},
			altText: {
				type: String,
				default: null,
			},
		},
		tags: [
			{
				type: String,
				trim: true,
				maxlength: [50, "Tag cannot be more than 50 characters"],
			},
		],
		reviewStatus: {
			type: String,
			enum: ["pending", "approved", "rejected", "needs_revision"],
			default: "pending",
		},
		reviewedBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			default: null,
		},
		reviewedAt: {
			type: Date,
			default: null,
		},
		reviewNotes: {
			type: String,
			trim: true,
			maxlength: [500, "Review notes cannot be more than 500 characters"],
		},
		stats: {
			totalAttempts: {
				type: Number,
				default: 0,
			},
			correctAttempts: {
				type: Number,
				default: 0,
			},
			averageTime: {
				type: Number,
				default: 0, // in seconds
			},
			lastUsed: {
				type: Date,
				default: null,
			},
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
	},
	{
		timestamps: true,
	}
);

// Indexes for performance - Note: Some indexes are already defined in config/indexes.js
questionSchema.index({ subject: 1, topic: 1 });
questionSchema.index({ difficulty: 1 });
questionSchema.index({ reviewStatus: 1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ isActive: 1 });
questionSchema.index({ createdAt: -1 });

// Virtual for accuracy percentage
questionSchema.virtual("accuracy").get(function () {
	if (this.stats.totalAttempts === 0) return 0;
	return Math.round(
		(this.stats.correctAttempts / this.stats.totalAttempts) * 100
	);
});

// Method to validate question structure
questionSchema.methods.validateStructure = function () {
	const errors = [];

	// Check if at least 2 options exist
	if (this.options.length < 2) {
		errors.push("Question must have at least 2 options");
	}

	// Check if exactly one correct option exists
	const correctOptions = this.options.filter((opt) => opt.isCorrect);
	if (correctOptions.length !== 1) {
		errors.push("Question must have exactly one correct option");
	}

	// Check if all options have unique letters
	const optionLetters = this.options.map((opt) => opt.optionLetter);
	const uniqueLetters = [...new Set(optionLetters)];
	if (optionLetters.length !== uniqueLetters.length) {
		errors.push("Option letters must be unique");
	}

	// Check if options are in order
	const sortedOptions = [...this.options].sort(
		(a, b) => a.optionOrder - b.optionOrder
	);
	const isOrdered = this.options.every(
		(opt, index) => opt.optionOrder === sortedOptions[index].optionOrder
	);
	if (!isOrdered) {
		errors.push("Options must be in correct order");
	}

	return {
		isValid: errors.length === 0,
		errors,
	};
};

// Method to update stats after test attempt
questionSchema.methods.updateStats = function (isCorrect, timeSpent) {
	this.stats.totalAttempts += 1;
	this.stats.lastUsed = new Date();

	if (isCorrect) {
		this.stats.correctAttempts += 1;
	}

	// Update average time
	const totalTime =
		this.stats.averageTime * (this.stats.totalAttempts - 1) + timeSpent;
	this.stats.averageTime = Math.round(totalTime / this.stats.totalAttempts);

	return this.save();
};

// Method to get random questions for test
questionSchema.statics.getRandomQuestions = async function (
	filters,
	limit = 10
) {
	const { subjects, topics, difficulty, excludeIds = [], tags = [] } = filters;

	const query = {
		isActive: true,
		reviewStatus: "approved",
		_id: { $nin: excludeIds },
	};

	if (subjects && subjects.length > 0) query.subject = { $in: subjects };
	if (topics && topics.length > 0) query.topic = { $in: topics };
	if (difficulty) query.difficulty = difficulty;
	if (tags.length > 0) query.tags = { $in: tags };

	// Get random questions
	const questions = await this.aggregate([
		{ $match: query },
		{ $sample: { size: limit } },
		{
			$lookup: {
				from: "subjects",
				localField: "subject",
				foreignField: "_id",
				as: "subjectData",
			},
		},
		{
			$lookup: {
				from: "topics",
				localField: "topic",
				foreignField: "_id",
				as: "topicData",
			},
		},
		{
			$addFields: {
				subject: { $arrayElemAt: ["$subjectData", 0] },
				topic: { $arrayElemAt: ["$topicData", 0] },
			},
		},
	]);

	return questions;
};

// Method to search questions
questionSchema.statics.searchQuestions = async function (
	searchQuery,
	filters = {}
) {
	const {
		subject,
		topic,
		difficulty,
		reviewStatus,
		tags,
		page = 1,
		limit = 20,
	} = filters;

	const query = {};

	// Text search
	if (searchQuery) {
		query.$or = [
			{ prompt: { $regex: searchQuery, $options: "i" } },
			{ explanation: { $regex: searchQuery, $options: "i" } },
			{ tags: { $in: [new RegExp(searchQuery, "i")] } },
		];
	}

	// Filter by subject
	if (subject) query.subject = subject;

	// Filter by topic
	if (topic) query.topic = topic;

	// Filter by difficulty
	if (difficulty) query.difficulty = difficulty;

	// Filter by review status
	if (reviewStatus) query.reviewStatus = reviewStatus;

	// Filter by tags
	if (tags && tags.length > 0) {
		query.tags = { $in: tags };
	}

	const skip = (page - 1) * limit;

	const questions = await this.find(query)
		.populate("subject", "name")
		.populate("topic", "name")
		.populate("createdBy", "fullName email")
		.sort({ createdAt: -1 })
		.skip(skip)
		.limit(limit);

	const total = await this.countDocuments(query);

	return {
		questions,
		pagination: {
			page,
			limit,
			total,
			pages: Math.ceil(total / limit),
		},
	};
};

module.exports = mongoose.model("Question", questionSchema);
