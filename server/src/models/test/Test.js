const mongoose = require("mongoose");

const testSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		template: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "TestTemplate",
			required: true,
		},
		status: {
			type: String,
			enum: ["in_progress", "completed", "abandoned", "expired"],
			default: "in_progress",
		},
		startedAt: {
			type: Date,
			default: Date.now,
		},
		completedAt: {
			type: Date,
			default: null,
		},
		timeLimit: {
			type: Number,
			required: true, // in minutes
		},
		timeRemaining: {
			type: Number,
			required: true, // in seconds
		},
		currentQuestionIndex: {
			type: Number,
			default: 0,
		},
		questions: [
			{
				type: mongoose.Schema.Types.ObjectId,
				ref: "Question",
			},
		],
		answers: [
			{
				question: {
					type: mongoose.Schema.Types.ObjectId,
					ref: "Question",
					required: true,
				},
				selectedOptionId: {
					type: mongoose.Schema.Types.ObjectId,
					default: null,
				},
				selectedOptionText: {
					type: String,
					default: "",
				},
				isCorrect: {
					type: Boolean,
					default: false,
				},
				timeSpent: {
					type: Number,
					default: 0, // in seconds
				},
				answeredAt: {
					type: Date,
					default: null,
				},
				notes: {
					type: String,
					default: "",
				},
			},
		],
		results: {
			score: {
				type: Number,
				default: 0,
			},
			totalQuestions: {
				type: Number,
				required: true,
			},
			correctAnswers: {
				type: Number,
				default: 0,
			},
			incorrectAnswers: {
				type: Number,
				default: 0,
			},
			unansweredQuestions: {
				type: Number,
				default: 0,
			},
			accuracy: {
				type: Number,
				default: 0,
			},
			timeTaken: {
				type: Number,
				default: 0, // in seconds
			},
			subjectWiseScores: [
				{
					subject: {
						type: mongoose.Schema.Types.ObjectId,
						ref: "Subject",
					},
					correctAnswers: {
						type: Number,
						default: 0,
					},
					totalQuestions: {
						type: Number,
						default: 0,
					},
					accuracy: {
						type: Number,
						default: 0,
					},
				},
			],
		},
		settings: {
			allowReview: {
				type: Boolean,
				default: true,
			},
			showExplanations: {
				type: Boolean,
				default: true,
			},
			randomizeQuestions: {
				type: Boolean,
				default: false,
			},
			randomizeOptions: {
				type: Boolean,
				default: false,
			},
		},
		metadata: {
			ipAddress: {
				type: String,
				default: null,
			},
			userAgent: {
				type: String,
				default: null,
			},
			deviceType: {
				type: String,
				enum: ["desktop", "mobile", "tablet"],
				default: "desktop",
			},
		},
	},
	{
		timestamps: true,
	}
);

// Indexes for performance - Note: Some indexes are already defined in config/indexes.js
testSchema.index({ user: 1, status: 1 });
testSchema.index({ user: 1, createdAt: -1 });
testSchema.index({ status: 1 });
testSchema.index({ startedAt: 1 });

// Virtual for test duration
testSchema.virtual("duration").get(function () {
	if (this.completedAt) {
		return Math.floor((this.completedAt - this.startedAt) / 1000); // in seconds
	}
	return Math.floor((new Date() - this.startedAt) / 1000);
});

// Virtual for progress percentage
testSchema.virtual("progress").get(function () {
	return Math.round((this.currentQuestionIndex / this.questions.length) * 100);
});

// Method to check if test is expired
testSchema.methods.isExpired = function () {
	const now = new Date();
	const testDuration = this.timeLimit * 60; // convert to seconds
	const elapsed = Math.floor((now - this.startedAt) / 1000);

	return elapsed >= testDuration;
};

// Method to update time remaining
testSchema.methods.updateTimeRemaining = function () {
	const now = new Date();
	const elapsed = Math.floor((now - this.startedAt) / 1000);
	const totalTime = this.timeLimit * 60; // convert to seconds

	this.timeRemaining = Math.max(0, totalTime - elapsed);

	if (this.timeRemaining <= 0) {
		this.status = "expired";
	}

	return this.save();
};

// Method to submit answer
testSchema.methods.submitAnswer = async function (
	questionId,
	selectedOptionId,
	timeSpent = 0,
	notes = ""
) {
	const question = this.questions.find(
		(q) => q.toString() === questionId.toString()
	);
	if (!question) {
		const error = new Error("Question not found in test");
		error.statusCode = 400;
		throw error;
	}

	// Validate that the selected option exists in the question
	const Question = require("../question/Question");
	const questionDoc = await Question.findById(questionId);

	if (!questionDoc) {
		const error = new Error("Question not found in database");
		error.statusCode = 400;
		throw error;
	}

	const optionExists = questionDoc.options.some(
		(opt) => opt._id.toString() === selectedOptionId.toString()
	);

	if (!optionExists) {
		const error = new Error("Invalid option selected for this question");
		error.statusCode = 400;
		throw error;
	}

	// Remove existing answer if any
	this.answers = this.answers.filter(
		(answer) => answer.question.toString() !== questionId.toString()
	);

	// Add new answer
	this.answers.push({
		question: questionId,
		selectedOptionId: selectedOptionId,
		timeSpent,
		answeredAt: new Date(),
		notes,
	});

	return this.save();
};

