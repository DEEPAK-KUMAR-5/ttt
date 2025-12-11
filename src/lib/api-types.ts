/**
 * TypeScript types and interfaces for API communication
 */

// Base API Response
export interface ApiResponse<T = unknown> {
	success: boolean;
	message: string;
	data?: T;
	errors?: ApiError[];
	timestamp: string;
	code?: string;
}

export interface ApiError {
	field?: string;
	message: string;
	value?: unknown;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
	pagination: {
		current: number;
		pages: number;
		total: number;
		limit: number;
	};
}

// User Types - Aligned with MongoDB User model
export interface User {
	_id: string;
	id: string; // Alias for _id for compatibility
	email: string;
	fullName: string;
	avatar?: string;
	role: "student" | "instructor" | "admin";
	subscriptionId?: string; // Reference to Subscription, not populated object
	subscription?: Subscription; // Populated subscription object (when populated)
	preferences: UserPreferences;
	stats: UserStats;
	isActive: boolean;
	emailVerified: boolean;
	emailVerificationToken?: string;
	passwordResetToken?: string;
	passwordResetExpires?: string;
	refreshToken?: string;
	lastLoginAt: string;
	createdAt: string;
	updatedAt: string;
	// Additional fields for compatibility
	isInTrial?: boolean;
	canTakeTest?: boolean;
}

// User with populated subscription
export interface UserWithSubscription extends Omit<User, "subscriptionId"> {
	subscription?: Subscription;
}

export interface UserPreferences {
	notifications: {
		email: boolean;
		testReminders: boolean;
		results: boolean;
	};
	testSettings: {
		defaultTimeLimit: number;
		showExplanations: boolean;
		autoSubmit: boolean;
	};
}

export interface UserStats {
	totalTests: number;
	testsThisMonth: number;
	averageScore: number;
	totalTimeSpent: number;
	lastTestDate?: string;
}

// Subscription Types - Aligned with MongoDB Subscription model
export interface Subscription {
	_id: string;
	user: string; // ObjectId reference to User
	tier: "free" | "basic" | "premium";
	status: "active" | "inactive" | "cancelled" | "expired" | "trial";
	startDate: string;
	endDate?: string;
	trialEndDate?: string;
	billingCycle: "monthly" | "yearly";
	price: number; // in cents
	currency: string;
	stripe?: {
		customerId?: string;
		subscriptionId?: string;
		paymentMethodId?: string;
	};
	features: SubscriptionFeatures;
	usage: SubscriptionUsage;
	paymentHistory: PaymentHistory[];
	cancellation?: CancellationDetails;
	createdAt: string;
	updatedAt: string;
}

export interface SubscriptionFeatures {
	testsPerMonth: number;
	customTests: boolean;
	advancedAnalytics: boolean;
	prioritySupport: boolean;
	exportResults: boolean;
	apiAccess: boolean;
}

export interface SubscriptionUsage {
	testsThisMonth: number;
	lastResetDate: string;
	totalTests: number;
}

export interface PaymentHistory {
	_id: string;
	amount: number;
	currency: string;
	status: "succeeded" | "failed" | "pending" | "refunded";
	paymentMethod: string;
	transactionId: string;
	paidAt: string;
	description?: string;
}

export interface CancellationDetails {
	reason?: string;
	cancelledAt: string;
	cancelledBy: string;
	effectiveDate: string;
	refundAmount?: number;
}

export interface SubscriptionPlan {
	tier: string;
	name: string;
	price: number;
	currency: string;
	billingCycle: string;
	features: SubscriptionFeatures;
	description: string;
}

// Test Types - Aligned with MongoDB Test model
export interface Test {
	_id: string;
	user: string; // ObjectId reference to User
	template: string | TestTemplate; // ObjectId reference to TestTemplate
	status: "in_progress" | "completed" | "abandoned" | "expired";
	startedAt: string;
	completedAt?: string;
	timeLimit: number; // in minutes
	timeRemaining: number; // in seconds
	currentQuestionIndex: number;
	questions: string[] | Question[]; // Array of ObjectId references to Question
	answers: TestAnswer[];
	results?: TestResults;
	settings: TestSettings;
	metadata: TestMetadata;
	createdAt: string;
	updatedAt: string;
}

