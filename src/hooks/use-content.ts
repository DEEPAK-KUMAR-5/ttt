import { useState, useEffect, useCallback } from "react";
import {
	contentService,
	ContentItem,
	ContentCategory,
	ContentSearchFilters,
	ContentUploadResultType,
} from "../lib/content";
import { useAuth } from "../contexts/auth-context";

// Content Management Hooks
export function useContentManagement() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const { user } = useAuth();

	const createContent = useCallback(
		async (
			content: Omit<
				ContentItem,
				"id" | "created_at" | "updated_at" | "view_count"
			>
		) => {
			if (!user) throw new Error("User not authenticated");

			setLoading(true);
			setError(null);

			try {
				const result = await contentService.createContent({
					...content,
					author_id: user._id,
					view_count: 0,
				});
				return result;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to create content";
				setError(errorMessage);
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[user]
	);

	const updateContent = useCallback(
		async (id: string, updates: Partial<ContentItem>) => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.updateContent(id, updates);
				return result;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to update content";
				setError(errorMessage);
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	const deleteContent = useCallback(async (id: string) => {
		setLoading(true);
		setError(null);

		try {
			await contentService.deleteContent(id);
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Failed to delete content";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	const uploadFile = useCallback(
		async (
			file: File,
			folder = "content"
		): Promise<ContentUploadResultType> => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.uploadFile(file, folder);
				// uploadFile returns ContentAttachment directly, not ContentUploadResult
				return { success: true, attachment: result as ContentAttachment };
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to upload file";
				setError(errorMessage);
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	return {
		createContent,
		updateContent,
		deleteContent,
		uploadFile,
		loading,
		error,
	};
}

// Content Viewing Hooks
export function useContentViewer(contentId: string) {
	const [content, setContent] = useState<ContentItem | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const { user } = useAuth();

	useEffect(() => {
		if (!contentId) return;

		const fetchContent = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.getContentById(contentId);
				setContent(result);

				if (result) {
					await contentService.trackContentView(contentId, user?._id);
				}
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load content";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchContent();
	}, [contentId, user?._id]);

	return {
		content,
		loading,
		error,
	};
}

export function useContentList(
	filters: ContentSearchFilters = {},
	page = 1,
	limit = 20
) {
	const [content, setContent] = useState<ContentItem[]>([]);
	const [total, setTotal] = useState(0);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchContent = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.searchContent(filters, page, limit);
				setContent(result.data);
				setTotal(result.total);
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load content";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchContent();
	}, [filters, page, limit]);

	return {
		content,
		total,
		loading,
		error,
	};
}

// Content Analytics Hooks
export function useContentAnalytics(contentId: string) {
	const [analytics, setAnalytics] = useState<unknown>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (!contentId) return;

		const fetchAnalytics = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.getContentAnalytics(contentId);
				setAnalytics(result);
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load analytics";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchAnalytics();
	}, [contentId]);

	return {
		analytics,
		loading,
		error,
	};
}

export function useContentStats() {
	const [stats, setStats] = useState<unknown>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchStats = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.getContentStats();
				setStats(result);
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load stats";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchStats();
	}, []);

	return {
		stats,
		loading,
		error,
	};
}

// Content Search Hooks
export function useContentSearch() {
	const [searchResults, setSearchResults] = useState<ContentItem[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const searchContent = useCallback(
		async (filters: ContentSearchFilters, page = 1, limit = 20) => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.searchContent(filters, page, limit);
				setSearchResults(result.data);
				return result;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Search failed";
				setError(errorMessage);
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	const searchByTags = useCallback(async (tags: string[]) => {
		setLoading(true);
		setError(null);

		try {
			const result = await contentService.searchByTags(tags);
			setSearchResults(result);
			return result;
		} catch (err) {
			const errorMessage =
				err instanceof Error ? err.message : "Tag search failed";
			setError(errorMessage);
			throw err;
		} finally {
			setLoading(false);
		}
	}, []);

	return {
		searchResults,
		searchContent,
		searchByTags,
		loading,
		error,
	};
}

// Content Category Hooks
export function useContentCategories() {
	const [categories, setCategories] = useState<ContentCategory[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchCategories = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.getCategories();
				setCategories(result);
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load categories";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchCategories();
	}, []);

	const createCategory = useCallback(
		async (
			category: Omit<ContentCategory, "id" | "created_at" | "content_count">
		) => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.createCategory(category);
				setCategories((prev) => [...prev, result]);
				return result;
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to create category";
				setError(errorMessage);
				throw err;
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	return {
		categories,
		createCategory,
		loading,
		error,
	};
}

// Content Type Hooks
export function useContentByType(
	contentType: ContentItem["content_type"],
	limit = 20
) {
	const [content, setContent] = useState<ContentItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchContent = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.getContentByType(
					contentType,
					limit
				);
				setContent(result);
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load content";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchContent();
	}, [contentType, limit]);

	return {
		content,
		loading,
		error,
	};
}

export function useContentByCategory(category: string, limit = 20) {
	const [content, setContent] = useState<ContentItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchContent = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.getContentByCategory(
					category,
					limit
				);
				setContent(result);
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load content";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchContent();
	}, [category, limit]);

	return {
		content,
		loading,
		error,
	};
}

export function usePopularContent(limit = 10) {
	const [content, setContent] = useState<ContentItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const fetchContent = async () => {
			setLoading(true);
			setError(null);

			try {
				const result = await contentService.getPopularContent(limit);
				setContent(result);
			} catch (err) {
				const errorMessage =
					err instanceof Error ? err.message : "Failed to load popular content";
				setError(errorMessage);
			} finally {
				setLoading(false);
			}
		};

		fetchContent();
	}, [limit]);

	return {
		content,
		loading,
		error,
	};
}
