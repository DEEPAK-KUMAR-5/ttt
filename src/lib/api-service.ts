/**
 * Central API Service for Altitude Prep Frontend
 * Handles all backend communication with proper error handling, authentication, and response standardization
 */

// API Configuration
const API_CONFIG = {
	baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1",
	timeout: 30000, // 30 seconds
	retryAttempts: 3,
	retryDelay: 1000, // 1 second
};

// Debug environment variable loading (can be removed in production)
if (process.env.NODE_ENV === "development") {
	console.log("🔧 API Config:", {
		baseURL: API_CONFIG.baseURL,
	});
}

// API Response Types
export interface ApiResponse<T = unknown> {
	success: boolean;
	message: string;
	data?: T;
	errors?: string[];
	timestamp: string;
	code?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
	pagination: {
		current: number;
		pages: number;
		total: number;
		limit: number;
	};
}

// Request Configuration
interface RequestConfig {
	method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
	url: string;
	data?: unknown;
	params?: Record<string, unknown>;
	headers?: Record<string, string>;
	timeout?: number;
	retries?: number;
}

// Error Types
export class ApiError extends Error {
	constructor(
		public status: number,
		public message: string,
		public code?: string,
		public errors?: string[]
	) {
		super(message);
		this.name = "ApiError";
	}
}

// Token Management
class TokenManager {
	private static readonly ACCESS_TOKEN_KEY = "altitude_access_token";
	private static readonly REFRESH_TOKEN_KEY = "altitude_refresh_token";

	static getAccessToken(): string | null {
		if (typeof window === "undefined") return null;
		return localStorage.getItem(this.ACCESS_TOKEN_KEY);
	}

	static getRefreshToken(): string | null {
		if (typeof window === "undefined") return null;
		return localStorage.getItem(this.REFRESH_TOKEN_KEY);
	}

	static setTokens(accessToken: string, refreshToken: string): void {
		if (typeof window === "undefined") return;
		localStorage.setItem(this.ACCESS_TOKEN_KEY, accessToken);
		localStorage.setItem(this.REFRESH_TOKEN_KEY, refreshToken);
	}

	static clearTokens(): void {
		if (typeof window === "undefined") return;
		localStorage.removeItem(this.ACCESS_TOKEN_KEY);
		localStorage.removeItem(this.REFRESH_TOKEN_KEY);
	}

	static isTokenExpired(token: string): boolean {
		try {
			// Validate JWT format
			if (
				!token ||
				typeof token !== "string" ||
				token.split(".").length !== 3
			) {
				return true;
			}

			const parts = token.split(".");
			if (parts.length !== 3) {
				return true;
			}

			// Decode payload safely
			const payload = JSON.parse(atob(parts[1]));

			// Check if token has expiration
			if (!payload.exp || typeof payload.exp !== "number") {
				return true;
			}

			// Check if token is expired (with 5 minute buffer)
			const now = Math.floor(Date.now() / 1000);
			return now >= payload.exp - 300; // 5 minute buffer
		} catch (error) {
			console.warn("Token validation error:", error);
			return true;
		}
	}
}

// Request Interceptor
class RequestInterceptor {
	static async intercept(config: RequestConfig): Promise<RequestConfig> {
		// Add authentication header
		const token = TokenManager.getAccessToken();
		if (token && !TokenManager.isTokenExpired(token)) {
			config.headers = {
				...config.headers,
				Authorization: `Bearer ${token}`,
			};
		}

		// Add default headers
		config.headers = {
			"Content-Type": "application/json",
			Accept: "application/json",
			"X-Requested-With": "XMLHttpRequest",
			...config.headers,
		};

		// Add request ID for tracking
		config.headers["X-Request-ID"] = crypto.randomUUID();

		// Add timestamp for debugging
		config.headers["X-Request-Time"] = new Date().toISOString();

		return config;
	}
}

// Response Interceptor
class ResponseInterceptor {
	private static isRefreshing = false;

