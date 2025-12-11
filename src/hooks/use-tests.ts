import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/auth-context";
import { TestService, ApiError } from "@/lib/api-service";
import { Test, TestTemplate, Question, TestAnswer } from "@/lib/api-types";

// Test Session interface for local state management
interface TestSession {
	test: Test;
	questions: Question[];
	answers: TestAnswer[];
	currentQuestionIndex: number;
}

// Test Configuration interface
interface TestConfiguration {
	templateId: string;
	customSettings?: {
		timeLimit?: number;
		questionCount?: number;
	};
}

// Submit Answer Data interface
interface SubmitAnswerData {
	testId: string;
	questionId: string;
	selectedOptionId: string;
	timeSpent?: number;
	notes?: string;
}

// Test Results with Details interface
interface TestResultsWithDetails {
	test: Test;
	questions: Question[];
	answers: TestAnswer[];
	score: number;
	totalQuestions: number;
	correctAnswers: number;
	incorrectAnswers: number;
	accuracy: number;
	timeTaken: number;
	completedAt: string;
}

// Test Progress interface
interface TestProgress {
	testId: string;
	status: string;
	progressPercentage: number;
	questionsAnswered: number;
	totalQuestions: number;
	timeElapsed: number;
	timeRemaining: number;
}

export function useTest(testId: string | null) {
	const [testSession, setTestSession] = useState<TestSession | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchTestSession = useCallback(async () => {
		if (!testId) {
			setTestSession(null);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			const response = await TestService.getTest(testId);
			if (response.success && response.data) {
				const test = (response.data as { test: Test }).test;
				setTestSession({
					test: test,
					questions: (Array.isArray(test.questions) ? test.questions : []) as Question[],
					answers: test.answers || [],
					currentQuestionIndex: test.currentQuestionIndex || 0,
				});
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch test session";
			setError(errorMessage);
			setTestSession(null);
		} finally {
			setLoading(false);
		}
	}, [testId]);

	useEffect(() => {
		fetchTestSession();
	}, [fetchTestSession]);

	const submitAnswer = async (answerData: SubmitAnswerData) => {
		try {
			setError(null);

			const response = await TestService.submitAnswer(testId!, {
				questionId: answerData.questionId,
				selectedOptionId: answerData.selectedOptionId,
				timeSpent: answerData.timeSpent || 0,
				notes: answerData.notes || "",
			});

			if (response.success) {
				// Update local state
				setTestSession((prev) => {
					if (!prev) return null;

					const newAnswer: TestAnswer = {
						question: answerData.questionId,
						selectedOptionId: answerData.selectedOptionId,
						timeSpent: answerData.timeSpent || 0,
						answeredAt: new Date().toISOString(),
						notes: answerData.notes,
					};

					return {
						...prev,
						answers: [
							...prev.answers.filter(
								(a) => a.question !== answerData.questionId
							),
							newAnswer,
						],
					};
				});
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to submit answer";
			setError(errorMessage);
			throw err;
		}
	};

	const navigateToQuestion = async (questionIndex: number) => {
		if (!testSession) return;

		try {
			setError(null);

			await TestService.navigateToQuestion(testId!, questionIndex);

			setTestSession((prev) =>
				prev ? { ...prev, currentQuestionIndex: questionIndex } : null
			);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to navigate to question";
			setError(errorMessage);
			throw err;
		}
	};

	const completeTest = async () => {
		if (!testSession) return;

		try {
			setError(null);

			const response = await TestService.completeTest(testId!);

			if (response.success && response.data) {
				setTestSession((prev) =>
					prev ? { ...prev, test: response.data!.test as Test } : null
				);
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to complete test";
			setError(errorMessage);
			throw err;
		}
	};

	const abandonTest = async () => {
		if (!testSession) return;

		try {
			setError(null);

			await TestService.abandonTest(testId!);

			setTestSession((prev) =>
				prev
					? {
							...prev,
							test: { ...prev.test, status: "abandoned" as const },
					  }
					: null
			);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to abandon test";
			setError(errorMessage);
			throw err;
		}
	};

	const bookmarkQuestion = async (questionId: string) => {
		if (!testSession) return;

		try {
			setError(null);
			await TestService.bookmarkQuestion(testId!, questionId);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to bookmark question";
			setError(errorMessage);
			throw err;
		}
	};

	const updateCurrentQuestion = async (questionIndex: number) => {
		if (!testSession) return;

		try {
			setError(null);

			setTestSession((prev) =>
				prev ? { ...prev, currentQuestionIndex: questionIndex } : null
			);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to update current question";
			setError(errorMessage);
			throw err;
		}
	};

	return {
		testSession,
		loading,
		error,
		submitAnswer,
		navigateToQuestion,
		completeTest,
		abandonTest,
		bookmarkQuestion,
		updateCurrentQuestion,
		refetch: fetchTestSession,
	};
}

export function useTestCreation() {
	const { user } = useAuth();
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const createTest = async (
		config: TestConfiguration
	): Promise<TestSession> => {
		if (!user) {
			throw new Error("User must be logged in to create a test");
		}

		try {
			setLoading(true);
			setError(null);

			const response = await TestService.createTest({
				templateId: config.templateId,
			});

			if (response.success && response.data) {
				const test = (response.data as { test: Test }).test;
				return {
					test: test,
					questions: (Array.isArray(test.questions) ? test.questions : []) as Question[],
					answers: test.answers || [],
					currentQuestionIndex: test.currentQuestionIndex || 0,
				};
			} else {
				throw new Error(response.message || "Failed to create test");
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to create test";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	const createTestFromTemplate = async (
		templateId: string
	): Promise<TestSession> => {
		return createTest({ templateId });
	};

	return {
		createTest,
		createTestFromTemplate,
		loading,
		error,
	};
}

export function useTestResults(testId: string | null) {
	const [results, setResults] = useState<TestResultsWithDetails | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchResults = useCallback(async () => {
		if (!testId) {
			setResults(null);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			const response = await TestService.getTestResults(testId);

			if (response.success && response.data) {
				const test = (response.data as { test: Test }).test;
				setResults({
					test: test,
					questions: (Array.isArray(test.questions) ? test.questions : []) as Question[],
					answers: test.answers || [],
					score: test.results?.score || 0,
					totalQuestions: test.results?.totalQuestions || 0,
					correctAnswers: test.results?.correctAnswers || 0,
					incorrectAnswers: test.results?.incorrectAnswers || 0,
					accuracy: test.results?.accuracy || 0,
					timeTaken: test.results?.timeTaken || 0,
					completedAt: test.completedAt || "",
				});
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch test results";
			setError(errorMessage);
			setResults(null);
		} finally {
			setLoading(false);
		}
	}, [testId]);

	useEffect(() => {
		fetchResults();
	}, [fetchResults]);

	return {
		results,
		loading,
		error,
		refetch: fetchResults,
	};
}

export function useTestHistory() {
	const { user } = useAuth();
	const [history, setHistory] = useState<Test[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchHistory = useCallback(async () => {
		if (!user) {
			setHistory([]);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			const response = await TestService.getTestHistory();

			if (response.success && response.data) {
				setHistory((response.data.tests as Test[]) || []);
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch test history";
			setError(errorMessage);
			setHistory([]);
		} finally {
			setLoading(false);
		}
	}, [user]);

	useEffect(() => {
		fetchHistory();
	}, [fetchHistory]);

	return {
		history,
		loading,
		error,
		refetch: fetchHistory,
	};
}

export function useTestTemplates() {
	const [templates, setTemplates] = useState<TestTemplate[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchTemplates = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await TestService.getTestTemplates();

			if (response.success && response.data) {
				setTemplates((response.data.templates as TestTemplate[]) || []);
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to fetch test templates";
			setError(errorMessage);
			setTemplates([]);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchTemplates();
	}, [fetchTemplates]);

	return {
		templates,
		loading,
		error,
		refetch: fetchTemplates,
	};
}

export function useTestTimer(initialTime: number, onTimeUp?: () => void) {
	const [timeRemaining, setTimeRemaining] = useState(initialTime);
	const [isRunning, setIsRunning] = useState(false);

	// Update timeRemaining when initialTime changes
	useEffect(() => {
		setTimeRemaining(initialTime);
	}, [initialTime]);

	useEffect(() => {
		let interval: NodeJS.Timeout;

		if (isRunning && timeRemaining > 0) {
			interval = setInterval(() => {
				setTimeRemaining((prev) => {
					if (prev <= 1) {
						setIsRunning(false);
						onTimeUp?.();
						return 0;
					}
					return prev - 1;
				});
			}, 1000);
		}

		return () => {
			if (interval) {
				clearInterval(interval);
			}
		};
	}, [isRunning, timeRemaining, onTimeUp]);

	const start = () => setIsRunning(true);
	const pause = () => setIsRunning(false);
	const reset = (newTime?: number) => {
		setIsRunning(false);
		setTimeRemaining(newTime ?? initialTime);
	};

	const formatTime = (seconds: number) => {
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor((seconds % 3600) / 60);
		const secs = seconds % 60;

		if (hours > 0) {
			return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
				.toString()
				.padStart(2, "0")}`;
		}
		return `${minutes}:${secs.toString().padStart(2, "0")}`;
	};

	return {
		timeRemaining,
		isRunning,
		start,
		pause,
		reset,
		formatTime: () => formatTime(timeRemaining),
	};
}

export function useTestBookmarks() {
	const { user } = useAuth();
	const [bookmarks, setBookmarks] = useState<any[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchBookmarks = useCallback(async () => {
		if (!user) {
			setBookmarks([]);
			return;
		}

		try {
			setLoading(true);
			setError(null);
			// TODO: Implement bookmark API
			setBookmarks([]);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch bookmarks";
			setError(errorMessage);
			setBookmarks([]);
		} finally {
			setLoading(false);
		}
	}, [user]);

	useEffect(() => {
		fetchBookmarks();
	}, [fetchBookmarks]);

	const removeBookmark = async (testId: string, questionId: string) => {
		if (!user) return;

		try {
			setError(null);
			// TODO: Implement remove bookmark API
			console.log("Remove bookmark", testId, questionId);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to remove bookmark";
			setError(errorMessage);
			throw err;
		}
	};

	return {
		bookmarks,
		loading,
		error,
		removeBookmark,
		refetch: fetchBookmarks,
	};
}

export function useTestProgress(testId: string | null) {
	const { user } = useAuth();
	const [progress, setProgress] = useState<TestProgress | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchProgress = useCallback(async () => {
		if (!testId || !user) {
			setProgress(null);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			const response = await TestService.getTest(testId);

			if (response.success && response.data) {
				const test = (response.data as { test: Test }).test;
				const totalQuestions = Array.isArray(test.questions) ? test.questions.length : 0;
				const answeredQuestions = test.answers?.length || 0;

				setProgress({
					testId,
					status: test.status || "in_progress",
					progressPercentage:
						totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0,
					questionsAnswered: answeredQuestions,
					totalQuestions,
					timeElapsed: (test.timeLimit || 0) - (test.timeRemaining || 0),
					timeRemaining: test.timeRemaining || 0,
				});
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch progress";
			setError(errorMessage);
			setProgress(null);
		} finally {
			setLoading(false);
		}
	}, [testId, user]);

	useEffect(() => {
		fetchProgress();
	}, [fetchProgress]);

	return {
		progress,
		loading,
		error,
		refetch: fetchProgress,
	};
}

export function useTestSecurity(testId: string | null) {
	const [securityLogs, setSecurityLogs] = useState<any[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchSecurityLogs = useCallback(async () => {
		if (!testId) {
			setSecurityLogs([]);
			return;
		}

		try {
			setLoading(true);
			setError(null);
			// TODO: Implement security logs API
			setSecurityLogs([]);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch security logs";
			setError(errorMessage);
			setSecurityLogs([]);
		} finally {
			setLoading(false);
		}
	}, [testId]);

	useEffect(() => {
		fetchSecurityLogs();
	}, [fetchSecurityLogs]);

	return {
		securityLogs,
		loading,
		error,
		refetch: fetchSecurityLogs,
	};
}
