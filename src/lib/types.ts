/**
 * Type Definitions for Aviation Prep Platform
 *
 * This file contains all the type definitions, interfaces, and utility types
 * used throughout the application. It provides type safety and consistency
 * across all components and services.
 */

// ============================================================================
// COMMON INTERFACE PATTERNS
// ============================================================================

/**
 * Base interface for all entities
 */
export interface BaseEntity {
	id: string;
	created_at?: string;
	updated_at?: string;
}

/**
 * Pagination interface for list operations
 */
export interface PaginationParams {
	page?: number;
	limit?: number;
	offset?: number;
}

export interface PaginationResult<T> {
	data: T[];
	total: number;
	page: number;
	totalPages: number;
	hasNext: boolean;
	hasPrev: boolean;
}

/**
 * Filter interface for search operations
 */
export interface BaseFilters {
	search?: string;
	sortBy?: string;
	sortOrder?: "asc" | "desc";
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T = unknown> {
	success: boolean;
	data?: T;
	error?: string;
	message?: string;
	code?: string;
}

/**
 * Loading state interface
 */
export interface LoadingState {
	loading: boolean;
	error: string | null;
	data: unknown | null;
}

// ============================================================================
// ERROR HANDLING TYPES
// ============================================================================

/**
 * Error severity levels
 */
export type ErrorSeverity = "low" | "medium" | "high" | "critical";

/**
 * Error types for categorization
 */
export type ErrorType =
	| "validation_error"
	| "database_error"
	| "network_error"
	| "authentication_error"
	| "authorization_error"
	| "not_found_error"
	| "rate_limit_error"
	| "server_error"
	| "unknown_error";

/**
 * Error context for debugging
 */
export interface ErrorContext {
	function_name?: string;
	user_id?: string;
	request_id?: string;
	timestamp?: string;
	[key: string]: unknown;
}

/**
 * Error information structure
 */
export interface ErrorInfo {
	type: ErrorType;
	message: string;
	severity: ErrorSeverity;
	context?: ErrorContext;
	stack?: string;
	code?: string;
}

/**
 * Error boundary state
 */
export interface ErrorBoundaryState {
	hasError: boolean;
	error?: Error;
	errorInfo?: ErrorInfo;
}

// ============================================================================
// FORM AND COMPONENT UTILITY TYPES
// ============================================================================

/**
 * Form field validation rules
 */
export interface ValidationRule {
	required?: boolean;
	minLength?: number;
	maxLength?: number;
	pattern?: RegExp;
	custom?: (value: unknown) => boolean | string;
}

/**
 * Form field configuration
 */
export interface FormField {
	name: string;
	label: string;
	type:
		| "text"
		| "email"
		| "password"
		| "number"
		| "select"
		| "textarea"
		| "checkbox"
		| "radio";
	placeholder?: string;
	validation?: ValidationRule;
	options?: Array<{ value: string; label: string }>;
	disabled?: boolean;
	defaultValue?: unknown;
}

/**
 * Form state interface
 */
export interface FormState<T = Record<string, unknown>> {
	values: T;
	errors: Partial<Record<keyof T, string>>;
	touched: Partial<Record<keyof T, boolean>>;
	isSubmitting: boolean;
	isValid: boolean;
}

/**
 * Component props with common patterns
 */
export interface BaseComponentProps {
	className?: string;
	id?: string;
	"data-testid"?: string;
	children?: React.ReactNode;
}

/**
 * Loading component props
 */
export interface LoadingProps extends BaseComponentProps {
	size?: "sm" | "md" | "lg";
	text?: string;
	fullScreen?: boolean;
}

/**
 * Button component props
 */
export interface ButtonProps extends BaseComponentProps {
	variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
	size?: "sm" | "md" | "lg";
	disabled?: boolean;
	loading?: boolean;
	onClick?: () => void;
	type?: "button" | "submit" | "reset";
}

/**
 * Modal component props
 */
export interface ModalProps extends BaseComponentProps {
	isOpen: boolean;
	onClose: () => void;
	title?: string;
	size?: "sm" | "md" | "lg" | "xl";
	closeOnOverlayClick?: boolean;
	closeOnEscape?: boolean;
}

// ============================================================================
// APPLICATION SPECIFIC TYPES
// ============================================================================

/**
 * User profile interface
 */
export interface UserProfile extends BaseEntity {
	user_id: string;
	full_name: string | null;
	email: string;
	role: "student" | "instructor" | "admin";
	avatar_url?: string | null;
	email_notifications?: boolean;
	sms_notifications?: boolean;
	email_verified?: boolean;
	phone_verified?: boolean;
}

/**
 * Question interface
 */
export interface Question extends BaseEntity {
	prompt: string;
	explanation: string | null;
	difficulty: "easy" | "medium" | "hard";
	subject_id: string;
	topic_id: string;
	review_status: "pending" | "approved" | "rejected";
}

/**
 * Question option interface
 */
export interface QuestionOption extends BaseEntity {
	question_id: string;
	option_text: string;
	is_correct: boolean;
	explanation: string | null;
	option_order: number;
	option_letter: "A" | "B" | "C" | "D";
}

/**
 * Question with options
 */
export interface QuestionWithOptions extends Question {
	options: QuestionOption[];
	subject?: Subject;
	topic?: Topic;
}

/**
 * Subject interface
 */
export interface Subject extends BaseEntity {
	name: string;
	description: string | null;
	icon?: string | null;
	topics?: Topic[];
}

/**
 * Topic interface
 */
export interface Topic extends BaseEntity {
	subject_id: string;
	name: string;
	description: string | null;
	subject?: Subject;
}

/**
 * Test template interface
 */
export interface TestTemplate extends BaseEntity {
	name: string;
	description: string | null;
	question_count: number;
	time_limit_minutes: number;
	passing_score: number;
	is_active: boolean;
	created_by: string;
}

/**
 * Test instance interface - matches backend model
 */
export interface TestInstance extends BaseEntity {
	user: string;
	template: string;
	status: "in_progress" | "completed" | "abandoned" | "expired";
	startedAt: string;
	completedAt: string | null;
	timeLimit: number;
	timeRemaining: number;
	currentQuestionIndex: number;
	questions: string[];
	answers: TestAnswer[];
	results?: TestResults;
	settings: {
		allowReview: boolean;
		showExplanations: boolean;
		randomizeQuestions: boolean;
		randomizeOptions: boolean;
	};
}

/**
 * Test answer interface - matches backend model
 */
export interface TestAnswer extends BaseEntity {
	question: string;
	selectedOptionId: string | null;
	selectedOptionText: string | null;
	isCorrect: boolean;
	timeSpent: number;
	answeredAt: string | null;
	notes: string;
}

/**
 * Test session interface - matches backend response
 */
export interface TestSession {
	test: TestInstance;
	questions: QuestionWithOptions[];
	answers: TestAnswer[];
	currentQuestionIndex: number;
}

/**
 * Subject-wise score interface
 */
export interface SubjectWiseScore {
	subject: string;
	correctAnswers: number;
	totalQuestions: number;
	accuracy: number;
}

/**
 * Test results interface - matches backend model
 */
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

/**
 * Test results with details
 */
export interface TestResultsWithDetails extends TestResults {
	test: TestInstance;
	questions: QuestionWithOptions[];
	answers: TestAnswer[];
}

/**
 * Question filters interface
 */
export interface QuestionFilters {
	subject_ids?: string[];
	topic_ids?: string[];
	difficulty_levels?: string[];
	exclude_answered?: boolean;
	user_id?: string;
	page?: number;
	limit?: number;
	subject_id?: string;
	topic_id?: string;
	difficulty?: "easy" | "medium" | "hard";
	review_status?: "pending" | "approved" | "rejected";
	search?: string;
	includeOptions?: boolean;
}

/**
 * Test configuration interface
 */
export interface TestConfiguration {
	template_id?: string;
	question_count: number;
	time_limit_minutes: number;
	subject_ids?: string[];
	topic_ids?: string[];
	difficulty?: "easy" | "medium" | "hard";
}

/**
 * Submit answer data interface
 */
export interface SubmitAnswerData {
	testId: string;
	questionId: string;
	selectedOptionId: string;
	timeSpent: number;
}

/**
 * Test progress interface
 */
export interface TestProgress {
	test_instance_id: string;
	status: "in_progress" | "completed" | "abandoned";
	progress_percentage: number;
	questions_answered: number;
	total_questions: number;
	time_elapsed: number;
	time_remaining: number;
}

/**
 * User progress interface
 */
export interface UserProgress {
	user_id: string;
	total_questions_attempted: number;
	total_correct_answers: number;
	overall_accuracy: number;
	tests_completed: number;
	current_streak: number;
	longest_streak: number;
}

/**
 * Dashboard data interface
 */
export interface DashboardData {
	user: UserProfile;
	stats: {
		total_tests: number;
		completed_tests: number;
		average_accuracy: number;
		best_score: number;
	};
	recent_tests: TestInstance[];
	recommendations: string[];
}

// ============================================================================
// UTILITY TYPE HELPERS
// ============================================================================

/**
 * Make all properties optional except specified ones
 */
export type PartialExcept<T, K extends keyof T> = Partial<T> & Pick<T, K>;

/**
 * Make all properties required except specified ones
 */
export type RequiredExcept<T, K extends keyof T> = Required<T> &
	Partial<Pick<T, K>>;

/**
 * Extract keys from an object type
 */
export type KeysOf<T> = keyof T;

/**
 * Extract values from an object type
 */
export type ValuesOf<T> = T[keyof T];

/**
 * Deep partial type
 */
export type DeepPartial<T> = {
	[P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

/**
 * Deep required type
 */
export type DeepRequired<T> = {
	[P in keyof T]-?: T[P] extends object ? DeepRequired<T[P]> : T[P];
};

/**
 * Nullable type
 */
export type Nullable<T> = T | null;

/**
 * Optional type
 */
export type Optional<T> = T | undefined;

/**
 * Union type for common string literals
 */
export type StringLiteral<T> = T extends string ? T : never;

// ============================================================================
// REACT SPECIFIC TYPES
// ============================================================================

/**
 * React component with props
 */
export type Component<P = Record<string, unknown>> = React.ComponentType<P>;

/**
 * React component with children
 */
export type ComponentWithChildren<P = Record<string, unknown>> =
	React.ComponentType<P & { children?: React.ReactNode }>;

/**
 * React component with ref
 */
export type ComponentWithRef<
	P = Record<string, unknown>,
	R = unknown
> = React.ForwardRefExoticComponent<P & React.RefAttributes<R>>;

/**
 * Event handler types
 */
export type ChangeHandler = (
	event: React.ChangeEvent<
		HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
	>
) => void;
export type ClickHandler = (event: React.MouseEvent<HTMLElement>) => void;
export type SubmitHandler = (event: React.FormEvent<HTMLFormElement>) => void;
