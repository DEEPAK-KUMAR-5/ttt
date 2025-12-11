const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, "Please add a subject name"],
			trim: true,
			maxlength: [100, "Subject name cannot be more than 100 characters"],
		},
		description: {
			type: String,
			trim: true,
			maxlength: [500, "Description cannot be more than 500 characters"],
		},
		icon: {
			type: String,
			default: null,
		},
		color: {
			type: String,
			default: "#3B82F6",
			match: [/^#[0-9A-F]{6}$/i, "Please add a valid hex color"],
		},
		order: {
			type: Number,
			default: 0,
		},
		isActive: {
			type: Boolean,
			default: true,
		},
		stats: {
			totalQuestions: {
				type: Number,
				default: 0,
			},
			approvedQuestions: {
				type: Number,
				default: 0,
			},
			totalTests: {
				type: Number,
				default: 0,
			},
			averageScore: {
				type: Number,
				default: 0,
			},
		},
		topics: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "Topic",
			},
		],
	},
	{
		timestamps: true,
	}
);

// Index for performance - Note: Some indexes are already defined in config/indexes.js
subjectSchema.index({ name: 1 });
subjectSchema.index({ isActive: 1 });
subjectSchema.index({ order: 1 });

// Method to update question count
subjectSchema.methods.updateQuestionCount = async function () {
	const Question = require("./Question");

	const totalQuestions = await Question.countDocuments({ subject: this._id });
	const approvedQuestions = await Question.countDocuments({
		subject: this._id,
		reviewStatus: "approved",
	});

	this.stats.totalQuestions = totalQuestions;
	this.stats.approvedQuestions = approvedQuestions;

	return this.save();
};

// Method to get subject with topics
subjectSchema.methods.getWithTopics = async function () {
	const Topic = require("./Topic");

	const topics = await Topic.find({ subject: this._id, isActive: true }).sort({
		order: 1,
		name: 1,
	});

	return {
		...this.toObject(),
		topics,
	};
};

module.exports = mongoose.model("Subject", subjectSchema);
