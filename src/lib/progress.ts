export interface ProgressStep {
	id: string;
	title: string;
	description: string;
	completed: boolean;
	completedAt?: string;
	order: number;
	category: string;
}

export interface SubjectProgress {
	subject: string;
	totalQuestions: number;
	answeredQuestions: number;
	correctAnswers: number;
	averageScore: number;
	lastTestDate?: string;
}

export interface Achievement {
	id: string;
	title: string;
	description: string;
	icon: string;
	unlockedAt?: string;
	progress: number;
	maxProgress: number;
}

export interface UserStats {
	totalTests: number;
	totalQuestions: number;
	correctAnswers: number;
	averageScore: number;
	studyStreak: number;
	lastStudyDate?: string;
	level: number;
	experience: number;
	nextLevelExperience: number;
}

export interface StudyStreak {
	id: string;
	userId: string;
	currentStreak: number;
	longestStreak: number;
	lastStudyDate: string;
	createdAt: string;
	updatedAt: string;
}

export interface PilotProgress {
	id: string;
	userId: string;
	subject: string;
	level: number;
	experience: number;
	totalQuestions: number;
	correctAnswers: number;
	averageScore: number;
	lastTestDate?: string;
	createdAt: string;
	updatedAt: string;
}

export class ProgressService {
	private static instance: ProgressService;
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

	public static getInstance(): ProgressService {
		if (!ProgressService.instance) {
			ProgressService.instance = new ProgressService();
		}
		return ProgressService.instance;
	}

	// Progress Steps
	async getProgressSteps(userId: string): Promise<ProgressStep[]> {
		try {
			// Mock data for demonstration - replace with actual API calls
			const mockSteps: ProgressStep[] = [
				{
					id: "1",
					title: "Complete First Test",
					description: "Take your first practice test",
					completed: true,
					completedAt: "2024-01-15T10:30:00Z",
					order: 1,
					category: "Getting Started",
				},
				{
					id: "2",
					title: "Score 80% or Higher",
					description: "Achieve a score of 80% or higher on any test",
					completed: true,
					completedAt: "2024-01-20T14:45:00Z",
					order: 2,
					category: "Getting Started",
				},
				{
					id: "3",
					title: "Complete 10 Tests",
					description: "Take 10 practice tests",
					completed: false,
					order: 3,
					category: "Practice",
				},
				{
					id: "4",
					title: "Master Private Pilot",
					description: "Score 90% or higher on Private Pilot tests",
					completed: false,
					order: 4,
					category: "Mastery",
				},
			];

			return mockSteps;
		} catch (error) {
			console.error("Error fetching progress steps:", error);
			throw error;
		}
	}

	async updateProgressStep(
		stepId: string,
		completed: boolean
	): Promise<ProgressStep> {
		try {
			// Mock implementation - replace with actual API call
			const step: ProgressStep = {
				id: stepId,
				title: "Sample Step",
				description: "Sample description",
				completed,
				completedAt: completed ? new Date().toISOString() : undefined,
				order: 1,
				category: "Sample",
			};

			return step;
		} catch (error) {
			console.error("Error updating progress step:", error);
			throw error;
		}
	}

	// Subject Progress
	async getSubjectProgress(userId: string): Promise<SubjectProgress[]> {
		try {
			// Mock data for demonstration - replace with actual API calls
			const mockSubjectProgress: SubjectProgress[] = [
				{
					subject: "Private Pilot",
					totalQuestions: 100,
					answeredQuestions: 75,
					correctAnswers: 60,
					averageScore: 80,
					lastTestDate: "2024-01-20T14:45:00Z",
				},
				{
					subject: "Commercial Pilot",
					totalQuestions: 120,
					answeredQuestions: 45,
					correctAnswers: 36,
					averageScore: 80,
					lastTestDate: "2024-01-18T09:30:00Z",
				},
				{
					subject: "Instrument Rating",
					totalQuestions: 80,
					answeredQuestions: 30,
					correctAnswers: 24,
					averageScore: 80,
					lastTestDate: "2024-01-15T16:20:00Z",
				},
			];

			return mockSubjectProgress;
		} catch (error) {
			console.error("Error fetching subject progress:", error);
			throw error;
		}
	}

	async updateSubjectProgress(
		userId: string,
		subject: string,
		correctAnswers: number,
		totalQuestions: number
	): Promise<SubjectProgress> {
		try {
			// Mock implementation - replace with actual API call
			const progress: SubjectProgress = {
				subject,
				totalQuestions,
				answeredQuestions: totalQuestions,
				correctAnswers,
				averageScore: Math.round((correctAnswers / totalQuestions) * 100),
				lastTestDate: new Date().toISOString(),
			};

			return progress;
		} catch (error) {
			console.error("Error updating subject progress:", error);
			throw error;
		}
	}