export interface TestTemplate {
	_id: string;
	name: string;
	description?: string;
	type: "practice" | "assessment" | "exam" | "custom";
	subjects: string[] | Subject[]; // Array of ObjectId references to Subject
	topics: string[] | Topic[]; // Array of ObjectId references to Topic
	difficulty: "easy" | "medium" | "hard" | "mixed";
	questionCount: number;
	timeLimit: number; // in minutes
	passingScore: number;
	settings: TestTemplateSettings;
	tags: string[];
	isActive: boolean;
	isPublic: boolean;
	createdBy: string | User; // ObjectId reference to User
	stats: TestTemplateStats;
	createdAt: string;
	updatedAt: string;
}

export interface TestAnswer {
	question: string | Question;
	selectedOptionId?: string;
	selectedOptionText?: string;
	isCorrect?: boolean;
	timeSpent: number;
	answeredAt?: string;
	notes?: string;
}

export interface TestResults {
	score: number;
	totalQuestions: number;
	correctAnswers: number;
	incorrectAnswers: number;
	unansweredQuestions: number;
	accuracy: number;
	timeTaken: number;
	subjectWiseScores: SubjectWiseScore[];
}

export interface SubjectWiseScore {
	subject: string | Subject;
	correctAnswers: number;
	totalQuestions: number;
	accuracy: number;
}

export interface TestSettings {
	allowReview: boolean;
	showExplanations: boolean;
	randomizeQuestions: boolean;
	randomizeOptions: boolean;
}

export interface TestTemplateSettings {
	randomizeQuestions: boolean;
	randomizeOptions: boolean;
	allowReview: boolean;
	showExplanations: boolean;
	showCorrectAnswers: boolean;
	allowSkip: boolean;
	autoSubmit: boolean;
	questionTimer: {
		enabled: boolean;
		duration: number;
	};
}

export interface TestTemplateStats {
	totalAttempts: number;
	averageScore: number;
	averageTime: number;
	passRate: number;
	lastUsed?: string;
}

export interface TestMetadata {
	ipAddress?: string;
	userAgent?: string;
	deviceType: "desktop" | "mobile" | "tablet";
}

// Question Types - Aligned with MongoDB Question model
export interface Question {
	_id: string;
	prompt: string;
	explanation?: string;
	difficulty: "easy" | "medium" | "hard";
	subject: string | Subject; // ObjectId reference to Subject
	topic: string | Topic; // ObjectId reference to Topic
	options: QuestionOption[];
	media?: QuestionMedia;
	tags: string[];
	reviewStatus: "pending" | "approved" | "rejected" | "needs_revision";
	reviewedBy?: string | User; // ObjectId reference to User
	reviewedAt?: string;
	reviewNotes?: string;
	stats: QuestionStats;
	isActive: boolean;
	createdBy: string | User; // ObjectId reference to User
	createdAt: string;
	updatedAt: string;
	// Additional fields for compatibility
	id?: string; // Alias for _id
}

export interface QuestionOption {
	_id: string;
	optionText: string;
	isCorrect: boolean;
	explanation?: string;
	optionOrder: number;
	optionLetter: "A" | "B" | "C" | "D" | "E" | "F";
	// Additional fields for compatibility
	id?: string; // Alias for _id
}

export interface QuestionMedia {
	type: "image" | "video" | "audio";
	url: string;
	altText?: string;
}

export interface QuestionStats {
	totalAttempts: number;
	correctAttempts: number;
	averageTime: number;
	lastUsed?: string;
}

// Subject and Topic Types - Aligned with MongoDB models
export interface Subject {
	_id: string;
	id: string; // Alias for _id for compatibility
	name: string;
	description?: string;
	icon?: string;
	color: string;
	order: number;
	isActive: boolean;
	stats: SubjectStats;
	topics?: Topic[]; // Populated topics
	createdAt: string;
	updatedAt: string;
}

export interface Topic {
	_id: string;
	id: string; // Alias for _id for compatibility
	name: string;
	description?: string;
	subject: string | Subject; // ObjectId reference to Subject
	order: number;
	isActive: boolean;
	stats: TopicStats;
	createdAt: string;
	updatedAt: string;
}

export interface SubjectStats {
	totalQuestions: number;
	approvedQuestions: number;
	totalTests: number;
	averageScore: number;
}

export interface TopicStats {
	totalQuestions: number;
	approvedQuestions: number;
	totalTests: number;
	averageScore: number;
}

// Admin Types
export interface AdminDashboard {
	totalUsers: number;
	activeUsers: number;
	totalTests: number;
	completedTests: number;
	totalQuestions: number;
	approvedQuestions: number;
	recentActivity: ActivityItem[];
	systemStats: SystemStats;
}

