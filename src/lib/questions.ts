export interface Question {
	id: string;
	question: string;
	options: QuestionOption[];
	correctAnswer: string;
	explanation: string;
	subject: string;
	topic: string;
	difficulty: "easy" | "medium" | "hard";
	questionType: "multiple_choice" | "true_false" | "fill_blank";
	points: number;
	timeLimit?: number;
	imageUrl?: string;
	videoUrl?: string;
	references: string[];
	tags: string[];
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
	lastModifiedBy: string;
	version: number;
	metadata: Record<string, unknown>;
}

export interface QuestionOption {
	id: string;
	letter: string;
	text: string;
	isCorrect: boolean;
	explanation?: string;
}

export interface QuestionFilter {
	subject?: string;
	topic?: string;
	difficulty?: string;
	questionType?: string;
	tags?: string[];
	isActive?: boolean;
	search?: string;
	createdBy?: string;
	dateFrom?: string;
	dateTo?: string;
}

export interface QuestionSearchResult {
	questions: Question[];
	total: number;
	page: number;
	limit: number;
	subjects: string[];
	topics: string[];
	tags: string[];
}

export interface QuestionStats {
	totalQuestions: number;
	bySubject: Record<string, number>;
	byDifficulty: Record<string, number>;
	byType: Record<string, number>;
	recentlyAdded: number;
	mostUsed: Question[];
}

export class QuestionService {
	private static instance: QuestionService;
	private apiService: {
		get: (url: string, params?: unknown) => Promise<unknown>;
		post: (url: string, data?: unknown) => Promise<unknown>;
		put: (url: string, data?: unknown) => Promise<unknown>;
		delete: (url: string) => Promise<unknown>;
	};

	private constructor() {
		// Initialize API service
		this.apiService = null; // Will be set when needed
	}

	public static getInstance(): QuestionService {
		if (!QuestionService.instance) {
			QuestionService.instance = new QuestionService();
		}
		return QuestionService.instance;
	}

	// Question CRUD Operations
	async getQuestions(
		filters: QuestionFilter = {},
		page: number = 1,
		limit: number = 20
	): Promise<QuestionSearchResult> {
		try {
			// Mock data for demonstration - replace with actual API calls
			const mockQuestions: Question[] = [
				{
					id: "1",
					question:
						"What is the minimum altitude for VFR flight in Class E airspace below 10,000 feet MSL?",
					options: [
						{
							id: "1a",
							letter: "A",
							text: "500 feet AGL",
							isCorrect: false,
						},
						{
							id: "1b",
							letter: "B",
							text: "1,000 feet AGL",
							isCorrect: false,
						},
						{
							id: "1c",
							letter: "C",
							text: "500 feet below clouds",
							isCorrect: true,
						},
						{
							id: "1d",
							letter: "D",
							text: "1,000 feet below clouds",
							isCorrect: false,
						},
					],
					correctAnswer: "C",
					explanation:
						"In Class E airspace below 10,000 feet MSL, VFR aircraft must maintain 500 feet below clouds.",
					subject: "Private Pilot",
					topic: "Airspace",
					difficulty: "medium",
					questionType: "multiple_choice",
					points: 1,
					timeLimit: 60,
					references: ["FAR 91.155"],
					tags: ["airspace", "vfr", "altitude"],
					isActive: true,
					createdAt: "2024-01-01T00:00:00Z",
					updatedAt: "2024-01-01T00:00:00Z",
					createdBy: "admin",
					lastModifiedBy: "admin",
					version: 1,
					metadata: {},
				},
				{
					id: "2",
					question:
						"True or False: A pilot must have a current medical certificate to act as pilot in command.",
					options: [
						{
							id: "2a",
							letter: "A",
							text: "True",
							isCorrect: true,
						},
						{
							id: "2b",
							letter: "B",
							text: "False",
							isCorrect: false,
						},
					],
					correctAnswer: "A",
					explanation:
						"A pilot must have a current medical certificate to act as pilot in command, except for certain operations like gliders and balloons.",
					subject: "Private Pilot",
					topic: "Medical Requirements",
					difficulty: "easy",
					questionType: "true_false",
					points: 1,
					timeLimit: 30,
					references: ["FAR 61.3"],
					tags: ["medical", "requirements", "pilot"],
					isActive: true,
					createdAt: "2024-01-01T00:00:00Z",
					updatedAt: "2024-01-01T00:00:00Z",
					createdBy: "admin",
					lastModifiedBy: "admin",
					version: 1,
					metadata: {},
				},
			];

			const mockSubjects = [
				"Private Pilot",
				"Commercial Pilot",
				"Instrument Rating",
			];
			const mockTopics = [
				"Airspace",
				"Medical Requirements",
				"Weather",
				"Navigation",
			];
			const mockTags = [
				"airspace",
				"vfr",
				"altitude",
				"medical",
				"requirements",
				"pilot",
			];

			return {
				questions: mockQuestions,
				total: mockQuestions.length,
				page,
				limit,
				subjects: mockSubjects,
				topics: mockTopics,
				tags: mockTags,
			};
		} catch (error) {
			console.error("Error fetching questions:", error);
			throw error;
		}
	}

