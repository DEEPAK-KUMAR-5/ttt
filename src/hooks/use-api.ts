/**
 * React hooks for API integration
 * Provides easy-to-use hooks for all API operations with loading states and error handling
 */

import { useState, useEffect, useCallback } from "react";
import {
	AuthService,
	TestService,
	QuestionService,
	SubscriptionService,
	UserService,
	AdminService,
	HealthService,
	ApiError,
} from "@/lib/api-service";
import {
	User,
	Test,
	TestTemplate,
	Question,
	Subject,
	Topic,
	Subscription,
	AdminDashboard,
	Analytics,
	HealthCheck,
} from "@/lib/api-types";

// Generic hook for API operations
function useApiCall<T>(apiCall: () => Promise<T>, dependencies: unknown[] = []) {
	const [data, setData] = useState<T | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<ApiError | null>(null);

	const execute = useCallback(async () => {
		setLoading(true);
		setError(null);

		try {
			const result = await apiCall();
			setData(result);
			return result;
		} catch (err) {
			const apiError =
				err instanceof ApiError
					? err
					: new ApiError(500, "An unexpected error occurred");
			setError(apiError);
			throw apiError;
		} finally {
			setLoading(false);
		}
	}, dependencies);

	return { data, loading, error, execute };
}

// Authentication Hooks
export function useAuth() {
	const [user, setUser] = useState<User | null>(null);
	const [isAuthenticated, setIsAuthenticated] = useState(false);

	useEffect(() => {
		const checkAuth = () => {
			const isAuth = AuthService.isAuthenticated();
			setIsAuthenticated(isAuth);

			if (isAuth) {
				const storedUser = AuthService.getStoredUser();
				if (storedUser) {
					setUser(storedUser as User);
				}
			}
		};

		checkAuth();
	}, []);

	const login = useCallback(async (email: string, password: string) => {
		const response = await AuthService.login({ email, password });
		if (response.success && response.data) {
			setUser(response.data.user as User);
			setIsAuthenticated(true);
		}
		return response;
	}, []);

	const register = useCallback(
		async (email: string, password: string, fullName: string) => {
			const response = await AuthService.register({
				email,
				password,
				fullName,
			});
			if (response.success && response.data) {
				setUser(response.data.user as User);
				setIsAuthenticated(true);
			}
			return response;
		},
		[]
	);

	const logout = useCallback(async () => {
		await AuthService.logout();
		setUser(null);
		setIsAuthenticated(false);
	}, []);

	const refreshUser = useCallback(async () => {
		try {
			const response = await AuthService.getCurrentUser();
		if (response.success && response.data) {
			setUser(response.data.user as User);
		}
		} catch (error) {
			console.error("Failed to refresh user:", error);
		}
	}, []);

	return {
		user,
		isAuthenticated,
		login,
		register,
		logout,
		refreshUser,
	};
}

export function useLogin() {
	return useApiCall(() => AuthService.login({ email: "", password: "" }), []);
}

export function useRegister() {
	return useApiCall(
		() => AuthService.register({ email: "", password: "", fullName: "" }),
		[]
	);
}

export function useCurrentUser() {
	return useApiCall(() => AuthService.getCurrentUser());
}

export function useUpdateProfile() {
	return useApiCall(() => AuthService.updateProfile({}), []);
}

export function useChangePassword() {
	return useApiCall(
		() => AuthService.changePassword({ currentPassword: "", newPassword: "" }),
		[]
	);
}

// Test Hooks
export function useTestTemplates(params?: {
	type?: string;
	subjects?: string[];
	difficulty?: string;
	page?: number;
	limit?: number;
	search?: string;
}) {
	return useApiCall(() => TestService.getTestTemplates(params), [params]);
}

export function useTestTemplate(id: string) {
	return useApiCall(() => TestService.getTestTemplate(id), [id]);
}

export function useCreateTest() {
	return useApiCall(() => TestService.createTest({ templateId: "" }), []);
}

export function useTest(id: string) {
	return useApiCall(() => TestService.getTest(id), [id]);
}

export function useSubmitAnswer() {
	return useApiCall(
		() =>
			TestService.submitAnswer("", { questionId: "", selectedOptionId: "" }),
		[]
	);
}

export function useNavigateQuestion() {
	return useApiCall(() => TestService.navigateToQuestion("", 0), []);
}

export function useCompleteTest() {
	return useApiCall(() => TestService.completeTest(""), []);
}

export function useAbandonTest() {
	return useApiCall(() => TestService.abandonTest(""), []);
}

export function useTestResults(id: string) {
	return useApiCall(() => TestService.getTestResults(id), [id]);
}

export function useTestHistory(params?: {
	page?: number;
	limit?: number;
	status?: string;
	type?: string;
}) {
	return useApiCall(() => TestService.getTestHistory(params), [params]);
}

// Question Hooks
export function useSubjects() {
	return useApiCall(() => QuestionService.getSubjects());
}

export function useTopicsBySubject(subjectId: string) {
	return useApiCall(
		() => QuestionService.getTopicsBySubject(subjectId),
		[subjectId]
	);
}

export function useSearchQuestions(params?: {
	q?: string;
	subject?: string;
	topic?: string;
	difficulty?: string;
	page?: number;
	limit?: number;
}) {
	return useApiCall(() => QuestionService.searchQuestions(params), [params]);
}

export function useQuestion(id: string) {
	return useApiCall(() => QuestionService.getQuestion(id), [id]);
}

