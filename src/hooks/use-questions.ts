import { useState, useEffect, useCallback } from "react";
import { QuestionService, ApiError } from "@/lib/api-service";
import { Question, Subject, Topic } from "@/lib/api-types";

// Question Filters interface
interface QuestionFilters {
	difficulty?: "easy" | "medium" | "hard";
	subject?: string;
	topic?: string;
	reviewStatus?: "pending" | "approved" | "rejected" | "needs_revision";
	isActive?: boolean;
	page?: number;
	limit?: number;
	search?: string;
}

// Difficulty Stats interface
interface DifficultyStats {
	easy: { total: number; correct: number; accuracy: number };
	medium: { total: number; correct: number; accuracy: number };
	hard: { total: number; correct: number; accuracy: number };
}

export function useQuestions(
	filters: QuestionFilters = {},
	autoFetch: boolean = true
) {
	const [questions, setQuestions] = useState<Question[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [pagination, setPagination] = useState({
		total: 0,
		page: 1,
		totalPages: 0,
	});

	const fetchQuestions = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.searchQuestions({
				q: filters.search,
				subject: filters.subject,
				topic: filters.topic,
				difficulty: filters.difficulty,
				page: filters.page || 1,
				limit: filters.limit || 20,
			});

			if (response.success && response.data) {
				setQuestions((response.data.questions as Question[]) || []);
				setPagination({
					total: response.pagination?.total || 0,
					page: response.pagination?.current || 1,
					totalPages: response.pagination?.pages || 0,
				});
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch questions";
			setError(errorMessage);
			setQuestions([]);
		} finally {
			setLoading(false);
		}
	}, [JSON.stringify(filters)]);

	useEffect(() => {
		if (autoFetch) {
			fetchQuestions();
		}
	}, [fetchQuestions, autoFetch]);

	const createQuestion = async (questionData: {
		prompt: string;
		subject_id?: string;
		subject?: string;
		topic_id?: string;
		topic?: string;
		difficulty: "easy" | "medium" | "hard";
		explanation?: string;
		options: Array<{
			option_text: string;
			is_correct: boolean;
			option_order: number;
			option_letter: "A" | "B" | "C" | "D" | "E" | "F";
		}>;
	}) => {
		try {
			setError(null);
			// TODO: Implement create question API
			console.log("Create question", questionData);
			throw new Error("Create question API not implemented yet");
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to create question";
			setError(errorMessage);
			throw err;
		}
	};

	const updateQuestion = async (id: string, updates: Partial<Question>) => {
		try {
			setError(null);
			// TODO: Implement update question API
			console.log("Update question", id, updates);
			throw new Error("Update question API not implemented yet");
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to update question";
			setError(errorMessage);
			throw err;
		}
	};

	const deleteQuestion = async (id: string) => {
		try {
			setError(null);
			// TODO: Implement delete question API
			console.log("Delete question", id);
			throw new Error("Delete question API not implemented yet");
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to delete question";
			setError(errorMessage);
			throw err;
		}
	};

	return {
		questions,
		loading,
		error,
		pagination,
		fetchQuestions,
		createQuestion,
		updateQuestion,
		deleteQuestion,
	};
}