	async getQuestionById(id: string): Promise<Question | null> {
		try {
			// Mock implementation - replace with actual API call
			const mockQuestion: Question = {
				id,
				question: "Sample question text",
				options: [
					{
						id: "1a",
						letter: "A",
						text: "Option A",
						isCorrect: false,
					},
					{
						id: "1b",
						letter: "B",
						text: "Option B",
						isCorrect: true,
					},
				],
				correctAnswer: "B",
				explanation: "Sample explanation",
				subject: "Sample Subject",
				topic: "Sample Topic",
				difficulty: "medium",
				questionType: "multiple_choice",
				points: 1,
				references: [],
				tags: ["sample"],
				isActive: true,
				createdAt: "2024-01-01T00:00:00Z",
				updatedAt: "2024-01-01T00:00:00Z",
				createdBy: "admin",
				lastModifiedBy: "admin",
				version: 1,
				metadata: {},
			};

			return mockQuestion;
		} catch (error) {
			console.error("Error fetching question by ID:", error);
			throw error;
		}
	}

	async createQuestion(
		question: Omit<Question, "id" | "createdAt" | "updatedAt" | "version">
	): Promise<Question> {
		try {
			// Mock implementation - replace with actual API call
			const newQuestion: Question = {
				...question,
				id: Date.now().toString(),
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
				version: 1,
			};

			return newQuestion;
		} catch (error) {
			console.error("Error creating question:", error);
			throw error;
		}
	}

	async updateQuestion(
		id: string,
		updates: Partial<Question>
	): Promise<Question> {
		try {
			// Mock implementation - replace with actual API call
			const existingQuestion = await this.getQuestionById(id);
			if (!existingQuestion) {
				throw new Error("Question not found");
			}

			const updatedQuestion: Question = {
				...existingQuestion,
				...updates,
				updatedAt: new Date().toISOString(),
				version: existingQuestion.version + 1,
			};

			return updatedQuestion;
		} catch (error) {
			console.error("Error updating question:", error);
			throw error;
		}
	}

	async deleteQuestion(id: string): Promise<boolean> {
		try {
			// Mock implementation - replace with actual API call
			console.log(`Deleting question with ID: ${id}`);
			return true;
		} catch (error) {
			console.error("Error deleting question:", error);
			throw error;
		}
	}

	// Question Statistics
	async getQuestionStats(): Promise<QuestionStats> {
		try {
			// Mock implementation - replace with actual API call
			const mockStats: QuestionStats = {
				totalQuestions: 1000,
				bySubject: {
					"Private Pilot": 400,
					"Commercial Pilot": 300,
					"Instrument Rating": 300,
				},
				byDifficulty: {
					easy: 300,
					medium: 500,
					hard: 200,
				},
				byType: {
					multiple_choice: 800,
					true_false: 150,
					fill_blank: 50,
				},
				recentlyAdded: 25,
				mostUsed: [],
			};

			return mockStats;
		} catch (error) {
			console.error("Error fetching question stats:", error);
			throw error;
		}
	}

