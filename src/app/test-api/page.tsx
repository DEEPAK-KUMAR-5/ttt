"use client";

import { useState } from "react";
import {
	runQuickApiTest,
	runComprehensiveApiTest,
	TestResult,
} from "@/lib/api-integration-test";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, Play } from "lucide-react";

export default function TestApiPage() {
	const [isRunning, setIsRunning] = useState(false);
	const [results, setResults] = useState<TestResult[]>([]);
	const [isComprehensive, setIsComprehensive] = useState(false);

	const runTests = async () => {
		setIsRunning(true);
		setResults([]);

		try {
			if (isComprehensive) {
				const testResults = await runComprehensiveApiTest();
				setResults(testResults);
			} else {
				const success = await runQuickApiTest();
				// For quick test, we don't get detailed results
				setResults([
					{
						testName: "Quick API Test",
						success,
						duration: 0,
					},
				]);
			}
		} catch (error) {
			console.error("Test execution failed:", error);
			setResults([
				{
					testName: "Test Execution",
					success: false,
					error: error instanceof Error ? error.message : "Unknown error",
					duration: 0,
				},
			]);
		} finally {
			setIsRunning(false);
		}
	};

	const getStatusIcon = (success: boolean) => {
		return success ? (
			<CheckCircle className='h-4 w-4 text-green-500' />
		) : (
			<XCircle className='h-4 w-4 text-red-500' />
		);
	};

	const getStatusBadge = (success: boolean) => {
		return (
			<Badge variant={success ? "default" : "destructive"}>
				{success ? "Passed" : "Failed"}
			</Badge>
		);
	};

	const totalTests = results.length;
	const passedTests = results.filter((r) => r.success).length;
	const failedTests = totalTests - passedTests;
	const successRate = totalTests > 0 ? (passedTests / totalTests) * 100 : 0;

	return (
		<div className='container mx-auto p-6 space-y-6'>
			<div className='flex items-center justify-between'>
				<div>
					<h1 className='text-3xl font-bold'>API Integration Tests</h1>
					<p className='text-muted-foreground'>
						Test all API integrations end-to-end to ensure seamless
						backend-frontend connectivity
					</p>
				</div>
				<div className='flex items-center space-x-4'>
					<label className='flex items-center space-x-2'>
						<input
							type='checkbox'
							checked={isComprehensive}
							onChange={(e) => setIsComprehensive(e.target.checked)}
							className='rounded'
						/>
						<span className='text-sm'>Comprehensive Test</span>
					</label>
					<Button
						onClick={runTests}
						disabled={isRunning}
						className='flex items-center space-x-2'
					>
						{isRunning ? (
							<Clock className='h-4 w-4 animate-spin' />
						) : (
							<Play className='h-4 w-4' />
						)}
						<span>{isRunning ? "Running..." : "Run Tests"}</span>
					</Button>
				</div>
			</div>

			{/* Summary Cards */}
			{results.length > 0 && (
				<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
					<Card>
						<CardHeader className='pb-2'>
							<CardTitle className='text-sm font-medium'>Total Tests</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='text-2xl font-bold'>{totalTests}</div>
						</CardContent>
					</Card>
					<Card>
						<CardHeader className='pb-2'>
							<CardTitle className='text-sm font-medium'>Passed</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='text-2xl font-bold text-green-600'>
								{passedTests}
							</div>
						</CardContent>
					</Card>
					<Card>
						<CardHeader className='pb-2'>
							<CardTitle className='text-sm font-medium'>Failed</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='text-2xl font-bold text-red-600'>
								{failedTests}
							</div>
						</CardContent>
					</Card>
					<Card>
						<CardHeader className='pb-2'>
							<CardTitle className='text-sm font-medium'>
								Success Rate
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='text-2xl font-bold'>
								{successRate.toFixed(1)}%
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Test Results */}
			{results.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle>Test Results</CardTitle>
						<CardDescription>
							Detailed results for each API integration test
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className='space-y-4'>
							{results.map((result, index) => (
								<div
									key={index}
									className='flex items-center justify-between p-4 border rounded-lg'
								>
									<div className='flex items-center space-x-3'>
										{getStatusIcon(result.success)}
										<div>
											<div className='font-medium'>{result.testName}</div>
											{result.error && (
												<div className='text-sm text-red-600'>
													{result.error}
												</div>
											)}
										</div>
									</div>
									<div className='flex items-center space-x-2'>
										<span className='text-sm text-muted-foreground'>
											{result.duration}ms
										</span>
										{getStatusBadge(result.success)}
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Instructions */}
			<Card>
				<CardHeader>
					<CardTitle>Test Instructions</CardTitle>
				</CardHeader>
				<CardContent className='space-y-2'>
					<p>
						<strong>Quick Test:</strong> Runs basic connectivity tests to verify
						API endpoints are reachable.
					</p>
					<p>
						<strong>Comprehensive Test:</strong> Runs detailed tests for all API
						services including authentication, data operations, and error
						handling.
					</p>
					<p className='text-sm text-muted-foreground'>
						Note: Some tests may fail if the backend server is not running or if
						authentication is required. This is expected behavior for testing
						API connectivity.
					</p>
				</CardContent>
			</Card>
		</div>
	);
}




