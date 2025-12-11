const mongoose = require("mongoose");

const testTemplateSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, "Please add a template name"],
			trim: true,
			maxlength: [100, "Template name cannot be more than 100 characters"],
		},
		description: {
			type: String,
			trim: true,
			maxlength: [500, "Description cannot be more than 500 characters"],
		},
		type: {
			type: String,
			enum: ["practice", "assessment", "exam", "custom"],
			default: "practice",
		},
		subjects: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "Subject",
				required: true,
			},
		],
		topics: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "Topic",
			},
		],
		difficulty: {
			type: String,
			enum: ["easy", "medium", "hard", "mixed"],
			default: "mixed",
		},
		questionCount: {
			type: Number,
			required: [true, "Please specify number of questions"],
			min: [1, "Must have at least 1 question"],
			max: [100, "Cannot have more than 100 questions"],
		},
		timeLimit: {
			type: Number,
			required: [true, "Please specify time limit"],
			min: [1, "Time limit must be at least 1 minute"],
			max: [300, "Time limit cannot exceed 300 minutes"],
		},
		passingScore: {
			type: Number,
			default: 70,
			min: [0, "Passing score cannot be negative"],
			max: [100, "Passing score cannot exceed 100"],
		},
		settings: {
			randomizeQuestions: {
				type: Boolean,
				default: false,
			},
			randomizeOptions: {
				type: Boolean,
				default: false,
			},
			allowReview: {
				type: Boolean,
				default: true,
			},
			showExplanations: {
				type: Boolean,
				default: true,
			},
			showCorrectAnswers: {
				type: Boolean,
				default: true,
			},
			allowSkip: {
				type: Boolean,
				default: false,
			},
			autoSubmit: {
				type: Boolean,
				default: false,
			},
			questionTimer: {
				enabled: {
					type: Boolean,
					default: false,
				},
				duration: {
					type: Number,
					default: 15, // seconds
				},
			},
		},
		tags: [
			{
				type: String,
				trim: true,
				maxlength: [50, "Tag cannot be more than 50 characters"],
			},
		],
		isActive: {
			type: Boolean,
			default: true,
		},
		isPublic: {
			type: Boolean,
			default: false,
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		stats: {
			totalAttempts: {
				type: Number,
				default: 0,
			},
			averageScore: {
				type: Number,
				default: 0,
			},
			averageTime: {
				type: Number,
				default: 0, // in minutes
			},
			passRate: {
				type: Number,
				default: 0,
			},
			lastUsed: {
				type: Date,
				default: null,
			},
		},
	},
	{
		timestamps: true,
	}
);

// Index for performance - Note: Some indexes are already defined in config/indexes.js
testTemplateSchema.index({ type: 1, isActive: 1 });
testTemplateSchema.index({ subjects: 1 });
testTemplateSchema.index({ createdBy: 1 });
testTemplateSchema.index({ isPublic: 1 });
testTemplateSchema.index({ tags: 1 });

// Method to generate questions for test
testTemplateSchema.methods.generateQuestions = async function () {
	const Question = require("../question/Question");

	const filters = {
		subjects: this.subjects,
		topics: this.topics.length > 0 ? this.topics : undefined,
		difficulty: this.difficulty === "mixed" ? undefined : this.difficulty,
	};

	const questions = await Question.getRandomQuestions(
		filters,
		this.questionCount
	);

	if (questions.length < this.questionCount) {
		throw new Error(
			`Not enough questions available. Found ${questions.length} questions, need ${this.questionCount}`
		);
	}

	return questions;
};

// Method to validate template
testTemplateSchema.methods.validateTemplate = async function () {
	const Question = require("../question/Question");
	const errors = [];

	// Check if subjects exist
	const Subject = require("../question/Subject");
	const subjects = await Subject.find({
		_id: { $in: this.subjects },
		isActive: true,
	});
	if (subjects.length !== this.subjects.length) {
		errors.push("One or more subjects are invalid or inactive");
	}

	// Check if topics exist and belong to selected subjects
	if (this.topics.length > 0) {
		const Topic = require("../question/Topic");
		const topics = await Topic.find({
			_id: { $in: this.topics },
			subject: { $in: this.subjects },
			isActive: true,
		});
		if (topics.length !== this.topics.length) {
			errors.push(
				"One or more topics are invalid, inactive, or do not belong to selected subjects"
			);
		}
	}

	// Check if enough questions are available
	const availableQuestions = await Question.countDocuments({
		subject: { $in: this.subjects },
		topic: this.topics.length > 0 ? { $in: this.topics } : { $exists: true },
		difficulty:
			this.difficulty === "mixed" ? { $exists: true } : this.difficulty,
		isActive: true,
		reviewStatus: "approved",
	});

	if (availableQuestions < this.questionCount) {
		errors.push(
			`Not enough questions available. Found ${availableQuestions} questions, need ${this.questionCount}`
		);
	}

	return {
		isValid: errors.length === 0,
		errors,
		availableQuestions,
	};
};

// Method to update stats after test completion
testTemplateSchema.methods.updateStats = function (score, timeTaken) {
	this.stats.totalAttempts += 1;
	this.stats.lastUsed = new Date();

	// Update average score
	const totalScore =
		this.stats.averageScore * (this.stats.totalAttempts - 1) + score;
	this.stats.averageScore = Math.round(totalScore / this.stats.totalAttempts);

	// Update average time
	const totalTime =
		this.stats.averageTime * (this.stats.totalAttempts - 1) + timeTaken;
	this.stats.averageTime = Math.round(totalTime / this.stats.totalAttempts);

	// Update pass rate
	const passedTests = Math.floor(
		(this.stats.passRate / 100) * (this.stats.totalAttempts - 1)
	);
	if (score >= this.passingScore) {
		this.stats.passRate = Math.round(
			((passedTests + 1) / this.stats.totalAttempts) * 100
		);
	} else {
		this.stats.passRate = Math.round(
			(passedTests / this.stats.totalAttempts) * 100
		);
	}

	return this.save();
};

// Static method to search templates
testTemplateSchema.statics.searchTemplates = async function (
	searchQuery,
	filters = {}
) {
	const {
		type,
		subjects,
		difficulty,
		isPublic,
		createdBy,
		page = 1,
		limit = 20,
	} = filters;

	const query = { isActive: true };

	// Text search
	if (searchQuery) {
		query.$or = [
			{ name: { $regex: searchQuery, $options: "i" } },
			{ description: { $regex: searchQuery, $options: "i" } },
			{ tags: { $in: [new RegExp(searchQuery, "i")] } },
		];
	}

	// Filter by type
	if (type) query.type = type;

	// Filter by subjects
	if (subjects && subjects.length > 0) {
		query.subjects = { $in: subjects };
	}

	// Filter by difficulty
	if (difficulty) query.difficulty = difficulty;

	// Filter by public/private
	if (isPublic !== undefined) query.isPublic = isPublic;

	// Filter by creator
	if (createdBy) query.createdBy = createdBy;

	const skip = (page - 1) * limit;

	const templates = await this.find(query)
		.populate("subjects", "name color")
		.populate("topics", "name")
		.populate("createdBy", "fullName email")
		.sort({ createdAt: -1 })
		.skip(skip)
		.limit(limit);

	const total = await this.countDocuments(query);

	return {
		templates,
		pagination: {
			page,
			limit,
			total,
			pages: Math.ceil(total / limit),
		},
	};
};

module.exports = mongoose.model("TestTemplate", testTemplateSchema);
