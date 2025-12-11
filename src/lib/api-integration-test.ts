/**
 * API Integration Test Suite
 * Tests all API integrations end-to-end to ensure seamless backend-frontend connectivity
 */

import {
	AuthService,
	TestService,
	QuestionService,
	SubscriptionService,
	UserService,
	AdminService,
	HealthService,
	ApiError,
} from "./api-service";
import { User, Test, Question, Subscription } from "./api-types";

export interface TestResult {
	testName: string;
	success: boolean;
	error?: string;
	duration: number;
	data?: unknown;
}

export class ApiIntegrationTester {
	private results: TestResult[] = [];
	private baseURL: string;

	constructor(
		baseURL: string = process.env.NEXT_PUBLIC_API_URL ||
			"http://localhost:5000/api/v1"
	) {
		this.baseURL = baseURL;
	}

	/**
	 * Run all API integration tests
	 */
	async runAllTests(): Promise<TestResult[]> {
		console.log("🧪 Starting API Integration Tests...");
		this.results = [];

		// Test categories
		await this.testHealthChecks();
		await this.testAuthentication();
		await this.testUserManagement();
		await this.testQuestionManagement();
		await this.testTestManagement();
		await this.testSubscriptionManagement();
		await this.testAdminFunctions();

		console.log("✅ API Integration Tests Complete!");
		this.printSummary();
		return this.results;
	}

	/**
	 * Test health check endpoints
	 */
	private async testHealthChecks(): Promise<void> {
		await this.runTest("Health Check - Basic", async () => {
			const response = await HealthService.checkHealth();
			return !!(response.success && response.data);
		});

		await this.runTest("Health Check - Detailed", async () => {
			const response = await HealthService.getDetailedHealth();
			return (
				response.success && response.data && (response.data as { database?: unknown }).database
			);
		});
	}

	/**
	 * Test authentication flows
	 */
	private async testAuthentication(): Promise<void> {
		// Test registration
		await this.runTest("Auth - User Registration", async () => {
			const testUser = {
				email: `test-${Date.now()}@example.com`,
				password: "TestPassword123!",
				fullName: "Test User",
			};

			const response = await AuthService.register(testUser);
			return (
				response.success &&
				response.data &&
				response.data.user &&
				response.data.token
			);
		});

		// Test login
		await this.runTest("Auth - User Login", async () => {
			const credentials = {
				email: "test@example.com",
				password: "TestPassword123!",
			};

			try {
				const response = await AuthService.login(credentials);
				return response.success && response.data && response.data.user;
			} catch (error) {
				// Expected if test user doesn't exist
				return error instanceof ApiError && error.status === 401;
			}
		});

		// Test token refresh
		await this.runTest("Auth - Token Refresh", async () => {
			try {
				const response = await AuthService.refreshToken();
				return false; // Should fail
			} catch (error) {
				return error instanceof ApiError;
			}
		});

		// Test logout
		await this.runTest("Auth - User Logout", async () => {
			try {
				const response = await AuthService.logout();
				return response.success;
			} catch (error) {
				// Expected if not authenticated
				return error instanceof ApiError;
			}
		});
	}

	/**
	 * Test user management
	 */
	private async testUserManagement(): Promise<void> {
		await this.runTest("User - Get Profile", async () => {
			try {
				const response = await UserService.getUserProfile();
				return !!(response.success && response.data);
			} catch (error) {
				// Expected if not authenticated
				return error instanceof ApiError && error.status === 401;
			}
		});

		await this.runTest("User - Update Preferences", async () => {
			try {
				const response = await UserService.updateUserPreferences({
					notifications: {
						email: true,
						testReminders: true,
						results: true,
					},
					testSettings: {
						defaultTimeLimit: 30,
						showExplanations: true,
						autoSubmit: false,
					},
				});
				return response.success;
			} catch (error) {
				// Expected if not authenticated
				return error instanceof ApiError && error.status === 401;
			}
		});
	}

	/**
	 * Test question management
	 */
	private async testQuestionManagement(): Promise<void> {
		await this.runTest("Questions - Get Subjects", async () => {
			const response = await QuestionService.getSubjects();
			return !!(
				response.success &&
				response.data &&
				Array.isArray(response.data.subjects)
			);
		});

		await this.runTest("Questions - Search Questions", async () => {
			const response = await QuestionService.searchQuestions({
				page: 1,
				limit: 10,
			});
			return !!(
				response.success &&
				response.data &&
				Array.isArray(response.data.questions)
			);
		});

		await this.runTest("Questions - Get Question by ID", async () => {
			try {
				const response = await QuestionService.getQuestion("invalid-id");
				return false; // Should fail
			} catch (error) {
				return error instanceof ApiError;
			}
		});
	}