	static async intercept<T>(response: Response): Promise<ApiResponse<T>> {
		const data = await response.json();

		if (!response.ok) {
			// Handle token refresh for 401 errors (but prevent infinite loops)
			if (
				response.status === 401 &&
				!this.isRefreshing &&
				(data.code === "TOKEN_EXPIRED" || data.message?.includes("expired"))
			) {
				this.isRefreshing = true;
				try {
					const refreshToken = TokenManager.getRefreshToken();
					if (refreshToken && !TokenManager.isTokenExpired(refreshToken)) {
						// Attempt to refresh token
						const refreshResponse = await AuthService.refreshToken();
						if (refreshResponse.success && refreshResponse.data) {
							// Token refreshed successfully, but we can't retry here
							// The calling code should handle the retry
							throw new ApiError(
								401,
								"Token expired, please retry",
								"TOKEN_REFRESHED"
							);
						}
					}
				} catch (refreshError) {
					// If refresh fails, clear tokens and redirect to login
					TokenManager.clearTokens();
					if (typeof window !== "undefined") {
						window.location.href = "/login";
					}
				} finally {
					// Always reset the flag after refresh attempt
					this.isRefreshing = false;
				}
			}

			throw new ApiError(
				response.status,
				data.message || "An error occurred",
				data.code,
				data.errors
			);
		}

		return data;
	}
}

// Retry Logic
class RetryHandler {
	static async executeWithRetry<T>(
		requestFn: () => Promise<T>,
		retries: number = API_CONFIG.retryAttempts
	): Promise<T> {
		let lastError: Error;

		for (let attempt = 0; attempt <= retries; attempt++) {
			try {
				return await requestFn();
			} catch (error) {
				lastError = error as Error;

				// Don't retry on authentication errors or client errors (4xx)
				if (error instanceof ApiError && error.status < 500) {
					throw error;
				}

				// Wait before retry (exponential backoff)
				if (attempt < retries) {
					await new Promise((resolve) =>
						setTimeout(resolve, API_CONFIG.retryDelay * Math.pow(2, attempt))
					);
				}
			}
		}

		throw lastError!;
	}
}

// Logging Interceptor
class LoggingInterceptor {
	static logRequest(config: RequestConfig, url: string): void {
		if (process.env.NODE_ENV === "development") {
			console.log(`🚀 API Request: ${config.method} ${url}`, {
				headers: config.headers,
				data: config.data,
				params: config.params,
			});
		}
	}

	static logResponse<T>(response: Response, data: ApiResponse<T>): void {
		if (process.env.NODE_ENV === "development") {
			console.log(`📥 API Response: ${response.status}`, {
				success: data.success,
				message: data.message,
				data: data.data,
				errors: data.errors,
			});
		}
	}

	static logError(error: Error, config: RequestConfig): void {
		if (process.env.NODE_ENV === "development") {
			// Don't log 401 errors for auth endpoints as they're expected when not authenticated
			const isAuthEndpoint = config.url.includes("/auth/");
			const isUnauthorized =
				error.message.includes("Not authorized") ||
				error.message.includes("401");

			if (isAuthEndpoint && isUnauthorized) {
				console.log(
					`ℹ️ API Info: ${config.method} ${config.url} - ${error.message}`
				);
			} else {
				console.error(`❌ API Error: ${config.method} ${config.url}`, {
					error: error.message,
					stack: error.stack,
				});
			}
		}
	}
}

// Core API Client
class ApiClient {
	private static async makeRequest<T>(
		config: RequestConfig
	): Promise<ApiResponse<T>> {
		// Intercept request
		const interceptedConfig = await RequestInterceptor.intercept(config);

		// Build URL with query parameters
		// Ensure baseURL ends with / and path doesn't start with /
		const baseUrl = API_CONFIG.baseURL.endsWith("/") 
			? API_CONFIG.baseURL 
			: API_CONFIG.baseURL + "/";
		const relativePath = interceptedConfig.url.startsWith("/")
			? interceptedConfig.url.substring(1)
			: interceptedConfig.url;
		const url = new URL(relativePath, baseUrl);

		// Debug logging (can be removed in production)
		if (
			process.env.NODE_ENV === "development" &&
			interceptedConfig.url.includes("/auth/") &&
			interceptedConfig.method === "POST"
		) {
			console.log("🔍 Auth Request:", {
				requestUrl: interceptedConfig.url,
				finalUrl: url.toString(),
			});
		}
		if (interceptedConfig.params) {
			Object.entries(interceptedConfig.params).forEach(([key, value]) => {
				if (value !== undefined && value !== null) {
					url.searchParams.append(key, String(value));
				}
			});
		}

		// Log request
		LoggingInterceptor.logRequest(interceptedConfig, url.toString());

		// Create fetch options
		const fetchOptions: RequestInit = {
			method: interceptedConfig.method,
			headers: interceptedConfig.headers,
			signal: AbortSignal.timeout(
				interceptedConfig.timeout || API_CONFIG.timeout
			),
		};

		// Add body for non-GET requests
		if (interceptedConfig.data && interceptedConfig.method !== "GET") {
			fetchOptions.body = JSON.stringify(interceptedConfig.data);
		}

		try {
			// Make request
			const response = await fetch(url.toString(), fetchOptions);
			const data = await ResponseInterceptor.intercept<T>(response);

			// Log response
			LoggingInterceptor.logResponse(response, data);

			return data;
		} catch (error) {
			// Log error
			LoggingInterceptor.logError(error as Error, interceptedConfig);
			throw error;
		}
	}

