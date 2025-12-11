import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/auth-context";
import {
	UserService,
	TestService,
	BookmarkService,
	ApiError,
} from "../lib/api-service";
import { User, Test } from "../lib/api-types";

// Progress Types
interface UserProgress {
	userId: string;
	totalQuestionsAttempted: number;
	totalCorrectAnswers: number;
	overallAccuracy: number;
	testsCompleted: number;
	currentStreak: number;
	longestStreak: number;
}

interface DashboardData {
	user: User;
	stats: {
		totalTests: number;
		completedTests: number;
		averageAccuracy: number;
		bestScore: number;
	};
	recentTests: Test[];
	recommendations: string[];
}

interface SubjectPerformance {
	subjectId: string;
	subjectName: string;
	totalQuestions: number;
	correctAnswers: number;
	accuracy: number;
	lastAttempted: string;
}

interface PerformanceTrend {
	date: string;
	score: number;
	questionsAnswered: number;
	timeSpent: number;
}

// Hook for comprehensive user progress
export function useUserProgress(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [progressData, setProgressData] = useState<UserProgress | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) {
			setProgressData(null);
			setLoading(false);
			setError(null);
			setLastUpdated(null);
			return;
		}

		const fetchProgress = async () => {
			try {
				setLoading(true);
				setError(null);

				// TODO: Implement user progress API
				const mockProgress: UserProgress = {
					userId: user._id,
					totalQuestionsAttempted: 0,
					totalCorrectAnswers: 0,
					overallAccuracy: 0,
					testsCompleted: 0,
					currentStreak: 0,
					longestStreak: 0,
				};

				setProgressData(mockProgress);
				setLastUpdated(new Date());
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch progress data";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchProgress();

		// Set up polling for regular updates
		const interval = setInterval(fetchProgress, refreshInterval);

		return () => clearInterval(interval);
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			// TODO: Implement refresh API
			setProgressData((prev) => prev);
			setLastUpdated(new Date());
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh progress data";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		progressData,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

// Hook for user dashboard data
export function useUserDashboard(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [dashboardData, setDashboardData] = useState<DashboardData | null>(
		null
	);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		const fetchDashboard = async () => {
			try {
				setLoading(true);
				setError(null);

				// Fetch user profile and test history
				const [profileResponse, historyResponse] = await Promise.all([
					UserService.getUserProfile(),
					TestService.getTestHistory({ limit: 5 }),
				]);

				if (profileResponse.success && historyResponse.success) {
					const mockDashboard: DashboardData = {
						user: profileResponse.data!.user,
						stats: {
							totalTests: 0,
							completedTests: 0,
							averageAccuracy: 0,
							bestScore: 0,
						},
						recentTests: historyResponse.data?.tests || [],
						recommendations: [
							"Start with basic flight instruments",
							"Practice navigation procedures",
							"Review weather patterns",
						],
					};

					setDashboardData(mockDashboard);
					setLastUpdated(new Date());
				}
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch dashboard data";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchDashboard();

		// Set up polling for regular updates
		const interval = setInterval(fetchDashboard, refreshInterval);

		return () => clearInterval(interval);
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			// TODO: Implement refresh API
			setDashboardData((prev) => prev);
			setLastUpdated(new Date());
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh dashboard data";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		dashboardData,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

// Hook for user overall stats
export function useUserOverallStats(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [overallStats, setOverallStats] = useState<UserProgress | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		const fetchStats = async () => {
			try {
				setLoading(true);
				setError(null);

				// TODO: Implement overall stats API
				const mockStats: UserProgress = {
					userId: user._id,
					totalQuestionsAttempted: 0,
					totalCorrectAnswers: 0,
					overallAccuracy: 0,
					testsCompleted: 0,
					currentStreak: 0,
					longestStreak: 0,
				};

				setOverallStats(mockStats);
				setLastUpdated(new Date());
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch overall stats";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchStats();

		// Set up polling for regular updates
		const interval = setInterval(fetchStats, refreshInterval);

		return () => clearInterval(interval);
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			// TODO: Implement refresh API
			setOverallStats((prev) => prev);
			setLastUpdated(new Date());
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh overall stats";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		overallStats,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

// Hook for user subject performance
export function useUserSubjectPerformance(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [subjectPerformance, setSubjectPerformance] = useState<
		SubjectPerformance[]
	>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		const fetchPerformance = async () => {
			try {
				setLoading(true);
				setError(null);

				// TODO: Implement subject performance API
				setSubjectPerformance([]);
				setLastUpdated(new Date());
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch subject performance";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchPerformance();

		// Set up polling for regular updates
		const interval = setInterval(fetchPerformance, refreshInterval);

		return () => clearInterval(interval);
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			// TODO: Implement refresh API
			setSubjectPerformance([]);
			setLastUpdated(new Date());
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh subject performance";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		subjectPerformance,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

// Hook for performance trends
export function usePerformanceTrends(
	days: number = 30,
	refreshInterval: number = 30000
) {
	const { user } = useAuth();
	const [trends, setTrends] = useState<PerformanceTrend[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		const fetchTrends = async () => {
			try {
				setLoading(true);
				setError(null);

				// TODO: Implement performance trends API
				setTrends([]);
				setLastUpdated(new Date());
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch performance trends";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchTrends();

		// Set up polling for regular updates
		const interval = setInterval(fetchTrends, refreshInterval);

		return () => clearInterval(interval);
	}, [user, days, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			// TODO: Implement refresh API
			setTrends([]);
			setLastUpdated(new Date());
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh performance trends";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user, days]);

	return {
		trends,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

// Hook for pilot progress workflow
export function usePilotProgress(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [steps, setSteps] = useState<any[]>([]);
	const [userProgress, setUserProgress] = useState<any[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		const fetchProgress = async () => {
			try {
				setLoading(true);
				setError(null);

				// TODO: Implement pilot progress API
				setSteps([]);
				setUserProgress([]);
				setLastUpdated(new Date());
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch pilot progress";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchProgress();

		// Set up polling for regular updates
		const interval = setInterval(fetchProgress, refreshInterval);

		return () => clearInterval(interval);
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			// TODO: Implement refresh API
			setSteps([]);
			setUserProgress([]);
			setLastUpdated(new Date());
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh pilot progress";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user]);

	const updateStep = useCallback(
		async (stepId: string, isCompleted: boolean, notes?: string) => {
			if (!user) return;
			try {
				// TODO: Implement update step API
				console.log("Update pilot progress step", stepId, isCompleted, notes);
				refresh();
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to update pilot progress";
				setError(errorMessage);
			}
		},
		[user, refresh]
	);

	return {
		steps,
		userProgress,
		loading,
		error,
		lastUpdated,
		refresh,
		updateStep,
	};
}

// Hook for test history
export function useTestHistory(
	limit: number = 20,
	refreshInterval: number = 30000
) {
	const { user } = useAuth();
	const [testHistory, setTestHistory] = useState<Test[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		const fetchHistory = async () => {
			try {
				setLoading(true);
				setError(null);

				const response = await TestService.getTestHistory({ limit });
				if (response.success && response.data) {
					setTestHistory(response.data.tests);
					setLastUpdated(new Date());
				}
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch test history";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchHistory();

		// Set up polling for regular updates
		const interval = setInterval(fetchHistory, refreshInterval);

		return () => clearInterval(interval);
	}, [user, limit, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			const response = await TestService.getTestHistory({ limit });
			if (response.success && response.data) {
				setTestHistory(response.data.tests);
				setLastUpdated(new Date());
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh test history";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user, limit]);

	return {
		testHistory,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

// Hook for recommendations
export function useRecommendations(refreshInterval: number = 60000) {
	const { user } = useAuth();
	const [recommendations, setRecommendations] = useState<string[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		const fetchRecommendations = async () => {
			try {
				setLoading(true);
				setError(null);

				// TODO: Implement recommendations API
				const mockRecommendations = [
					"Start with basic flight instruments",
					"Practice navigation procedures",
					"Review weather patterns",
				];

				setRecommendations(mockRecommendations);
				setLastUpdated(new Date());
			} catch (err) {
				const errorMessage =
					err instanceof ApiError
						? err.message
						: "Failed to fetch recommendations";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchRecommendations();

		// Set up polling for regular updates
		const interval = setInterval(fetchRecommendations, refreshInterval);

		return () => clearInterval(interval);
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user) return;
		try {
			setLoading(true);
			// TODO: Implement refresh API
			setRecommendations((prev) => prev);
			setLastUpdated(new Date());
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to refresh recommendations";
			setError(errorMessage);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		recommendations,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

// Hook for tracking question answers
export function useQuestionTracking() {
	const { user } = useAuth();

	const trackAnswer = useCallback(
		async (questionId: string, isCorrect: boolean, timeSpent?: number) => {
			if (!user) return;
			try {
				// TODO: Implement question tracking API
				console.log("Track question answer", questionId, isCorrect, timeSpent);
			} catch (err) {
				console.error("Failed to track question answer:", err);
			}
		},
		[user]
	);

	return {
		trackAnswer,
	};
}

// Hook for question bookmarking
export function useQuestionBookmarking() {
	const { user } = useAuth();
	const [bookmarkedQuestions, setBookmarkedQuestions] = useState<string[]>(
		() => {
			// Initialize from localStorage
			if (typeof window !== "undefined") {
				try {
					return JSON.parse(
						localStorage.getItem("bookmarkedQuestions") || "[]"
					);
				} catch {
					return [];
				}
			}
			return [];
		}
	);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const bookmarkQuestion = useCallback(
		async (questionId: string) => {
			if (!user) {
				console.error("User not authenticated");
				return;
			}

			try {
				setLoading(true);
				setError(null);

				// Check if question is already bookmarked
				const isCurrentlyBookmarked = bookmarkedQuestions.includes(questionId);

				// Toggle bookmark using API
				const response = await BookmarkService.toggleBookmark(questionId);

				if (response.success && response.data) {
					const bookmark = response.data.bookmark;

					if (bookmark.isActive) {
						// Add to bookmarks
						setBookmarkedQuestions((prev) => [...prev, questionId]);
						console.log("Question bookmarked");
					} else {
						// Remove from bookmarks
						setBookmarkedQuestions((prev) =>
							prev.filter((id) => id !== questionId)
						);
						console.log("Question removed from bookmarks");
					}
				} else {
					throw new Error(response.message || "Failed to toggle bookmark");
				}
			} catch (err) {
				const errorMessage =
					err instanceof ApiError ? err.message : "Failed to bookmark question";
				setError(errorMessage);
				console.error("Bookmark error:", err);
			} finally {
				setLoading(false);
			}
		},
		[user, bookmarkedQuestions]
	);

	const isBookmarked = useCallback(
		(questionId: string) => {
			return bookmarkedQuestions.includes(questionId);
		},
		[bookmarkedQuestions]
	);

	// Load bookmarked questions on mount
	useEffect(() => {
		if (!user) return;

		// TODO: Implement load bookmarks API
		setBookmarkedQuestions([]);
	}, [user]);

	return {
		bookmarkQuestion,
		isBookmarked,
		loading,
		error,
	};
}
