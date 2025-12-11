/**
 * Configuration validation utility
 * Validates required environment variables and provides type-safe access
 */

export interface AppConfig {
	api: {
		baseUrl: string;
		timeout: number;
	};
	app: {
		name: string;
		version: string;
		environment: "development" | "production" | "test";
		siteUrl: string;
	};
}

/**
 * Validates that all required environment variables are present
 * @throws Error if any required variables are missing
 */
export function validateEnvironment(): void {
	const required = [
		"NEXT_PUBLIC_API_URL",
	];

	const missing = required.filter((key) => !process.env[key]);

	if (missing.length > 0) {
		throw new Error(
			`Missing required environment variables: ${missing.join(", ")}\n` +
				"Please check your .env file and ensure all required variables are set."
		);
	}
}

/**
 * Gets the application configuration with validation
 * @returns AppConfig object with validated values
 */
export function getConfig(): AppConfig {
	// Validate environment variables
	validateEnvironment();

	return {
		api: {
			baseUrl: process.env.NEXT_PUBLIC_API_URL!,
			timeout: 30000,
		},
		app: {
			name: process.env.NEXT_PUBLIC_APP_NAME || "AltitudePrep",
			version: process.env.NEXT_PUBLIC_APP_VERSION || "1.0.0",
			environment:
				(process.env.NODE_ENV as AppConfig["app"]["environment"]) ||
				"development",
			siteUrl: getSiteUrl(),
		},
	};
}

/**
 * Checks if the application is running in development mode
 */
export function isDevelopment(): boolean {
	return process.env.NODE_ENV === "development";
}

/**
 * Checks if the application is running in production mode
 */
export function isProduction(): boolean {
	return process.env.NODE_ENV === "production";
}

/**
 * Gets a configuration value with a fallback
 * @param key - Environment variable key
 * @param fallback - Fallback value if not set
 * @returns The environment variable value or fallback
 */
export function getEnvVar(key: string, fallback?: string): string {
	const value = process.env[key];
	if (!value && fallback === undefined) {
		throw new Error(`Environment variable ${key} is required but not set`);
	}
	return value || fallback!;
}

/**
 * Gets the current site URL for redirects
 * Uses environment variable if available, otherwise falls back to window.location.origin
 */
export function getSiteUrl(): string {
	// Priority order for site URL:
	// 1. NEXT_PUBLIC_SITE_URL environment variable
	// 2. VERCEL_URL (automatically set by Vercel)
	// 3. Hardcoded fallback
	// 4. Client-side fallback to window.location.origin

	if (process.env.NEXT_PUBLIC_SITE_URL) {
		// Remove trailing slash if present
		return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
	}

	if (process.env.VERCEL_URL) {
		return `https://${process.env.VERCEL_URL}`;
	}

	// In client-side, use window.location.origin
	if (typeof window !== "undefined") {
		return window.location.origin;
	}

	// Final fallback
	return "https://altitude-prep.vercel.app";
}

/**
 * Gets the auth callback URL
 */
export function getAuthCallbackUrl(): string {
	return `${getSiteUrl()}/auth/callback`;
}

/**
 * Gets the base API URL
 */
export function getApiUrl(): string {
	return `${getSiteUrl()}/api`;
}

/**
 * Validates API configuration for production deployment
 */
export function validateApiConfig(): void {
	if (isProduction()) {
		const apiUrl = process.env.NEXT_PUBLIC_API_URL;

		if (!apiUrl) {
			console.error("❌ API configuration missing in production!");
			console.error("Required environment variables:");
			console.error("- NEXT_PUBLIC_API_URL");
			console.error("Please check your Vercel environment variables.");
		} else {
			console.log("✅ API configuration validated for production");
		}
	}
}