	static async get<T>(
		url: string,
		params?: Record<string, unknown>
	): Promise<ApiResponse<T>> {
		return RetryHandler.executeWithRetry(() =>
			this.makeRequest<T>({ method: "GET", url, params })
		);
	}

	static async post<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
		return RetryHandler.executeWithRetry(() =>
			this.makeRequest<T>({ method: "POST", url, data })
		);
	}

	static async put<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
		return RetryHandler.executeWithRetry(() =>
			this.makeRequest<T>({ method: "PUT", url, data })
		);
	}

	static async delete<T>(url: string): Promise<ApiResponse<T>> {
		return RetryHandler.executeWithRetry(() =>
			this.makeRequest<T>({ method: "DELETE", url })
		);
	}

	static async patch<T>(url: string, data?: unknown): Promise<ApiResponse<T>> {
		return RetryHandler.executeWithRetry(() =>
			this.makeRequest<T>({ method: "PATCH", url, data })
		);
	}
}

// Authentication Service
export class AuthService {
	static async register(userData: {
		email: string;
		password: string;
		fullName: string;
	}): Promise<
		ApiResponse<{
			user: { id: string; email: string; name?: string };
			token: string;
			refreshToken: string;
		}>
	> {
		const response = await ApiClient.post("/auth/register", userData);

		if (response.success && response.data) {
			TokenManager.setTokens(
				(response.data as { token: string; refreshToken: string }).token,
				(response.data as { token: string; refreshToken: string }).refreshToken
			);
		}

		return response as ApiResponse<{
			user: { id: string; email: string; name?: string };
			token: string;
			refreshToken: string;
		}>;
	}

	static async login(credentials: { email: string; password: string }): Promise<
		ApiResponse<{
			user: { id: string; email: string; name?: string };
			token: string;
			refreshToken: string;
		}>
	> {
		const response = await ApiClient.post("/auth/login", credentials);

		if (response.success && response.data) {
			TokenManager.setTokens(
				(response.data as { token: string; refreshToken: string }).token,
				(response.data as { token: string; refreshToken: string }).refreshToken
			);
		}

		return response as ApiResponse<{
			user: { id: string; email: string; name?: string };
			token: string;
			refreshToken: string;
		}>;
	}

	static async logout(): Promise<ApiResponse> {
		try {
			const response = await ApiClient.post("/auth/logout");
			return response;
		} finally {
			TokenManager.clearTokens();
		}
	}

	static async getCurrentUser(): Promise<
		ApiResponse<{ user: { id: string; email: string; name?: string } }>
	> {
		return ApiClient.get("/auth/me");
	}

	static async updateProfile(profileData: {
		fullName?: string;
		avatar?: string;
	}): Promise<
		ApiResponse<{ user: { id: string; email: string; name?: string } }>
	> {
		return ApiClient.put("/auth/profile", profileData);
	}

	static async changePassword(passwordData: {
		currentPassword: string;
		newPassword: string;
	}): Promise<ApiResponse> {
		return ApiClient.put("/auth/change-password", passwordData);
	}

	static async refreshToken(refreshToken?: string): Promise<
		ApiResponse<{
			token: string;
			refreshToken: string;
		}>
	> {
		const token = refreshToken || TokenManager.getRefreshToken();
		if (!token) {
			throw new ApiError(401, "No refresh token available");
		}

		const response = await ApiClient.post("/auth/refresh", {
			refreshToken: token,
		});

		if (response.success && response.data) {
			TokenManager.setTokens(
				(response.data as { token: string; refreshToken: string }).token,
				(response.data as { token: string; refreshToken: string }).refreshToken
			);
		}

		return response as ApiResponse<{
			token: string;
			refreshToken: string;
		}>;
	}