	// Achievements
	async getAchievements(userId: string): Promise<Achievement[]> {
		try {
			// Mock data for demonstration - replace with actual API calls
			const mockAchievements: Achievement[] = [
				{
					id: "1",
					title: "First Steps",
					description: "Complete your first test",
					icon: "🎯",
					unlockedAt: "2024-01-15T10:30:00Z",
					progress: 1,
					maxProgress: 1,
				},
				{
					id: "2",
					title: "High Flyer",
					description: "Score 90% or higher on a test",
					icon: "🏆",
					unlockedAt: "2024-01-20T14:45:00Z",
					progress: 1,
					maxProgress: 1,
				},
				{
					id: "3",
					title: "Dedicated Learner",
					description: "Complete 50 tests",
					icon: "⭐",
					progress: 12,
					maxProgress: 50,
				},
				{
					id: "4",
					title: "Subject Master",
					description: "Master all subjects",
					icon: "🎓",
					progress: 1,
					maxProgress: 3,
				},
			];

			return mockAchievements;
		} catch (error) {
			console.error("Error fetching achievements:", error);
			throw error;
		}
	}

	async unlockAchievement(
		userId: string,
		achievementId: string
	): Promise<Achievement> {
		try {
			// Mock implementation - replace with actual API call
			const achievement: Achievement = {
				id: achievementId,
				title: "Sample Achievement",
				description: "Sample description",
				icon: "🏆",
				unlockedAt: new Date().toISOString(),
				progress: 1,
				maxProgress: 1,
			};

			return achievement;
		} catch (error) {
			console.error("Error unlocking achievement:", error);
			throw error;
		}
	}

	// User Stats
	async getUserStats(userId: string): Promise<UserStats> {
		try {
			// Mock data for demonstration - replace with actual API calls
			const mockStats: UserStats = {
				totalTests: 25,
				totalQuestions: 500,
				correctAnswers: 400,
				averageScore: 80,
				studyStreak: 7,
				lastStudyDate: "2024-01-20T14:45:00Z",
				level: 3,
				experience: 750,
				nextLevelExperience: 1000,
			};

			return mockStats;
		} catch (error) {
			console.error("Error fetching user stats:", error);
			throw error;
		}
	}

	async updateUserStats(
		userId: string,
		correctAnswers: number,
		totalQuestions: number
	): Promise<UserStats> {
		try {
			// Mock implementation - replace with actual API call
			const stats: UserStats = {
				totalTests: 1,
				totalQuestions,
				correctAnswers,
				averageScore: Math.round((correctAnswers / totalQuestions) * 100),
				studyStreak: 1,
				lastStudyDate: new Date().toISOString(),
				level: 1,
				experience: 100,
				nextLevelExperience: 200,
			};

			return stats;
		} catch (error) {
			console.error("Error updating user stats:", error);
			throw error;
		}
	}

	// Study Streaks
	async getStudyStreak(userId: string): Promise<StudyStreak> {
		try {
			// Mock implementation - replace with actual API call
			const streak: StudyStreak = {
				id: "1",
				userId,
				currentStreak: 7,
				longestStreak: 15,
				lastStudyDate: "2024-01-20T14:45:00Z",
				createdAt: "2024-01-01T00:00:00Z",
				updatedAt: "2024-01-20T14:45:00Z",
			};

			return streak;
		} catch (error) {
			console.error("Error fetching study streak:", error);
			throw error;
		}
	}

	async updateStudyStreak(userId: string): Promise<StudyStreak> {
		try {
			// Mock implementation - replace with actual API call
			const streak: StudyStreak = {
				id: "1",
				userId,
				currentStreak: 8,
				longestStreak: 15,
				lastStudyDate: new Date().toISOString(),
				createdAt: "2024-01-01T00:00:00Z",
				updatedAt: new Date().toISOString(),
			};

			return streak;
		} catch (error) {
			console.error("Error updating study streak:", error);
			throw error;
		}
	}