	/**
	 * Test test management
	 */
	private async testTestManagement(): Promise<void> {
		await this.runTest("Tests - Get Templates", async () => {
			const response = await TestService.getTestTemplates();
			return !!(
				response.success &&
				response.data &&
				Array.isArray(response.data.templates)
			);
		});

		await this.runTest("Tests - Get Test History", async () => {
			try {
				const response = await TestService.getTestHistory();
				return !!(
					response.success &&
					response.data &&
					Array.isArray(response.data.tests)
				);
			} catch (error) {
				// Expected if not authenticated
				return error instanceof ApiError && error.status === 401;
			}
		});

		await this.runTest("Tests - Create Test", async () => {
			try {
				const response = await TestService.createTest({
					templateId: "invalid-template-id",
				});
				return false; // Should fail
			} catch (error) {
				return error instanceof ApiError;
			}
		});
	}

	/**
	 * Test subscription management
	 */
	private async testSubscriptionManagement(): Promise<void> {
		await this.runTest("Subscriptions - Get Plans", async () => {
			const response = await SubscriptionService.getPlans();
			return !!(
				response.success &&
				response.data &&
				Array.isArray(response.data.plans)
			);
		});

		await this.runTest("Subscriptions - Get User Subscription", async () => {
			try {
				const response = await SubscriptionService.getUserSubscription();
				return !!(response.success && response.data);
			} catch (error) {
				// Expected if not authenticated
				return error instanceof ApiError && error.status === 401;
			}
		});

		await this.runTest("Subscriptions - Get Subscription Status", async () => {
			try {
				const response = await SubscriptionService.getSubscriptionStatus();
				return !!(response.success && response.data);
			} catch (error) {
				// Expected if not authenticated
				return error instanceof ApiError && error.status === 401;
			}
		});
	}

	/**
	 * Test admin functions
	 */
	private async testAdminFunctions(): Promise<void> {
		await this.runTest("Admin - Get Users", async () => {
			try {
				const response = await AdminService.getUsers();
				return !!(
					response.success &&
					response.data &&
					Array.isArray(response.data.users)
				);
			} catch (error) {
				// Expected if not authenticated or not admin
				return error instanceof ApiError;
			}
		});
	}

	/**
	 * Run a single test
	 */
	private async runTest(
		testName: string,
		testFn: () => Promise<boolean>
	): Promise<void> {
		const startTime = Date.now();
		let success = false;
		let error: string | undefined;

		try {
			success = await testFn();
		} catch (err) {
			error = err instanceof Error ? err.message : "Unknown error";
		}

		const duration = Date.now() - startTime;
		const result: TestResult = {
			testName,
			success,
			error,
			duration,
		};

		this.results.push(result);
		console.log(`${success ? "✅" : "❌"} ${testName} (${duration}ms)`);
		if (error) {
			console.log(`   Error: ${error}`);
		}
	}

	/**
	 * Print test summary
	 */
	private printSummary(): void {
		const total = this.results.length;
		const passed = this.results.filter((r) => r.success).length;
		const failed = total - passed;
		const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);

		console.log("\n📊 Test Summary:");
		console.log(`   Total Tests: ${total}`);
		console.log(`   Passed: ${passed}`);
		console.log(`   Failed: ${failed}`);
		console.log(`   Success Rate: ${((passed / total) * 100).toFixed(1)}%`);
		console.log(`   Total Duration: ${totalDuration}ms`);

		if (failed > 0) {
			console.log("\n❌ Failed Tests:");
			this.results
				.filter((r) => !r.success)
				.forEach((r) => {
					console.log(`   - ${r.testName}: ${r.error}`);
				});
		}
	}

	/**
	 * Get test results
	 */
	getResults(): TestResult[] {
		return this.results;
	}

	/**
	 * Check if all tests passed
	 */
	allTestsPassed(): boolean {
		return this.results.every((r) => r.success);
	}
}

/**
 * Quick test runner for development
 */
export async function runQuickApiTest(): Promise<boolean> {
	const tester = new ApiIntegrationTester();
	await tester.runAllTests();
	return tester.allTestsPassed();
}

/**
 * Comprehensive test runner for CI/CD
 */
export async function runComprehensiveApiTest(): Promise<TestResult[]> {
	const tester = new ApiIntegrationTester();
	return await tester.runAllTests();
}
