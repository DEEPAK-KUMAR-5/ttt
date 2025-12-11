// Simple test script to verify backend setup
const mongoose = require("mongoose");
const User = require("./src/models/user/User");
const Test = require("./src/models/test/Test");
const Question = require("./src/models/question/Question");

async function testDatabaseConnection() {
	try {
		console.log("Testing database connection...");

		// Connect to MongoDB
		await mongoose.connect(
			process.env.MONGODB_URI || "mongodb://localhost:27017/altitude-prep"
		);
		console.log("✅ Database connected successfully");

		// Test User model
		console.log("Testing User model...");
		const userCount = await User.countDocuments();
		console.log(`✅ User model working - ${userCount} users found`);

		// Test Test model
		console.log("Testing Test model...");
		const testCount = await Test.countDocuments();
		console.log(`✅ Test model working - ${testCount} tests found`);

		// Test Question model
		console.log("Testing Question model...");
		const questionCount = await Question.countDocuments();
		console.log(`✅ Question model working - ${questionCount} questions found`);

		console.log("\n🎉 All tests passed! Backend is ready to use.");
	} catch (error) {
		console.error("❌ Test failed:", error.message);
		process.exit(1);
	} finally {
		await mongoose.disconnect();
		console.log("Database connection closed");
	}
}

// Run tests if this file is executed directly
if (require.main === module) {
	require("dotenv").config();
	testDatabaseConnection();
}

module.exports = testDatabaseConnection;