	static isAuthenticated(): boolean {
		const token = TokenManager.getAccessToken();
		return token !== null && !TokenManager.isTokenExpired(token);
	}

	static getStoredUser(): { id: string; email: string; name?: string } | null {
		const token = TokenManager.getAccessToken();
		if (!token || TokenManager.isTokenExpired(token)) {
			return null;
		}

		try {
			const payload = JSON.parse(atob(token.split(".")[1]));
			return payload;
		} catch {
			return null;
		}
	}

	static async sendVerificationEmail(): Promise<ApiResponse> {
		return ApiClient.post("/auth/send-verification");
	}

	static async verifyEmail(token: string): Promise<ApiResponse<{ emailVerified: boolean }>> {
		return ApiClient.post("/auth/verify-email", { token });
	}

	static async forgotPassword(email: string): Promise<ApiResponse> {
		return ApiClient.post("/auth/forgot-password", { email });
	}

	static async resetPassword(token: string, password: string): Promise<ApiResponse> {
		return ApiClient.post("/auth/reset-password", { token, password });
	}
}

// Test Service
export class TestService {
	static async getTestTemplates(params?: {
		type?: string;
		subjects?: string[];
		difficulty?: string;
		page?: number;
		limit?: number;
		search?: string;
	}): Promise<PaginatedResponse<{ templates: unknown[] }>> {
		const response = await ApiClient.get("/tests/templates", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total:
					(response.data as { templates?: unknown[] })?.templates?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ templates: unknown[] }>;
	}

	static async getTemplates(): Promise<ApiResponse<{ templates: unknown[] }>> {
		return ApiClient.get("/tests/templates");
	}

	static async getTestTemplate(
		id: string
	): Promise<ApiResponse<{ template: unknown }>> {
		return ApiClient.get(`/tests/templates/${id}`);
	}

	static async createTest(data: {
		templateId: string;
	}): Promise<ApiResponse<{ test: unknown }>> {
		return ApiClient.post("/tests", data);
	}

	static async getTest(id: string): Promise<ApiResponse<{ test: unknown }>> {
		return ApiClient.get(`/tests/${id}`);
	}

	static async submitAnswer(
		testId: string,
		data: {
			questionId: string;
			selectedOptionId: string;
			timeSpent?: number;
			notes?: string;
		}
	): Promise<ApiResponse> {
		return ApiClient.post(`/tests/${testId}/answer`, data);
	}

	static async navigateToQuestion(
		testId: string,
		questionIndex: number
	): Promise<ApiResponse> {
		return ApiClient.post(`/tests/${testId}/navigate`, { questionIndex });
	}

	static async completeTest(
		testId: string
	): Promise<ApiResponse<{ test: unknown }>> {
		return ApiClient.post(`/tests/${testId}/complete`);
	}

	static async abandonTest(testId: string): Promise<ApiResponse> {
		return ApiClient.post(`/tests/${testId}/abandon`);
	}

	static async getTestResults(
		testId: string
	): Promise<ApiResponse<{ test: unknown }>> {
		return ApiClient.get(`/tests/${testId}/results`);
	}

	static async getTestHistory(params?: {
		page?: number;
		limit?: number;
		status?: string;
		type?: string;
	}): Promise<PaginatedResponse<{ tests: unknown[] }>> {
		const response = await ApiClient.get("/tests/history", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total: (response.data as { tests?: unknown[] })?.tests?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ tests: unknown[] }>;
	}

	static async bookmarkQuestion(
		testId: string,
		questionId: string
	): Promise<ApiResponse> {
		return ApiClient.post(`/tests/${testId}/bookmark`, { questionId });
	}

	static async removeBookmark(
		testId: string,
		questionId: string
	): Promise<ApiResponse> {
		return ApiClient.delete(
			`/tests/${testId}/bookmark?questionId=${questionId}`
		);
	}
}

// Test Template Service
export class TestTemplateService {
	static async getTemplates(): Promise<ApiResponse<{ templates: unknown[] }>> {
		return ApiClient.get("/tests/templates");
	}

