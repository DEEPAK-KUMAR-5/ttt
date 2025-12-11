export interface ContentItem {
	id: string;
	title: string;
	content: string;
	content_type:
		| "announcement"
		| "help"
		| "policy"
		| "guide"
		| "faq"
		| "tutorial";
	category: string;
	tags: string[];
	status: "draft" | "published" | "archived";
	visibility: "public" | "private" | "admin_only";
	author_id: string;
	created_at: string;
	updated_at: string;
	published_at?: string;
	view_count: number;
	like_count: number;
	comment_count: number;
	featured: boolean;
	priority: number;
	expires_at?: string;
	attachments: ContentAttachment[];
	metadata: Record<string, unknown>;
}

export interface ContentAttachment {
	id: string;
	content_id: string;
	file_name: string;
	file_size: number;
	file_type: string;
	file_url: string;
	thumbnail_url?: string;
	created_at: string;
}

export interface ContentCategory {
	id: string;
	name: string;
	description: string;
	slug: string;
	parent_id?: string;
	order: number;
	created_at: string;
	updated_at: string;
}

export interface ContentTag {
	id: string;
	name: string;
	slug: string;
	description?: string;
	created_at: string;
	updated_at: string;
}

export interface ContentAnalytics {
	id: string;
	content_id: string;
	user_id?: string;
	action: "view" | "like" | "share" | "download";
	metadata: Record<string, unknown>;
	created_at: string;
}

export interface ContentSearchFilters {
	content_type?: string;
	category?: string;
	tags?: string[];
	status?: string;
	visibility?: string;
	author_id?: string;
	featured?: boolean;
	search?: string;
	date_from?: string;
	date_to?: string;
}

export interface ContentSearchResult {
	items: ContentItem[];
	total: number;
	page: number;
	limit: number;
	categories: ContentCategory[];
	tags: ContentTag[];
}

export class ContentService {
	private static instance: ContentService;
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

	public static getInstance(): ContentService {
		if (!ContentService.instance) {
			ContentService.instance = new ContentService();
		}
		return ContentService.instance;
	}