export interface ActivityItem {
	_id: string;
	type:
		| "user_registration"
		| "test_completed"
		| "question_created"
		| "user_login";
	description: string;
	userId?: string;
	userName?: string;
	timestamp: string;
	metadata?: unknown;
}

export interface SystemStats {
	uptime: number;
	memoryUsage: number;
	cpuUsage: number;
	databaseConnections: number;
	activeTests: number;
}

// Analytics Types
export interface Analytics {
	period: string;
	userGrowth: UserGrowthData[];
	testPerformance: TestPerformanceData[];
	questionStats: QuestionStatsData[];
	revenue?: RevenueData[];
}

export interface UserGrowthData {
	date: string;
	newUsers: number;
	totalUsers: number;
	activeUsers: number;
}

export interface TestPerformanceData {
	date: string;
	totalTests: number;
	completedTests: number;
	averageScore: number;
	averageTime: number;
}

export interface QuestionStatsData {
	subject: string;
	totalQuestions: number;
	approvedQuestions: number;
	averageAccuracy: number;
	totalAttempts: number;
}

export interface RevenueData {
	date: string;
	revenue: number;
	subscriptions: number;
	churnRate: number;
}

// Request/Response Types for API calls
export interface LoginRequest {
	email: string;
	password: string;
}

export interface RegisterRequest {
	email: string;
	password: string;
	fullName: string;
}

export interface ChangePasswordRequest {
	currentPassword: string;
	newPassword: string;
}

export interface UpdateProfileRequest {
	fullName?: string;
	avatar?: string;
}

export interface CreateTestRequest {
	templateId: string;
	customSettings?: {
		timeLimit?: number;
		questionCount?: number;
	};
}

export interface SubmitAnswerRequest {
	questionId: string;
	selectedOptionId: string;
	timeSpent?: number;
	notes?: string;
}

export interface NavigateQuestionRequest {
	questionIndex: number;
}

export interface SearchQuestionsRequest {
	q?: string;
	subject?: string;
	topic?: string;
	difficulty?: string;
	page?: number;
	limit?: number;
}

export interface SearchTemplatesRequest {
	type?: string;
	subjects?: string[];
	difficulty?: string;
	page?: number;
	limit?: number;
	search?: string;
}

// Health Check Types
export interface HealthCheck {
	status: "healthy" | "unhealthy" | "degraded";
	timestamp: string;
	environment: string;
	version?: string;
	uptime?: number;
}

// Additional utility types for better type safety
export interface BaseEntity {
	_id: string;
	createdAt: string;
	updatedAt: string;
}

export interface PaginationResult<T> {
	data: T[];
	pagination: {
		current: number;
		pages: number;
		total: number;
		limit: number;
	};
}

// Error handling types
export interface ErrorBoundaryState {
	hasError: boolean;
	error?: Error;
	errorInfo?: unknown;
}

// Form validation types
export interface ValidationRule {
	required?: boolean;
	minLength?: number;
	maxLength?: number;
	pattern?: RegExp;
	message?: string;
}

export interface FormField {
	name: string;
	label: string;
	type: string;
	placeholder?: string;
	validation?: ValidationRule;
}

export interface FormState {
	values: Record<string, unknown>;
	errors: Record<string, string>;
	isSubmitting: boolean;
	isValid: boolean;
}

// Component prop types
export interface BaseComponentProps {
	className?: string;
	children?: React.ReactNode;
}

export interface LoadingProps {
	isLoading: boolean;
	text?: string;
	size?: "sm" | "md" | "lg";
}

export interface ButtonProps extends BaseComponentProps {
	variant?: "primary" | "secondary" | "danger" | "ghost";
	size?: "sm" | "md" | "lg";
	disabled?: boolean;
	loading?: boolean;
	onClick?: () => void;
	type?: "button" | "submit" | "reset";
}

export interface ModalProps extends BaseComponentProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	size?: "sm" | "md" | "lg" | "xl";
}

export interface DetailedHealthCheck extends HealthCheck {
	database: {
		status: "connected" | "disconnected" | "error";
		responseTime?: number;
		lastCheck?: string;
	};
	memory: {
		used: number;
		total: number;
		percentage: number;
	};
	cpu: {
		usage: number;
		loadAverage: number[];
	};
	disk: {
		used: number;
		total: number;
		percentage: number;
	};
	services: {
		name: string;
		status: "up" | "down" | "degraded";
		responseTime?: number;
		lastCheck?: string;
	}[];
}