	static async getTestTemplate(
		id: string
	): Promise<ApiResponse<{ template: unknown }>> {
		return ApiClient.get(`/tests/templates/${id}`);
	}
}

// Question Service
export class QuestionService {
	static async getSubjects(): Promise<ApiResponse<{ subjects: unknown[] }>> {
		return ApiClient.get("/questions/subjects");
	}

	static async getTopicsBySubject(
		subjectId: string
	): Promise<ApiResponse<{ topics: unknown[] }>> {
		return ApiClient.get(`/questions/subjects/${subjectId}/topics`);
	}

	static async searchQuestions(params?: {
		q?: string;
		subject?: string;
		topic?: string;
		difficulty?: string;
		page?: number;
		limit?: number;
	}): Promise<PaginatedResponse<{ questions: unknown[] }>> {
		const response = await ApiClient.get("/questions/search", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total:
					(response.data as { questions?: unknown[] })?.questions?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ questions: unknown[] }>;
	}

	static async getQuestion(
		id: string
	): Promise<ApiResponse<{ question: unknown }>> {
		return ApiClient.get(`/questions/${id}`);
	}
}

// Subscription Service
export class SubscriptionService {
	static async getPlans(): Promise<ApiResponse<{ plans: unknown[] }>> {
		return ApiClient.get("/subscriptions/plans");
	}

	static async getUserSubscription(): Promise<
		ApiResponse<{ subscription: unknown }>
	> {
		return ApiClient.get("/subscriptions/me");
	}

	static async getSubscriptionStatus(): Promise<
		ApiResponse<{ status: unknown }>
	> {
		return ApiClient.get("/subscriptions/status");
	}
}

// User Service
export class UserService {
	static async getUserProfile(): Promise<ApiResponse<{ user: unknown }>> {
		return ApiClient.get("/users/profile");
	}

	static async updateUserPreferences(
		preferences: unknown
	): Promise<ApiResponse<{ user: unknown }>> {
		return ApiClient.put("/users/preferences", preferences);
	}
}

// Notification Service
export class NotificationService {
	static async getNotifications(params?: {
		page?: number;
		limit?: number;
		category?: string;
		isRead?: boolean;
		type?: string;
	}): Promise<PaginatedResponse<{ notifications: unknown[] }>> {
		const response = await ApiClient.get("/notifications", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total:
					(response.data as { notifications?: unknown[] })?.notifications
						?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ notifications: unknown[] }>;
	}

	static async getUnreadCount(): Promise<ApiResponse<{ count: number }>> {
		return ApiClient.get("/notifications/unread-count");
	}

	static async markAsRead(notificationIds: string[]): Promise<ApiResponse> {
		return ApiClient.put("/notifications/mark-read", { notificationIds });
	}

	static async markAllAsRead(): Promise<ApiResponse> {
		return ApiClient.put("/notifications/mark-all-read");
	}

	static async deleteNotification(id: string): Promise<ApiResponse> {
		return ApiClient.delete(`/notifications/${id}`);
	}

	static async updatePreferences(preferences: unknown): Promise<ApiResponse> {
		return ApiClient.put("/notifications/preferences", {
			notifications: preferences,
		});
	}

	static async createNotification(notificationData: {
		userId: string;
		title: string;
		message: string;
		type?: string;
		category: string;
		actionUrl?: string;
		actionText?: string;
		metadata?: unknown;
	}): Promise<ApiResponse<{ notification: unknown }>> {
		return ApiClient.post("/notifications", notificationData);
	}
}

// Bookmark Service
export class BookmarkService {
	static async getBookmarks(params?: {
		page?: number;
		limit?: number;
		subject?: string;
		topic?: string;
		difficulty?: string;
		tags?: string[];
		search?: string;
	}): Promise<PaginatedResponse<{ bookmarks: unknown[] }>> {
		const response = await ApiClient.get("/bookmarks", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total:
					(response.data as { bookmarks?: unknown[] })?.bookmarks?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ bookmarks: unknown[] }>;
	}

	static async checkBookmark(
		questionId: string
	): Promise<ApiResponse<{ isBookmarked: boolean; bookmark: unknown }>> {
		return ApiClient.get(`/bookmarks/check/${questionId}`);
	}

