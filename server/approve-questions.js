const mongoose = require("mongoose");
const Question = require("./src/models/question/Question");

async function approveQuestions() {
	try {
		await mongoose.connect("mongodb://localhost:27017/altitude_prep");
		console.log("Connected to MongoDB");

		const questionIds = [
			"68c19994a49431cc0a685ad7",
			"68c19994a49431cc0a685ad1",
			"68c19994a49431cc0a685acb",
		];

		const result = await Question.updateMany(
			{ _id: { $in: questionIds } },
			{
				reviewStatus: "approved",
				reviewedBy: "68c19991a49431cc0a685ab8",
				reviewedAt: new Date(),
			}
		);

		console.log(`Approved ${result.modifiedCount} questions`);
		process.exit(0);
	} catch (error) {
		console.error("Error:", error);
		process.exit(1);
	}
}

approveQuestions();
