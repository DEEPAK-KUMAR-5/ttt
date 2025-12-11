const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

let mongoServer;

// Setup test database
beforeAll(async () => {
	mongoServer = await MongoMemoryServer.create();
	const mongoUri = mongoServer.getUri();

	await mongoose.connect(mongoUri, {
		useNewUrlParser: true,
		useUnifiedTopology: true,
	});
});

// Cleanup after each test
afterEach(async () => {
	const collections = mongoose.connection.collections;

	for (const key in collections) {
		const collection = collections[key];
		await collection.deleteMany({});
	}
});

// Close database connection after all tests
afterAll(async () => {
	await mongoose.connection.dropDatabase();
	await mongoose.connection.close();
	await mongoServer.stop();
});

// Mock environment variables for testing
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-for-testing-purposes-only";
process.env.JWT_REFRESH_SECRET =
	"test-refresh-secret-key-for-testing-purposes-only";
process.env.JWT_EXPIRE = "1h";
process.env.JWT_REFRESH_EXPIRE = "7d";
process.env.MONGODB_URI = "mongodb://localhost:27017/altitude-prep-test";

// Mock logger for testing
jest.mock("../utils/logger", () => ({
	info: jest.fn(),
	warn: jest.fn(),
	error: jest.fn(),
	debug: jest.fn(),
}));

// Cache service removed - no mocking needed

// Test utilities
global.testUtils = {
	// Create test user
	createTestUser: async (overrides = {}) => {
		const User = require("../models/user/User");
		const userData = {
			name: "Test User",
			email: "test@example.com",
			password: "TestPassword123!",
			role: "student",
			...overrides,
		};

		const user = new User(userData);
		await user.save();
		return user;
	},

	// Create test question
	createTestQuestion: async (overrides = {}) => {
		const Question = require("../models/question/Question");
		const questionData = {
			prompt: "What is the capital of France?",
			options: [
				{ text: "London", isCorrect: false },
				{ text: "Paris", isCorrect: true },
				{ text: "Berlin", isCorrect: false },
				{ text: "Madrid", isCorrect: false },
			],
			correctAnswer: 1,
			explanation: "Paris is the capital and largest city of France.",
			difficulty: "easy",
			subject: new mongoose.Types.ObjectId(),
			topic: new mongoose.Types.ObjectId(),
			...overrides,
		};

		const question = new Question(questionData);
		await question.save();
		return question;
	},

	// Create test subject
	createTestSubject: async (overrides = {}) => {
		const Subject = require("../models/question/Subject");
		const subjectData = {
			name: "Test Subject",
			description: "A test subject for unit testing",
			icon: "test-icon",
			color: "#FF0000",
			...overrides,
		};

		const subject = new Subject(subjectData);
		await subject.save();
		return subject;
	},

	// Create test topic
	createTestTopic: async (subjectId, overrides = {}) => {
		const Topic = require("../models/question/Topic");
		const topicData = {
			name: "Test Topic",
			description: "A test topic for unit testing",
			subject: subjectId,
			...overrides,
		};

		const topic = new Topic(topicData);
		await topic.save();
		return topic;
	},

	// Create test subscription
	createTestSubscription: async (userId, overrides = {}) => {
		const Subscription = require("../models/subscription/Subscription");
		const subscriptionData = {
			user: userId,
			tier: "basic",
			status: "active",
			startDate: new Date(),
			endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
			...overrides,
		};

		const subscription = new Subscription(subscriptionData);
		await subscription.save();
		return subscription;
	},

	// Generate JWT token for testing
	generateTestToken: (userId, role = "student") => {
		const jwt = require("jsonwebtoken");
		return jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
			expiresIn: process.env.JWT_EXPIRE,
		});
	},

	// Mock request object
	mockRequest: (overrides = {}) => ({
		body: {},
		params: {},
		query: {},
		user: null,
		requestId: "test-request-id",
		...overrides,
	}),

	// Mock response object
	mockResponse: () => {
		const res = {};
		res.status = jest.fn().mockReturnValue(res);
		res.json = jest.fn().mockReturnValue(res);
		res.send = jest.fn().mockReturnValue(res);
		res.cookie = jest.fn().mockReturnValue(res);
		res.setHeader = jest.fn().mockReturnValue(res);
		return res;
	},

	// Mock next function
	mockNext: () => jest.fn(),

	// Wait for async operations
	wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
};