	static async toggleBookmark(
		questionId: string,
		notes?: string,
		tags?: string[]
	): Promise<ApiResponse<{ bookmark: unknown }>> {
		return ApiClient.post("/bookmarks/toggle", { questionId, notes, tags });
	}

	static async updateBookmark(
		bookmarkId: string,
		notes?: string,
		tags?: string[]
	): Promise<ApiResponse<{ bookmark: unknown }>> {
		return ApiClient.put(`/bookmarks/${bookmarkId}`, { notes, tags });
	}

	static async deleteBookmark(bookmarkId: string): Promise<ApiResponse> {
		return ApiClient.delete(`/bookmarks/${bookmarkId}`);
	}

	static async getBookmarkCount(): Promise<ApiResponse<{ count: number }>> {
		return ApiClient.get("/bookmarks/count");
	}
}

// Admin Service
export class AdminService {
	static async getDashboard(): Promise<ApiResponse<{ dashboard: unknown }>> {
		return ApiClient.get("/admin/dashboard");
	}

	static async getUsers(params?: {
		page?: number;
		limit?: number;
		search?: string;
		role?: string;
		status?: string;
	}): Promise<PaginatedResponse<{ users: unknown[] }>> {
		const response = await ApiClient.get("/admin/users", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total: (response.data as { users?: unknown[] })?.users?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ users: unknown[] }>;
	}

	static async getUser(id: string): Promise<ApiResponse<{ user: unknown }>> {
		return ApiClient.get(`/admin/users/${id}`);
	}

	static async updateUser(
		id: string,
		userData: unknown
	): Promise<ApiResponse<{ user: unknown }>> {
		return ApiClient.put(`/admin/users/${id}`, userData);
	}

	static async deleteUser(id: string): Promise<ApiResponse> {
		return ApiClient.delete(`/admin/users/${id}`);
	}

	static async getQuestions(params?: {
		page?: number;
		limit?: number;
		search?: string;
		subject?: string;
		topic?: string;
		difficulty?: string;
		reviewStatus?: string;
	}): Promise<PaginatedResponse<{ questions: unknown[] }>> {
		const response = await ApiClient.get("/admin/questions", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total:
					(response.data as { questions?: unknown[] })?.questions?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ questions: unknown[] }>;
	}

	static async getTests(params?: {
		page?: number;
		limit?: number;
		search?: string;
		status?: string;
		user?: string;
	}): Promise<PaginatedResponse<{ tests: unknown[] }>> {
		const response = await ApiClient.get("/admin/tests", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total: (response.data as { tests?: unknown[] })?.tests?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ tests: unknown[] }>;
	}

	static async getAnalytics(params?: {
		period?: string;
		type?: string;
	}): Promise<
		ApiResponse<{ analytics: unknown; period: string; dateRange: unknown }>
	> {
		return ApiClient.get("/admin/analytics", params);
	}

	static async getAuditLogs(params?: {
		page?: number;
		limit?: number;
		startDate?: string;
		endDate?: string;
		action?: string;
		resource?: string;
		severity?: string;
		status?: string;
		userId?: string;
	}): Promise<PaginatedResponse<{ auditLogs: unknown[] }>> {
		const response = await ApiClient.get("/admin/audit-logs", params);
		return {
			...response,
			pagination: {
				current: 1,
				pages: 1,
				total:
					(response.data as { auditLogs?: unknown[] })?.auditLogs?.length || 0,
				limit: 10,
			},
		} as PaginatedResponse<{ auditLogs: unknown[] }>;
	}

	static async getAuditStats(params?: {
		startDate?: string;
		endDate?: string;
	}): Promise<ApiResponse<{ stats: unknown }>> {
		return ApiClient.get("/admin/audit-stats", params);
	}

	static async getSystemSettings(params?: {
		category?: string;
	}): Promise<ApiResponse<{ settings: unknown[] }>> {
		return ApiClient.get("/admin/settings", params);
	}

	static async updateSystemSetting(
		key: string,
		value: unknown
	): Promise<ApiResponse<{ setting: unknown }>> {
		return ApiClient.put(`/admin/settings/${key}`, { value });
	}

	static async createSystemSetting(settingData: {
		key: string;
		value: unknown;
		type: string;
		category: string;
		description: string;
		isPublic?: boolean;
		isEditable?: boolean;
		validation?: unknown;
	}): Promise<ApiResponse<{ setting: unknown }>> {
		return ApiClient.post("/admin/settings", settingData);
	}