// Method to complete test
// Fixed: Ensure atomic completion - either everything succeeds or everything fails
testSchema.methods.completeTest = async function () {
	if (this.status !== "in_progress") {
		const error = new Error("Test is not in progress");
		error.statusCode = 400;
		throw error;
	}

	// Start a session for transaction to ensure atomic completion
	const session = await this.db.startSession();
	let completedTest = null;

	try {
		await session.withTransaction(async () => {
			// Step 1: Mark test as completed atomically
			const result = await this.constructor.findOneAndUpdate(
				{ _id: this._id, status: "in_progress" },
				{
					$set: {
						status: "completed",
						completedAt: new Date(),
						timeRemaining: 0,
					},
				},
				{ new: true, session }
			);

			if (!result) {
				const error = new Error(
					"Test completion failed - test may have been modified"
				);
				error.statusCode = 409;
				throw error;
			}

			// Step 2: Calculate results within same transaction
			completedTest = await result.calculateResults(session);
		});
	} finally {
		await session.endSession();
	}

	return completedTest;
};

// Method to calculate test results
// Fixed: Accept session parameter for atomic operations within transaction
testSchema.methods.calculateResults = async function (existingSession = null) {
	const Question = require("../question/Question");
	const User = require("../user/User");

	// Get all questions with their correct answers (options are embedded, no need to populate)
	const questions = await Question.find({
		_id: { $in: this.questions },
	});

	let correctAnswers = 0;
	let incorrectAnswers = 0;
	let unansweredQuestions = 0;
	const subjectWiseScores = {};

	// Process each question
	for (const question of questions) {
		const answer = this.answers.find(
			(a) => a.question.toString() === question._id.toString()
		);

		if (!answer || !answer.selectedOptionId) {
			unansweredQuestions++;
			continue;
		}

		// Find the selected option
		const selectedOption = question.options.find(
			(opt) => opt._id.toString() === answer.selectedOptionId.toString()
		);

		if (selectedOption && selectedOption.isCorrect) {
			correctAnswers++;
			answer.isCorrect = true;
		} else {
			incorrectAnswers++;
			answer.isCorrect = false;
		}

		// Update subject-wise scores
		const subjectId = question.subject.toString();
		if (!subjectWiseScores[subjectId]) {
			subjectWiseScores[subjectId] = {
				subject: question.subject,
				correctAnswers: 0,
				totalQuestions: 0,
			};
		}

		subjectWiseScores[subjectId].totalQuestions++;
		if (answer.isCorrect) {
			subjectWiseScores[subjectId].correctAnswers++;
		}
	}

	// Calculate final results
	const totalQuestions = this.questions.length;
	const score = Math.round((correctAnswers / totalQuestions) * 100);
	const accuracy = Math.round((correctAnswers / totalQuestions) * 100);
	const timeTaken = this.completedAt
		? Math.floor((this.completedAt - this.startedAt) / 1000)
		: 0;

	// Update results
	this.results = {
		score,
		totalQuestions,
		correctAnswers,
		incorrectAnswers,
		unansweredQuestions,
		accuracy,
		timeTaken,
		subjectWiseScores: Object.values(subjectWiseScores).map((subjectScore) => ({
			...subjectScore,
			accuracy: Math.round(
				(subjectScore.correctAnswers / subjectScore.totalQuestions) * 100
			),
		})),
	};

	// Use atomic operations to update user stats
	// Fixed: Use existing session if provided (for atomic test completion), or create new one
	const session = existingSession || (await this.db.startSession());
	const shouldCloseSession = !existingSession; // Only close if we created it
	let sessionEnded = false;

	try {
		const performUpdates = async () => {
			// Update user stats atomically
			const user = await User.findById(this.user).session(session);
			if (user) {
				// Calculate new average score atomically
				const newTotalTests = user.stats.totalTests + 1;
				const newAverageScore = Math.round(
					(user.stats.averageScore * user.stats.totalTests + score) /
						newTotalTests
				);

				await User.findByIdAndUpdate(
					this.user,
					{
						$inc: {
							"stats.totalTests": 1,
							"stats.testsThisMonth": 1,
							"stats.totalTimeSpent": Math.floor(timeTaken / 60), // convert to minutes
						},
						$set: {
							"stats.lastTestDate": new Date(),
							"stats.averageScore": newAverageScore,
						},
					},
					{ session }
				);

				// Update subscription usage atomically
				const Subscription = require("../subscription/Subscription");
				await Subscription.findOneAndUpdate(
					{ user: this.user },
					{
						$inc: {
							"usage.testsThisMonth": 1,
							"usage.totalTests": 1,
						},
					},
					{ session }
				);
			}

			// Save test results
			await this.save({ session });
		};

		if (existingSession) {
			// If using existing session (from completeTest), don't wrap in withTransaction
			await performUpdates();
		} else {
			// If we created the session, wrap in transaction
			await session.withTransaction(performUpdates);
		}
	} catch (error) {
		console.error("Error in test completion transaction:", error);
		throw error; // Propagate error to caller
	} finally {
		// Ensure session is always ended, even if error occurred (only if we created it)
		if (shouldCloseSession && !sessionEnded) {
			try {
				await session.endSession();
				sessionEnded = true;
			} catch (endError) {
				console.error("Error ending MongoDB session:", endError);
			}
		}
	}

	return this;
};

// Method to abandon test
testSchema.methods.abandonTest = function () {
	if (this.status !== "in_progress") {
		throw new Error("Test is not in progress");
	}

	this.status = "abandoned";
	this.completedAt = new Date();

	return this.save();
};

// Method to navigate to question
testSchema.methods.navigateToQuestion = function (questionIndex) {
	if (this.status !== "in_progress") {
		throw new Error("Test is not in progress");
	}

	if (questionIndex < 0 || questionIndex >= this.questions.length) {
		throw new Error("Invalid question index");
	}

	this.currentQuestionIndex = questionIndex;
	return this.save();
};

module.exports = mongoose.model("Test", testSchema);
