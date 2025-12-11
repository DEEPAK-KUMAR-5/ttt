import type {
	TestSession,
	TestConfiguration,
	SubmitAnswerData,
	TestResultsWithDetails,
	TestTemplate,
	TestProgress,
	QuestionWithOptions,
} from "./types";

// Mock data for demo purposes
const mockTestTemplates: TestTemplate[] = [
	{
		id: "template1",
		name: "Basic Flight Instruments",
		description: "Test your knowledge of basic flight instruments",
		question_count: 10,
		time_limit_minutes: 30,
		passing_score: 70,
		is_active: true,
		created_by: "admin",
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
	},
];

const mockQuestions: QuestionWithOptions[] = [
	{
		id: "q1",
		prompt: "What is the primary purpose of the altimeter?",
		explanation:
			"The altimeter measures altitude above sea level using barometric pressure.",
		difficulty: "easy",
		subject_id: "subj1",
		topic_id: "topic1",
		review_status: "approved",
		created_at: new Date().toISOString(),
		updated_at: new Date().toISOString(),
		options: [
			{
				id: "opt1",
				question_id: "q1",
				option_text: "Measure altitude above sea level",
				is_correct: true,
				explanation:
					"Correct! The altimeter measures altitude using barometric pressure.",
				option_order: 1,
				option_letter: "A",
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			},
			{
				id: "opt2",
				question_id: "q1",
				option_text: "Measure airspeed",
				is_correct: false,
				explanation:
					"Incorrect. The airspeed indicator measures airspeed, not the altimeter.",
				option_order: 2,
				option_letter: "B",
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			},
			{
				id: "opt3",
				question_id: "q1",
				option_text: "Measure vertical speed",
				is_correct: false,
				explanation:
					"Incorrect. The vertical speed indicator measures rate of climb/descent.",
				option_order: 3,
				option_letter: "C",
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			},
			{
				id: "opt4",
				question_id: "q1",
				option_text: "Measure heading",
				is_correct: false,
				explanation:
					"Incorrect. The heading indicator measures aircraft heading.",
				option_order: 4,
				option_letter: "D",
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			},
		],
	},
];

export class TestsService {
	// Start a new test
	async startTest(
		config: TestConfiguration,
		userId: string
	): Promise<TestSession> {
		try {
			// Mock test creation
			await new Promise((resolve) => setTimeout(resolve, 1000));

			const testInstance = {
				_id: `test-${Date.now()}`,
				id: `test-${Date.now()}`,
				user: userId,
				template: config.template_id || "",
				status: "in_progress" as const,
				startedAt: new Date().toISOString(),
				completedAt: null,
				timeLimit: config.time_limit_minutes * 60,
				timeRemaining: config.time_limit_minutes * 60,
				currentQuestionIndex: 0,
				questions: [],
				answers: [],
				settings: {
					allowReview: true,
					showExplanations: true,
					randomizeQuestions: false,
					randomizeOptions: false,
				},
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			};

			// Mock questions selection
			const questions = mockQuestions.slice(0, config.question_count);

			return {
				test: testInstance,
				questions: questions,
				answers: [],
				currentQuestionIndex: 0,
			};
		} catch (error) {
			console.error("Error starting test:", error);
			throw error;
		}
	}

	// Get existing test session
	async getTestSession(testInstanceId: string): Promise<TestSession | null> {
		try {
			// Mock test session retrieval
			await new Promise((resolve) => setTimeout(resolve, 500));

			const testInstance = {
				_id: testInstanceId,
				id: testInstanceId,
				user: "mock-user-id",
				template: "template1",
				status: "in_progress" as const,
				startedAt: new Date().toISOString(),
				completedAt: null,
				timeLimit: 1800,
				timeRemaining: 1800,
				currentQuestionIndex: 0,
				questions: [],
				answers: [],
				settings: {
					allowReview: true,
					showExplanations: true,
					randomizeQuestions: false,
					randomizeOptions: false,
				},
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			};

			return {
				test: testInstance,
				questions: mockQuestions,
				answers: [],
				currentQuestionIndex: 0,
			};
		} catch (error) {
			console.error("Error getting test session:", error);
			return null;
		}
	}

	// Submit an answer
	async submitAnswer(answerData: SubmitAnswerData) {
		try {
			// Mock answer submission
			await new Promise((resolve) => setTimeout(resolve, 300));

			const answer = {
				id: `answer-${Date.now()}`,
				test_instance_id: answerData.testId,
				question_id: answerData.questionId,
				selected_option_id: answerData.selectedOptionId,
				user_id: "mock-user-id",
				is_correct: Math.random() > 0.5, // Random for demo
				answered_at: new Date().toISOString(),
				auto_saved: false,
			};

			return answer;
		} catch (error) {
			console.error("Error submitting answer:", error);
			throw error;
		}
	}

	// Navigate to next/previous question
	async updateCurrentQuestion(
		testInstanceId: string,
		questionIndex: number
	): Promise<void> {
		try {
			// Mock navigation update
			console.log(
				"Mock: Update current question",
				testInstanceId,
				questionIndex
			);
		} catch (error) {
			console.error("Error updating current question:", error);
			throw error;
		}
	}

	// Complete the test
	async completeTest(testInstanceId: string): Promise<void> {
		try {
			// Mock test completion
			console.log("Mock: Complete test", testInstanceId);
		} catch (error) {
			console.error("Error completing test:", error);
			throw error;
		}
	}

	// Get test progress
	async getTestProgress(
		testInstanceId: string,
		userId: string
	): Promise<TestProgress | null> {
		try {
			// Mock test progress
			const progress: TestProgress = {
				test_instance_id: testInstanceId,
				progress_percentage: 20,
				questions_answered: 2,
				total_questions: 10,
				time_elapsed: 300,
				time_remaining: 1500,
				status: "in_progress",
			};
			return progress;
		} catch (error) {
			console.error("Error getting test progress:", error);
			return null;
		}
	}