export function useQuestion(id: string | null) {
	const [question, setQuestion] = useState<Question | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchQuestion = useCallback(async () => {
		if (!id) {
			setQuestion(null);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.getQuestion(id);

			if (response.success && response.data) {
				setQuestion(response.data.question as Question);
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch question";
			setError(errorMessage);
			setQuestion(null);
		} finally {
			setLoading(false);
		}
	}, [id]);

	useEffect(() => {
		fetchQuestion();
	}, [fetchQuestion]);

	return {
		question,
		loading,
		error,
		refetch: fetchQuestion,
	};
}

export function useRandomQuestions() {
	const [questions, setQuestions] = useState<Question[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const getRandomQuestions = async (options: {
		count: number;
		subject?: string;
		topic?: string;
		difficulty?: "easy" | "medium" | "hard";
	}) => {
		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.searchQuestions({
				subject: options.subject,
				topic: options.topic,
				difficulty: options.difficulty,
				limit: options.count,
			});

			if (response.success && response.data) {
				// Shuffle the questions to get random selection
				const shuffled = response.data.questions.sort(
					() => 0.5 - Math.random()
				);
				const result = shuffled.slice(0, options.count);

				setQuestions(result);
				return result;
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to fetch random questions";
			setError(errorMessage);
			setQuestions([]);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	return {
		questions,
		loading,
		error,
		getRandomQuestions,
	};
}

export function useSubjects() {
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchSubjects = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.getSubjects();

			if (response.success && response.data) {
				setSubjects((response.data.subjects as Subject[]) || []);
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch subjects";
			setError(errorMessage);
			setSubjects([]);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchSubjects();
	}, [fetchSubjects]);

	return {
		subjects,
		loading,
		error,
		refetch: fetchSubjects,
	};
}

export function useSubjectsWithTopics() {
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchSubjects = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.getSubjects();

			if (response.success && response.data) {
				// Fetch topics for each subject
				const subjectsWithTopics = await Promise.all(
					((response.data.subjects as Subject[]) || []).map(async (subject: Subject) => {
						try {
							const topicsResponse = await QuestionService.getTopicsBySubject(
								subject.id
							);
							return {
								...subject,
								topics: topicsResponse.success
									? topicsResponse.data?.topics || []
									: [],
							};
						} catch {
							return { ...subject, topics: [] };
						}
					})
				);

				setSubjects(subjectsWithTopics);
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to fetch subjects with topics";
			setError(errorMessage);
			setSubjects([]);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchSubjects();
	}, [fetchSubjects]);

	return {
		subjects,
		loading,
		error,
		refetch: fetchSubjects,
	};
}

export function useTopics(subjectId: string | null) {
	const [topics, setTopics] = useState<Topic[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchTopics = useCallback(async () => {
		if (!subjectId) {
			setTopics([]);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.getTopicsBySubject(subjectId);

			if (response.success && response.data) {
				setTopics((response.data.topics as Topic[]) || []);
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to fetch topics";
			setError(errorMessage);
			setTopics([]);
		} finally {
			setLoading(false);
		}
	}, [subjectId]);

	useEffect(() => {
		fetchTopics();
	}, [fetchTopics]);

	return {
		topics,
		loading,
		error,
		refetch: fetchTopics,
	};
}

export function useQuestionsByDifficulty() {
	const [questions, setQuestions] = useState<Question[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const getQuestionsByDifficulty = async (
		difficulty: "easy" | "medium" | "hard",
		limit: number = 20
	) => {
		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.searchQuestions({
				difficulty,
				limit,
			});

			if (response.success && response.data) {
				setQuestions((response.data.questions as Question[]) || []);
				return response.data.questions;
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to fetch questions by difficulty";
			setError(errorMessage);
			setQuestions([]);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	return {
		questions,
		loading,
		error,
		getQuestionsByDifficulty,
	};
}

export function useDifficultyStats() {
	const [stats, setStats] = useState<DifficultyStats | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchStats = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			// TODO: Implement difficulty stats API
			const mockStats: DifficultyStats = {
				easy: { total: 0, correct: 0, accuracy: 0 },
				medium: { total: 0, correct: 0, accuracy: 0 },
				hard: { total: 0, correct: 0, accuracy: 0 },
			};

			setStats(mockStats);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to fetch difficulty stats";
			setError(errorMessage);
			setStats(null);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchStats();
	}, [fetchStats]);

	return {
		stats,
		loading,
		error,
		refetch: fetchStats,
	};
}

export function useQuestionSearch() {
	const [questions, setQuestions] = useState<Question[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const searchQuestions = async (query: string, limit: number = 20) => {
		try {
			setLoading(true);
			setError(null);

			const response = await QuestionService.searchQuestions({
				q: query,
				limit,
			});

			if (response.success && response.data) {
				setQuestions((response.data.questions as Question[]) || []);
				return response.data.questions;
			}
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to search questions";
			setError(errorMessage);
			setQuestions([]);
			throw err;
		} finally {
			setLoading(false);
		}
	};

	return {
		questions,
		loading,
		error,
		searchQuestions,
	};
}

export function useQuestionAnalytics(questionId: string | null) {
	const [analytics, setAnalytics] = useState<unknown>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchAnalytics = useCallback(async () => {
		if (!questionId) {
			setAnalytics(null);
			return;
		}

		try {
			setLoading(true);
			setError(null);

			// TODO: Implement question analytics API
			setAnalytics({
				views: 0,
				attempts: 0,
				correctRate: 0,
			});
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to fetch question analytics";
			setError(errorMessage);
			setAnalytics(null);
		} finally {
			setLoading(false);
		}
	}, [questionId]);

	useEffect(() => {
		fetchAnalytics();
	}, [fetchAnalytics]);

	return {
		analytics,
		loading,
		error,
		refetch: fetchAnalytics,
	};
}

export function useSavedQuestions(userId: string | null) {
	const [savedQuestions, setSavedQuestions] = useState<Question[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchSavedQuestions = useCallback(async () => {
		if (!userId) {
			setSavedQuestions([]);
			return;
		}

		try {
			setLoading(true);
			setError(null);
			// TODO: Implement saved questions API
			setSavedQuestions([]);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError
					? err.message
					: "Failed to fetch saved questions";
			setError(errorMessage);
			setSavedQuestions([]);
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		fetchSavedQuestions();
	}, [fetchSavedQuestions]);

	const saveQuestion = async (questionId: string, notes?: string) => {
		if (!userId) return;

		try {
			setError(null);
			// TODO: Implement save question API
			console.log("Save question", questionId, notes);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to save question";
			setError(errorMessage);
			throw err;
		}
	};

	const unsaveQuestion = async (questionId: string) => {
		if (!userId) return;

		try {
			setError(null);
			// TODO: Implement unsave question API
			console.log("Unsave question", questionId);
		} catch (err) {
			const errorMessage =
				err instanceof ApiError ? err.message : "Failed to unsave question";
			setError(errorMessage);
			throw err;
		}
	};

	return {
		savedQuestions,
		loading,
		error,
		saveQuestion,
		unsaveQuestion,
		refetch: fetchSavedQuestions,
	};
}