	// Question Validation
	async validateQuestion(
		question: Partial<Question>
	): Promise<{ isValid: boolean; errors: string[] }> {
		try {
			const errors: string[] = [];

			if (!question.question || question.question.trim().length === 0) {
				errors.push("Question text is required");
			}

			if (!question.options || question.options.length < 2) {
				errors.push("At least 2 options are required");
			}

			if (question.options) {
				const correctOptions = question.options.filter((opt) => opt.isCorrect);
				if (correctOptions.length === 0) {
					errors.push("At least one correct option is required");
				}
				if (
					correctOptions.length > 1 &&
					question.questionType === "true_false"
				) {
					errors.push("True/False questions can only have one correct answer");
				}
			}

			if (!question.subject || question.subject.trim().length === 0) {
				errors.push("Subject is required");
			}

			if (!question.topic || question.topic.trim().length === 0) {
				errors.push("Topic is required");
			}

			if (!question.difficulty) {
				errors.push("Difficulty level is required");
			}

			if (!question.questionType) {
				errors.push("Question type is required");
			}

			return {
				isValid: errors.length === 0,
				errors,
			};
		} catch (error) {
			console.error("Error validating question:", error);
			throw error;
		}
	}

	// Bulk Operations
	async importQuestions(
		questions: Partial<Question>[]
	): Promise<{ success: number; failed: number; errors: string[] }> {
		try {
			// Mock implementation - replace with actual API call
			let success = 0;
			let failed = 0;
			const errors: string[] = [];

			for (const question of questions) {
				const validation = await this.validateQuestion(question);
				if (validation.isValid) {
					success++;
				} else {
					failed++;
					errors.push(...validation.errors);
				}
			}

			return { success, failed, errors };
		} catch (error) {
			console.error("Error importing questions:", error);
			throw error;
		}
	}

	async exportQuestions(filters: QuestionFilter = {}): Promise<Question[]> {
		try {
			// Mock implementation - replace with actual API call
			const result = await this.getQuestions(filters, 1, 1000);
			return result.questions;
		} catch (error) {
			console.error("Error exporting questions:", error);
			throw error;
		}
	}

	// Add missing methods for compatibility
	async getSubjectsWithTopics(): Promise<unknown[]> {
		try {
			const subjects = await this.getSubjects();
			// Mock implementation - in real app, this would fetch subjects with populated topics
			return subjects.map(
				(subject: { id: string; name: string; description?: string }) => ({
					_id: subject._id,
					id: subject._id,
					name: subject.name,
					description: subject.description,
					icon: subject.icon,
					topics: [],
					question_count: subject.questionCount || 0,
				})
			);
		} catch (error) {
			console.error("Error getting subjects with topics:", error);
			throw error;
		}
	}

	async getTopics(): Promise<unknown[]> {
		try {
			// Mock implementation
			return [
				{
					_id: "topic1",
					id: "topic1",
					name: "Topic 1",
					subject_id: "subject1",
				},
				{
					_id: "topic2",
					id: "topic2",
					name: "Topic 2",
					subject_id: "subject1",
				},
			];
		} catch (error) {
			console.error("Error getting topics:", error);
			throw error;
		}
	}

	async getSubjects(): Promise<unknown[]> {
		try {
			// Mock implementation
			return [
				{
					_id: "subject1",
					id: "subject1",
					name: "Subject 1",
					description: "Description 1",
					icon: "icon1",
					questionCount: 10,
				},
			];
		} catch (error) {
			console.error("Error getting subjects:", error);
			throw error;
		}
	}

	async getDifficultyStats(): Promise<unknown> {
		try {
			// Mock implementation
			return {
				easy: 10,
				medium: 15,
				hard: 5,
			};
		} catch (error) {
			console.error("Error getting difficulty stats:", error);
			throw error;
		}
	}

	async getQuestionAnalytics(questionId: string): Promise<unknown> {
		try {
			// Mock implementation
			return {
				questionId,
				views: 100,
				attempts: 50,
				correctAnswers: 30,
				averageTime: 45,
			};
		} catch (error) {
			console.error("Error getting question analytics:", error);
			throw error;
		}
	}
}

// Export singleton instance
export const questionService = QuestionService.getInstance();
export const questionsService = questionService; // Alias for compatibility

// Export types
export type { QuestionWithOptions } from "./api-types";
export type { SubjectHierarchy } from "./api-types";