	// Get test performance summary
	async getTestPerformanceSummary(testInstanceId: string): Promise<unknown> {
		try {
			// Mock performance summary
			return {
				// test_instance_id: testInstanceId, // Removed as it's not in the interface
				// accuracy: 80, // Removed as it's optional in the interface
				questions_answered: 2,
				total_questions: 10,
			};
		} catch (error) {
			console.error("Error getting performance summary:", error);
			throw error;
		}
	}

	// Get test results
	async getTestResults(
		testInstanceId: string
	): Promise<TestResultsWithDetails> {
		try {
			// Mock test results
			const results: TestResultsWithDetails = {
				test: {} as {
					id: string;
					name: string;
					description: string;
					questions: unknown[];
					duration: number;
					difficulty: string;
					subjects: string[];
				},
				// test_instance_id: testInstanceId, // Removed as it's not in the interface
				// user_id: "mock-user-id", // Removed as it's not in the interface
				score: 85,
				totalQuestions: 10,
				correctAnswers: 8,
				incorrectAnswers: 2,
				unansweredQuestions: 0,
				accuracy: 80,
				timeTaken: 1200,
				// completedAt: new Date().toISOString(), // Remove as it's not in the interface
				// test_instance: { // Remove as it's not in the interface
				// 	id: testInstanceId,
				// 	user_id: "mock-user-id",
				// 	template_id: "template1",
				// 	status: "completed",
				// 	started_at: new Date().toISOString(),
				// 	completed_at: new Date().toISOString(),
				// 	score: 85,
				// 	time_remaining: 0,
				// 	current_question_index: 10,
				// 	question_count: 10,
				// 	created_at: new Date().toISOString(),
				// 	updated_at: new Date().toISOString(),
				// },
				questions: mockQuestions,
				answers: [],
				subjectWiseScores: [],
			};
			return results;
		} catch (error) {
			console.error("Error getting test results:", error);
			throw error;
		}
	}

	// Get user's test history
	async getUserTestHistory(userId: string, limit = 10) {
		try {
			// Mock test history - empty for demo
			return [];
		} catch (error) {
			console.error("Error getting test history:", error);
			throw error;
		}
	}

	// Abandon test
	async abandonTest(testInstanceId: string): Promise<void> {
		try {
			// Mock test abandonment
			console.log("Mock: Abandon test", testInstanceId);
		} catch (error) {
			console.error("Error abandoning test:", error);
			throw error;
		}
	}

	// Get test templates
	async getTestTemplates(): Promise<TestTemplate[]> {
		try {
			// Mock test templates
			return mockTestTemplates;
		} catch (error) {
			console.error("Error getting test templates:", error);
			throw error;
		}
	}

	// Delete test template
	async deleteTestTemplate(templateId: string): Promise<void> {
		try {
			// Mock template deletion
			console.log("Mock: Delete test template", templateId);
		} catch (error) {
			console.error("Error deleting test template:", error);
			throw error;
		}
	}

	// Create test from template
	async createTestFromTemplate(
		templateId: string,
		userId: string
	): Promise<TestSession> {
		try {
			// Mock test creation from template
			const config: TestConfiguration = {
				time_limit_minutes: 30,
				question_count: 10,
				template_id: templateId,
			};
			return this.startTest(config, userId);
		} catch (error) {
			console.error("Error creating test from template:", error);
			throw error;
		}
	}

	// Bookmark a question during test
	async bookmarkQuestion(
		userId: string,
		testInstanceId: string,
		questionId: string
	): Promise<void> {
		try {
			// Mock bookmark
			console.log(
				"Mock: Bookmark question",
				userId,
				testInstanceId,
				questionId
			);
		} catch (error) {
			console.error("Error bookmarking question:", error);
			throw error;
		}
	}

	// Remove bookmark
	async removeBookmark(
		userId: string,
		testInstanceId: string,
		questionId: string
	): Promise<void> {
		try {
			// Mock remove bookmark
			console.log("Mock: Remove bookmark", userId, testInstanceId, questionId);
		} catch (error) {
			console.error("Error removing bookmark:", error);
			throw error;
		}
	}

	// Get user's bookmarked questions from all tests
	async getUserBookmarks(userId: string): Promise<Record<string, unknown>[]> {
		try {
			// Mock bookmarks - empty for demo
			return [];
		} catch (error) {
			console.error("Error getting bookmarks:", error);
			throw error;
		}
	}

	// Pause test
	async pauseTest(testInstanceId: string, userId: string): Promise<void> {
		try {
			// Mock pause test
			console.log("Mock: Pause test", testInstanceId, userId);
		} catch (error) {
			console.error("Error pausing test:", error);
			throw error;
		}
	}

	// Resume test
	async resumeTest(testInstanceId: string, userId: string): Promise<void> {
		try {
			// Mock resume test
			console.log("Mock: Resume test", testInstanceId, userId);
		} catch (error) {
			console.error("Error resuming test:", error);
			throw error;
		}
	}

	// Log security event
	async logSecurityEvent(
		testInstanceId: string,
		eventType: string,
		description: string,
		metadata?: Record<string, unknown>
	): Promise<void> {
		try {
			// Mock security event logging
			console.log(
				"Mock: Log security event",
				testInstanceId,
				eventType,
				description,
				metadata
			);
		} catch (error) {
			console.error("Error logging security event:", error);
		}
	}
}

// Export singleton instance
export const testsService = new TestsService();

// Export types
export type { TestTemplate } from "./api-types";
export type { TestProgress } from "./api-types";