	// Content CRUD Operations
	async getContent(
		filters: ContentSearchFilters = {},
		page: number = 1,
		limit: number = 20
	): Promise<ContentSearchResult> {
		try {
			// Mock data for demonstration - replace with actual API calls
			const mockContent: ContentItem[] = [
				{
					id: "1",
					title: "Welcome to Altitude Prep",
					content: "Welcome to our aviation test preparation platform...",
					content_type: "announcement",
					category: "General",
					tags: ["welcome", "getting-started"],
					status: "published",
					visibility: "public",
					author_id: "admin",
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
					published_at: "2024-01-01T00:00:00Z",
					view_count: 150,
					like_count: 25,
					comment_count: 5,
					featured: true,
					priority: 1,
					attachments: [],
					metadata: {},
				},
				{
					id: "2",
					title: "How to Take Practice Tests",
					content: "Learn how to effectively use our practice test system...",
					content_type: "guide",
					category: "Tutorials",
					tags: ["tutorial", "practice-tests"],
					status: "published",
					visibility: "public",
					author_id: "admin",
					created_at: "2024-01-02T00:00:00Z",
					updated_at: "2024-01-02T00:00:00Z",
					published_at: "2024-01-02T00:00:00Z",
					view_count: 89,
					like_count: 12,
					comment_count: 3,
					featured: false,
					priority: 2,
					attachments: [],
					metadata: {},
				},
			];

			const mockCategories: ContentCategory[] = [
				{
					id: "1",
					name: "General",
					description: "General announcements and information",
					slug: "general",
					order: 1,
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
				{
					id: "2",
					name: "Tutorials",
					description: "Step-by-step guides and tutorials",
					slug: "tutorials",
					order: 2,
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
			];

			const mockTags: ContentTag[] = [
				{
					id: "1",
					name: "welcome",
					slug: "welcome",
					description: "Welcome content",
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
				{
					id: "2",
					name: "getting-started",
					slug: "getting-started",
					description: "Getting started guides",
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
			];

			return {
				items: mockContent,
				total: mockContent.length,
				page,
				limit,
				categories: mockCategories,
				tags: mockTags,
			};
		} catch (error) {
			console.error("Error fetching content:", error);
			throw error;
		}
	}

	async getContentById(id: string): Promise<ContentItem | null> {
		try {
			// Mock implementation - replace with actual API call
			const mockContent: ContentItem = {
				id,
				title: "Sample Content",
				content: "This is sample content...",
				content_type: "guide",
				category: "Tutorials",
				tags: ["sample"],
				status: "published",
				visibility: "public",
				author_id: "admin",
				created_at: "2024-01-01T00:00:00Z",
				updated_at: "2024-01-01T00:00:00Z",
				published_at: "2024-01-01T00:00:00Z",
				view_count: 0,
				like_count: 0,
				comment_count: 0,
				featured: false,
				priority: 1,
				attachments: [],
				metadata: {},
			};

			return mockContent;
		} catch (error) {
			console.error("Error fetching content by ID:", error);
			throw error;
		}
	}

	async createContent(
		content: Omit<ContentItem, "id" | "created_at" | "updated_at">
	): Promise<ContentItem> {
		try {
			// Mock implementation - replace with actual API call
			const newContent: ContentItem = {
				...content,
				id: Date.now().toString(),
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),
			};

			return newContent;
		} catch (error) {
			console.error("Error creating content:", error);
			throw error;
		}
	}

	async updateContent(
		id: string,
		updates: Partial<ContentItem>
	): Promise<ContentItem> {
		try {
			// Mock implementation - replace with actual API call
			const existingContent = await this.getContentById(id);
			if (!existingContent) {
				throw new Error("Content not found");
			}

			const updatedContent: ContentItem = {
				...existingContent,
				...updates,
				updated_at: new Date().toISOString(),
			};

			return updatedContent;
		} catch (error) {
			console.error("Error updating content:", error);
			throw error;
		}
	}

	async deleteContent(id: string): Promise<boolean> {
		try {
			// Mock implementation - replace with actual API call
			console.log(`Deleting content with ID: ${id}`);
			return true;
		} catch (error) {
			console.error("Error deleting content:", error);
			throw error;
		}
	}

	// Analytics
	async trackContentView(contentId: string, userId?: string): Promise<void> {
		try {
			// Mock implementation - replace with actual API call
			console.log(
				`Tracking view for content ${contentId} by user ${
					userId || "anonymous"
				}`
			);
		} catch (error) {
			console.error("Error tracking content view:", error);
		}
	}

	async trackContentLike(contentId: string, userId: string): Promise<void> {
		try {
			// Mock implementation - replace with actual API call
			console.log(`Tracking like for content ${contentId} by user ${userId}`);
		} catch (error) {
			console.error("Error tracking content like:", error);
		}
	}

	async trackContentShare(
		contentId: string,
		userId: string,
		platform: string
	): Promise<void> {
		try {
			// Mock implementation - replace with actual API call
			console.log(
				`Tracking share for content ${contentId} by user ${userId} on ${platform}`
			);
		} catch (error) {
			console.error("Error tracking content share:", error);
		}
	}

	// Categories
	async getCategories(): Promise<ContentCategory[]> {
		try {
			// Mock implementation - replace with actual API call
			const mockCategories: ContentCategory[] = [
				{
					id: "1",
					name: "General",
					description: "General announcements and information",
					slug: "general",
					order: 1,
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
				{
					id: "2",
					name: "Tutorials",
					description: "Step-by-step guides and tutorials",
					slug: "tutorials",
					order: 2,
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
			];

			return mockCategories;
		} catch (error) {
			console.error("Error fetching categories:", error);
			throw error;
		}
	}

	// Tags
	async getTags(): Promise<ContentTag[]> {
		try {
			// Mock implementation - replace with actual API call
			const mockTags: ContentTag[] = [
				{
					id: "1",
					name: "welcome",
					slug: "welcome",
					description: "Welcome content",
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
				{
					id: "2",
					name: "getting-started",
					slug: "getting-started",
					description: "Getting started guides",
					created_at: "2024-01-01T00:00:00Z",
					updated_at: "2024-01-01T00:00:00Z",
				},
			];

			return mockTags;
		} catch (error) {
			console.error("Error fetching tags:", error);
			throw error;
		}
	}

	// File upload (mock implementation)
	async uploadFile(file: File, contentId: string): Promise<ContentAttachment> {
		try {
			// Mock implementation - replace with actual file upload API
			const attachment: ContentAttachment = {
				id: Date.now().toString(),
				content_id: contentId,
				file_name: file.name,
				file_size: file.size,
				file_type: file.type,
				file_url: URL.createObjectURL(file),
				created_at: new Date().toISOString(),
			};

			return attachment;
		} catch (error) {
			console.error("Error uploading file:", error);
			throw error;
		}
	}

	async deleteFile(attachmentId: string): Promise<boolean> {
		try {
			// Mock implementation - replace with actual API call
			console.log(`Deleting attachment with ID: ${attachmentId}`);
			return true;
		} catch (error) {
			console.error("Error deleting file:", error);
			throw error;
		}
	}

	// Add missing methods
	async searchContent(
		filters: {
			search?: string;
			category?: string;
			status?: string;
			type?: string;
		},
		page: number = 1,
		limit: number = 10
	): Promise<unknown> {
		try {
			// Mock implementation
			return {
				items: [],
				total: 0,
				page,
				limit,
			};
		} catch (error) {
			console.error("Error searching content:", error);
			throw error;
		}
	}

	async getContentAnalytics(contentId: string): Promise<unknown> {
		try {
			// Mock implementation
			return {
				views: 100,
				unique_views: 80,
				time_spent: 300,
				engagement_score: 75,
			};
		} catch (error) {
			console.error("Error getting content analytics:", error);
			throw error;
		}
	}

	async getContentStats(): Promise<unknown> {
		try {
			// Mock implementation
			return {
				totalContent: 50,
				publishedContent: 45,
				draftContent: 5,
			};
		} catch (error) {
			console.error("Error getting content stats:", error);
			throw error;
		}
	}

	async searchByTags(tags: string[]): Promise<unknown> {
		try {
			// Mock implementation
			return {
				items: [],
				total: 0,
			};
		} catch (error) {
			console.error("Error searching by tags:", error);
			throw error;
		}
	}

	async createCategory(category: {
		name: string;
		description: string;
		parent_id?: string;
		order: number;
		updated_at: string;
		slug: string;
	}): Promise<unknown> {
		try {
			// Mock implementation
			return {
				id: "cat-" + Date.now(),
				...category,
			};
		} catch (error) {
			console.error("Error creating category:", error);
			throw error;
		}
	}

	async getContentByType(
		type: string,
		page: number = 1,
		limit: number = 10
	): Promise<unknown> {
		try {
			// Mock implementation
			return {
				items: [],
				total: 0,
				page,
				limit,
			};
		} catch (error) {
			console.error("Error getting content by type:", error);
			throw error;
		}
	}

	async getContentByCategory(
		categoryId: string,
		page: number = 1,
		limit: number = 10
	): Promise<unknown> {
		try {
			// Mock implementation
			return {
				items: [],
				total: 0,
				page,
				limit,
			};
		} catch (error) {
			console.error("Error getting content by category:", error);
			throw error;
		}
	}

	async getPopularContent(limit: number = 10): Promise<unknown> {
		try {
			// Mock implementation
			return {
				items: [],
				total: 0,
			};
		} catch (error) {
			console.error("Error getting popular content:", error);
			throw error;
		}
	}
}

// Export singleton instance
export const contentService = ContentService.getInstance();

// Export types - re-export from api-types to avoid conflicts
export type {
	ContentItem as ContentItemType,
	ContentAttachment as ContentAttachmentType,
	ContentUploadResult as ContentUploadResultType,
} from "./api-types";
