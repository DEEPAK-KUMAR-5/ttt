const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: [true, "Please add a topic name"],
			trim: true,
			maxlength: [100, "Topic name cannot be more than 100 characters"],
		},
		description: {
			type: String,
			trim: true,
			maxlength: [500, "Description cannot be more than 500 characters"],
		},
		subject: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Subject",
			required: [true, "Please select a subject"],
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
	},
	{
		timestamps: true,
	}
);

// Index for performance - Note: Some indexes are already defined in config/indexes.js
topicSchema.index({ subject: 1, name: 1 });
topicSchema.index({ isActive: 1 });
topicSchema.index({ order: 1 });

// Method to update question count
topicSchema.methods.updateQuestionCount = async function () {
	const Question = require("./Question");

	const totalQuestions = await Question.countDocuments({ topic: this._id });
	const approvedQuestions = await Question.countDocuments({
		topic: this._id,
		reviewStatus: "approved",
	});

	this.stats.totalQuestions = totalQuestions;
	this.stats.approvedQuestions = approvedQuestions;

	return this.save();
};

module.exports = mongoose.model("Topic", topicSchema);