// Missing exports that are causing TypeScript errors
export interface AdminAuditLogEntry {
	id: string;
	userId: string;
	action: string;
	resource: string;
	resourceId: string;
	details: Record<string, unknown>;
	ipAddress: string;
	userAgent: string;
	timestamp: string;
}

export interface SystemSettingData {
	id: string;
	key: string;
	value: unknown;
	type: "string" | "number" | "boolean" | "object" | "array";
	category: string;
	description: string;
	isEditable: boolean;
	createdAt: string;
	updatedAt: string;
}

export interface ContentItem {
	id: string;
	title: string;
	content: string;
	author_id: string;
	content_type:
		| "announcement"
		| "help"
		| "policy"
		| "guide"
		| "faq"
		| "tutorial";
	status: "draft" | "published" | "archived";
	visibility: "public" | "private" | "admin_only";
	metadata: Record<string, unknown>;
	tags: string[];
	view_count: number;
	created_at: string;
	updated_at: string;
	attachments: ContentAttachment[];
}

export interface ContentAttachment {
	id: string;
	filename: string;
	originalName: string;
	mimeType: string;
	size: number;
	url: string;
	uploadedAt: string;
}

export interface ContentUploadResult {
	success: boolean;
	attachment?: ContentAttachment;
	error?: string;
}

export interface QuestionWithOptions {
	_id: string;
	prompt: string;
	explanation?: string;
	difficulty: "easy" | "medium" | "hard";
	subject: string | Subject;
	topic: string | Topic;
	options: QuestionOption[];
	media?: QuestionMedia;
	tags: string[];
	reviewStatus: "pending" | "approved" | "rejected" | "needs_revision";
	reviewedBy?: string | User;
	reviewedAt?: string;
	reviewNotes?: string;
	stats: QuestionStats;
	isActive: boolean;
	createdBy: string | User;
	createdAt: string;
	updatedAt: string;
}

export interface SubjectHierarchy {
	_id: string;
	id: string; // Alias for _id for compatibility
	name: string;
	description?: string;
	icon?: string;
	topics: TopicHierarchy[];
	question_count?: number; // Add for compatibility
}

export interface TopicHierarchy {
	_id: string;
	id: string; // Alias for _id for compatibility
	name: string;
	description?: string;
	subjectId: string;
	questionCount: number;
}

export interface TestTemplate {
	_id: string;
	id: string; // Alias for _id for compatibility
	name: string;
	description?: string;
	questionCount: number;
	timeLimit: number;
	passingScore: number;
	subjects: string[] | Subject[];
	topics: string[] | Topic[];
	difficulty: "easy" | "medium" | "hard" | "mixed";
	isActive: boolean;
	createdBy: string | User;
	createdAt: string;
	updatedAt: string;
	// Additional fields for compatibility
	duration_minutes?: number; // Alias for timeLimit
	total_questions?: number; // Alias for questionCount
	is_active?: boolean; // Alias for isActive
	created_at?: string; // Alias for createdAt
}

export interface TestProgress {
	test_instance_id: string;
	status: "in_progress" | "completed" | "abandoned" | "paused";
	progress_percentage: number;
	questions_answered: number;
	total_questions: number;
	time_elapsed: number;
	time_remaining: number;
	accuracy?: number;
}

// Missing types that are used across the codebase
export interface Notification {
	_id: string;
	id: string;
	userId: string;
	title: string;
	message: string;
	type: string;
	category: string;
	isRead: boolean;
	actionUrl?: string;
	actionText?: string;
	metadata?: Record<string, unknown>;
	createdAt: string;
	updatedAt: string;
}

export interface AuditLogEntry {
	_id: string;
	id: string;
	userId: string;
	action: string;
	resource: string;
	resourceId: string;
	details: Record<string, unknown>;
	ipAddress: string;
	userAgent: string;
	timestamp: string;
	severity?: string;
	status?: string;
}

export interface SystemSetting {
	_id: string;
	id: string;
	key: string;
	value: unknown;
	type: "string" | "number" | "boolean" | "object" | "array";
	category: string;
	description: string;
	isEditable: boolean;
	isPublic?: boolean;
	validation?: unknown;
	createdAt: string;
	updatedAt: string;
}
