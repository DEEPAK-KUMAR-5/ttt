/**
 * Centralized error handling service
 * Provides consistent error handling patterns across the application
 */

export interface ErrorInfo {
	code: string;
	message: string;
	statusCode: number;
	details?: Record<string, unknown>;
	timestamp: string;
	userId?: string;
}

export class AppError extends Error {
	public readonly code: string;
	public readonly statusCode: number;
	public readonly details?: Record<string, unknown>;
	public readonly timestamp: string;

	constructor(
		message: string,
		code: string,
		statusCode: number = 500,
		details?: Record<string, unknown>
	) {
		super(message);
		this.name = "AppError";
		this.code = code;
		this.statusCode = statusCode;
		this.details = details;
		this.timestamp = new Date().toISOString();
	}

	toJSON(): ErrorInfo {
		return {
			code: this.code,
			message: this.message,
			statusCode: this.statusCode,
			details: this.details,
			timestamp: this.timestamp,
		};
	}
}

export class ValidationError extends AppError {
	constructor(message: string, details?: Record<string, unknown>) {
		super(message, "VALIDATION_ERROR", 400, details);
		this.name = "ValidationError";
	}
}

export class AuthenticationError extends AppError {
	constructor(message: string = "Authentication required") {
		super(message, "AUTHENTICATION_ERROR", 401);
		this.name = "AuthenticationError";
	}
}

export class AuthorizationError extends AppError {
	constructor(message: string = "Insufficient permissions") {
		super(message, "AUTHORIZATION_ERROR", 403);
		this.name = "AuthorizationError";
	}
}

export class NotFoundError extends AppError {
	constructor(resource: string) {
		super(`${resource} not found`, "NOT_FOUND_ERROR", 404);
		this.name = "NotFoundError";
	}
}

export class DatabaseError extends AppError {
	constructor(message: string, details?: Record<string, unknown>) {
		super(message, "DATABASE_ERROR", 500, details);
		this.name = "DatabaseError";
	}
}

/**
 * Handles and normalizes errors from various sources
 * @param error - The error to handle
 * @returns Normalized AppError instance
 */
export function handleError(error: unknown): AppError {
	// If it's already an AppError, return it
	if (error instanceof AppError) {
		return error;
	}

	// Handle API errors
	if (error && typeof error === "object" && "message" in error) {
		const apiError = error as {
			message: string;
			code?: string;
			details?: string;
		};

		// Check for common API error patterns
		if (apiError.code === "NOT_FOUND") {
			return new NotFoundError("Resource");
		}

		if (apiError.code === "FORBIDDEN") {
			return new AuthorizationError("Access denied");
		}

		if (apiError.message) {
			return new AppError(apiError.message, "API_ERROR", 500, {
				originalError: apiError,
			});
		}
	}

	// Handle network errors
	if (error instanceof TypeError && error.message.includes("fetch")) {
		return new AppError("Network error occurred", "NETWORK_ERROR", 503, {
			originalError: error.message,
		});
	}

	// Handle unknown errors
	console.error("Unhandled error:", error);
	return new AppError("An unexpected error occurred", "UNKNOWN_ERROR", 500, {
		originalError: error,
	});
}

/**
 * Logs an error with additional context
 * @param error - The error to log
 * @param context - Additional context information
 */
export function logError(
	error: AppError,
	context?: Record<string, unknown>
): void {
	const errorLog = {
		...error.toJSON(),
		context,
		stack: error.stack,
	};

	// In development, log to console
	if (process.env.NODE_ENV === "development") {
		console.error("Error logged:", errorLog);
	}

	// In production, you would send to a logging service
	// Example: sendToLoggingService(errorLog);
}

/**
 * Creates a user-friendly error message
 * @param error - The error to convert
 * @returns User-friendly error message
 */
export function getUserFriendlyMessage(error: AppError): string {
	const messages: Record<string, string> = {
		VALIDATION_ERROR: "Please check your input and try again.",
		AUTHENTICATION_ERROR: "Please sign in to continue.",
		AUTHORIZATION_ERROR: "You don't have permission to perform this action.",
		NOT_FOUND_ERROR: "The requested resource was not found.",
		DATABASE_ERROR: "A database error occurred. Please try again later.",
		NETWORK_ERROR: "Network error. Please check your connection and try again.",
		API_ERROR: "A service error occurred. Please try again later.",
		UNKNOWN_ERROR: "Something went wrong. Please try again later.",
	};

	return (
		messages[error.code] || "An unexpected error occurred. Please try again."
	);
}

/**
 * Error boundary fallback component props
 */
export interface ErrorFallbackProps {
	error: AppError;
	resetError: () => void;
}

/**
 * Default error fallback component
 * Note: This is a placeholder. The actual component is in components/error-fallback.tsx
 */
export function DefaultErrorFallback({
	error,
	resetError,
}: ErrorFallbackProps) {
	// This is a placeholder - the actual component is in components/error-fallback.tsx
	return null;
}