	// Pilot Progress
	async getPilotProgress(userId: string): Promise<PilotProgress[]> {
		try {
			// Mock data for demonstration - replace with actual API calls
			const mockProgress: PilotProgress[] = [
				{
					id: "1",
					userId,
					subject: "Private Pilot",
					level: 3,
					experience: 750,
					totalQuestions: 100,
					correctAnswers: 80,
					averageScore: 80,
					lastTestDate: "2024-01-20T14:45:00Z",
					createdAt: "2024-01-01T00:00:00Z",
					updatedAt: "2024-01-20T14:45:00Z",
				},
				{
					id: "2",
					userId,
					subject: "Commercial Pilot",
					level: 2,
					experience: 400,
					totalQuestions: 120,
					correctAnswers: 60,
					averageScore: 50,
					lastTestDate: "2024-01-18T09:30:00Z",
					createdAt: "2024-01-01T00:00:00Z",
					updatedAt: "2024-01-18T09:30:00Z",
				},
			];

			return mockProgress;
		} catch (error) {
			console.error("Error fetching pilot progress:", error);
			throw error;
		}
	}

	async updatePilotProgress(
		userId: string,
		subject: string,
		correctAnswers: number,
		totalQuestions: number
	): Promise<PilotProgress> {
		try {
			// Mock implementation - replace with actual API call
			const progress: PilotProgress = {
				id: Date.now().toString(),
				userId,
				subject,
				level: 1,
				experience: 100,
				totalQuestions,
				correctAnswers,
				averageScore: Math.round((correctAnswers / totalQuestions) * 100),
				lastTestDate: new Date().toISOString(),
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
			};

			return progress;
		} catch (error) {
			console.error("Error updating pilot progress:", error);
			throw error;
		}
	}

	// Add missing methods
	async getUserDashboard(userId: string): Promise<unknown> {
		try {
			// Mock data for demonstration
			return {
				totalTests: 15,
				averageScore: 78.5,
				strengthAreas: ["Navigation", "Weather"],
				weakAreas: ["Regulations", "Aerodynamics"],
				recentActivity: [
					{ test: "Private Pilot Test 1", score: 85, date: "2024-01-15" },
					{ test: "Private Pilot Test 2", score: 72, date: "2024-01-14" },
				],
			};
		} catch (error) {
			console.error("Error getting user dashboard:", error);
			throw error;
		}
	}

	async getPerformanceTrends(
		userId: string,
		period: string = "30d"
	): Promise<unknown[]> {
		try {
			// Mock data for demonstration
			return [
				{ date: "2024-01-01", score: 70 },
				{ date: "2024-01-02", score: 75 },
				{ date: "2024-01-03", score: 80 },
			];
		} catch (error) {
			console.error("Error getting performance trends:", error);
			throw error;
		}
	}

	async getUserSubjectPerformance(userId: string): Promise<unknown[]> {
		try {
			// Mock data for demonstration
			return [
				{
					subject_id: "1",
					name: "Private Pilot",
					accuracy: 85,
					attempts: 10,
					correct: 8.5,
				},
				{
					subject_id: "2",
					name: "Commercial Pilot",
					accuracy: 72,
					attempts: 5,
					correct: 3.6,
				},
			];
		} catch (error) {
			console.error("Error getting user subject performance:", error);
			throw error;
		}
	}
}

// Export singleton instance
export const progressService = ProgressService.getInstance();

// Export missing types
export type ProgressData = {
	user_id: string;
	total_tests: number;
	completed_tests: number;
	average_score: number;
	subject_performance: {
		subject_id: string;
		subject_name: string;
		accuracy: number;
		total_attempts: number;
		correct_answers: number;
		last_practiced?: string;
	}[];
	recent_activity: { activity_type: string; score?: number; date: string }[];
	strength_areas: string[];
	weakest_areas: string[];
	created_at: string;
	updated_at: string;
};

export type DashboardData = {
	totalTests: number;
	averageScore: number;
	strengthAreas: string[];
	weakAreas: string[];
	recentActivity: { activity_type: string; score?: number; date: string }[];
};

export type PerformanceTrend = {
	date: string;
	score: number;
};

export type SubjectPerformance = {
	subject_id: string;
	name?: string;
	subject_name?: string; // Alternative naming
	accuracy: number;
	attempts?: number;
	total_attempts?: number; // Alternative naming
	correct?: number;
	correct_answers?: number; // Alternative naming
};

export type PilotProgressStep = {
	id: string;
	title: string;
	description: string;
	completed: boolean;
	completedAt: string | null;
	order: number;
	category: string;
};

export type UserPilotProgress = {
	id: string;
	userId: string;
	stepId: string;
	completed: boolean;
	completedAt: string | null;
	notes: string;
	createdAt: string;
	updatedAt: string;
};