// Subscription Hooks
export function useSubscriptionPlans() {
	return useApiCall(() => SubscriptionService.getPlans());
}

export function useUserSubscription() {
	return useApiCall(() => SubscriptionService.getUserSubscription());
}

export function useSubscriptionStatus() {
	return useApiCall(() => SubscriptionService.getSubscriptionStatus());
}

// User Hooks
export function useUserProfile() {
	return useApiCall(() => UserService.getUserProfile());
}

export function useUpdateUserPreferences() {
	return useApiCall(() => UserService.updateUserPreferences({}), []);
}

// Admin Hooks
export function useAdminDashboard() {
	return useApiCall(() => AdminService.getDashboard());
}

export function useAdminUsers(params?: {
	page?: number;
	limit?: number;
	search?: string;
	role?: string;
	status?: string;
}) {
	return useApiCall(() => AdminService.getUsers(params), [params]);
}

export function useAdminUser(id: string) {
	return useApiCall(() => AdminService.getUser(id), [id]);
}

export function useUpdateUser() {
	return useApiCall(() => AdminService.updateUser("", {}), []);
}

export function useDeleteUser() {
	return useApiCall(() => AdminService.deleteUser(""), []);
}

export function useAdminQuestions(params?: {
	page?: number;
	limit?: number;
	search?: string;
	subject?: string;
	topic?: string;
	difficulty?: string;
	reviewStatus?: string;
}) {
	return useApiCall(() => AdminService.getQuestions(params), [params]);
}

export function useAdminTests(params?: {
	page?: number;
	limit?: number;
	search?: string;
	status?: string;
	user?: string;
}) {
	return useApiCall(() => AdminService.getTests(params), [params]);
}

export function useAdminAnalytics(params?: { period?: string }) {
	return useApiCall(() => AdminService.getAnalytics(params), [params]);
}

// Health Hooks
export function useHealthCheck() {
	return useApiCall(() => HealthService.checkHealth());
}

export function useDetailedHealthCheck() {
	return useApiCall(() => HealthService.getDetailedHealth());
}

// Custom hooks for specific use cases
export function useTestSession(testId: string) {
	const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<string, any>>({});
	const [timeRemaining, setTimeRemaining] = useState(0);
	const [isTestActive, setIsTestActive] = useState(false);

	const { data: test, loading, error, execute: refreshTest } = useTest(testId);

	useEffect(() => {
		if (test?.data?.test) {
			const testData = test.data.test as Test;
			setCurrentQuestionIndex(testData.currentQuestionIndex || 0);
			setTimeRemaining(testData.timeRemaining || 0);
			setIsTestActive(testData.status === "in_progress");
		}
	}, [test]);

	const submitAnswer = useCallback(
		async (
			questionId: string,
			selectedOptionId: string,
			timeSpent: number = 0,
			notes: string = ""
		) => {
			try {
				await TestService.submitAnswer(testId, {
					questionId,
					selectedOptionId,
					timeSpent,
					notes,
				});

				setAnswers((prev) => ({
					...prev,
					[questionId]: { selectedOptionId, timeSpent, notes },
				}));
			} catch (error) {
				throw error;
			}
		},
		[testId]
	);

	const navigateToQuestion = useCallback(
		async (questionIndex: number) => {
			try {
				await TestService.navigateToQuestion(testId, questionIndex);
				setCurrentQuestionIndex(questionIndex);
			} catch (error) {
				throw error;
			}
		},
		[testId]
	);

	const completeTest = useCallback(async () => {
		try {
			const response = await TestService.completeTest(testId);
			setIsTestActive(false);
			return response;
		} catch (error) {
			throw error;
		}
	}, [testId]);

	const abandonTest = useCallback(async () => {
		try {
			await TestService.abandonTest(testId);
			setIsTestActive(false);
		} catch (error) {
			throw error;
		}
	}, [testId]);

	return {
		test: test?.data?.test,
		loading,
		error,
		currentQuestionIndex,
		answers,
		timeRemaining,
		isTestActive,
		submitAnswer,
		navigateToQuestion,
		completeTest,
		abandonTest,
		refreshTest,
	};
}

export function usePagination<T>(
	apiCall: (params: Record<string, unknown>) => Promise<{ data: T[]; pagination: { current: number; pages: number; total: number; limit: number } }>,
	initialParams: Record<string, unknown> = {}
) {
	const [data, setData] = useState<T[]>([]);
	const [pagination, setPagination] = useState({
		current: 1,
		pages: 1,
		total: 0,
		limit: 20,
	});
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<ApiError | null>(null);

	const loadData = useCallback(
		async (params: Record<string, unknown> = {}) => {
			setLoading(true);
			setError(null);

			try {
				const response = await apiCall({ ...initialParams, ...params });
				if (response.data) {
					setData(response.data);
					setPagination(response.pagination);
				}
			} catch (err) {
				const apiError =
					err instanceof ApiError
						? err
						: new ApiError(500, "An unexpected error occurred");
				setError(apiError);
			} finally {
				setLoading(false);
			}
		},
		[apiCall, initialParams]
	);

	const goToPage = useCallback(
		(page: number) => {
			loadData({ page });
		},
		[loadData]
	);

	const changeLimit = useCallback(
		(limit: number) => {
			loadData({ limit, page: 1 });
		},
		[loadData]
	);

	useEffect(() => {
		loadData();
	}, [loadData]);

	return {
		data,
		pagination,
		loading,
		error,
		loadData,
		goToPage,
		changeLimit,
	};
}