	static async deleteSystemSetting(key: string): Promise<ApiResponse> {
		return ApiClient.delete(`/admin/settings/${key}`);
	}

	static async updateUserRole(
		id: string,
		role: string
	): Promise<ApiResponse<{ user: unknown }>> {
		return ApiClient.put(`/admin/users/${id}/role`, { role });
	}

	// Add missing admin methods
	static async getContentItems(): Promise<
		ApiResponse<{ contentItems: unknown[] }>
	> {
		return ApiClient.get("/admin/content");
	}

	static async createContentItem(
		contentData: unknown
	): Promise<ApiResponse<{ contentItem: unknown }>> {
		return ApiClient.post("/admin/content", contentData);
	}

	static async updateContentItem(
		contentId: string,
		updates: unknown
	): Promise<ApiResponse<{ contentItem: unknown }>> {
		return ApiClient.put(`/admin/content/${contentId}`, updates);
	}

	static async deleteContentItem(contentId: string): Promise<ApiResponse> {
		return ApiClient.delete(`/admin/content/${contentId}`);
	}

	static async promoteUserToAdmin(
		userId: string
	): Promise<ApiResponse<{ user: unknown }>> {
		return ApiClient.post(`/admin/users/${userId}/promote`);
	}

	static async getRoles(): Promise<ApiResponse<{ roles: unknown[] }>> {
		return ApiClient.get("/admin/roles");
	}

	static async createRole(
		roleData: unknown
	): Promise<ApiResponse<{ role: unknown }>> {
		return ApiClient.post("/admin/roles", roleData);
	}

	static async updateRole(
		roleId: string,
		updates: unknown
	): Promise<ApiResponse<{ role: unknown }>> {
		return ApiClient.put(`/admin/roles/${roleId}`, updates);
	}

	static async deleteRole(roleId: string): Promise<ApiResponse> {
		return ApiClient.delete(`/admin/roles/${roleId}`);
	}

	static async updateQuestionStatus(
		questionId: string,
		status: string
	): Promise<ApiResponse<{ question: unknown }>> {
		return ApiClient.put(`/admin/questions/${questionId}/status`, { status });
	}

	static async deleteQuestion(questionId: string): Promise<ApiResponse> {
		return ApiClient.delete(`/admin/questions/${questionId}`);
	}

	static async createQuestion(
		questionData: unknown
	): Promise<ApiResponse<{ question: unknown }>> {
		return ApiClient.post("/admin/questions", questionData);
	}

	static async createUser(
		userData: unknown
	): Promise<ApiResponse<{ user: unknown }>> {
		return ApiClient.post("/admin/users", userData);
	}

	// Add missing test template methods
	static async createTestTemplate(
		data: unknown
	): Promise<ApiResponse<unknown>> {
		return ApiClient.post("/admin/test-templates", data);
	}

	static async deleteTestTemplate(
		templateId: string
	): Promise<ApiResponse<unknown>> {
		return ApiClient.delete(`/admin/test-templates/${templateId}`);
	}

	static async updateTestTemplate(
		templateId: string,
		data: unknown
	): Promise<ApiResponse<unknown>> {
		return ApiClient.put(`/admin/test-templates/${templateId}`, data);
	}

	static async getTestResults(params?: {
		page?: number;
		limit?: number;
		startDate?: string;
		endDate?: string;
		user?: string;
		status?: string;
	}): Promise<ApiResponse<{ tests: unknown[] }>> {
		return ApiClient.get("/admin/test-results", params);
	}
}

// Health Service
export class HealthService {
	static async checkHealth(): Promise<ApiResponse<{ status: string }>> {
		return ApiClient.get("/health");
	}

	static async getDetailedHealth(): Promise<ApiResponse<{ health: unknown }>> {
		return ApiClient.get("/health/detailed");
	}
}

// Export the main API client and all services
export { ApiClient, TokenManager };

// Export ApiService as alias for compatibility
export const ApiService = {
	...AuthService,
	...TestService,
	...QuestionService,
	...SubscriptionService,
	...UserService,
	...AdminService,
	...HealthService,
};

export default {
	AuthService,
	TestService,
	QuestionService,
	SubscriptionService,
	UserService,
	AdminService,
	HealthService,
};
