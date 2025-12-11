"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useEffect, useState, useCallback } from "react";
import { AdminService } from "@/lib/api-service";
import { toast } from "sonner";

interface AnalyticsData {
	overview: {
		totalUsers: number;
		totalQuestions: number;
		totalTests: number;
		averageScore: number;
		activeUsers: number;
		newUsersThisMonth: number;
	};
	userGrowth: {
		date: string;
		users: number;
	}[];
	subjectPerformance: {
		subject: string;
		questions: number;
		averageScore: number;
		totalTests: number;
	}[];
	recentActivity: {
		user: string;
		test: string;
		score: number;
		date: string;
	}[];
	topPerformers: {
		user: string;
		averageScore: number;
		lastActive: string;
	}[];
}

export default function AnalyticsPage() {
	// const router = useRouter();
	const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
		null
	);
	const [loading, setLoading] = useState(true);
	const [timeRange, setTimeRange] = useState("30d");

	const loadAnalytics = useCallback(async () => {
		try {
			setLoading(true);

			// Calculate date range
			const endDate = new Date();
			const startDate = new Date();
			switch (timeRange) {
				case "7d":
					startDate.setDate(endDate.getDate() - 7);
					break;
				case "30d":
					startDate.setDate(endDate.getDate() - 30);
					break;
				case "90d":
					startDate.setDate(endDate.getDate() - 90);
					break;
				default:
					startDate.setDate(endDate.getDate() - 30);
			}

			// Load overview data using API service
			const [
				usersResponse,
				questionsResponse,
				testsResponse,
				testResultsResponse,
			] = await Promise.all([
				AdminService.getUsers({ page: 1, limit: 1 }),
				AdminService.getQuestions({ page: 1, limit: 1 }),
				AdminService.getTests({ page: 1, limit: 1 }),
				AdminService.getTestResults({
					startDate: startDate.toISOString(),
					endDate: endDate.toISOString(),
				}),
			]);

			const totalUsers = (usersResponse.data as { total?: number })?.total || 0;
			const totalQuestions =
				(questionsResponse.data as { total?: number })?.total || 0;
			const totalTests = (testsResponse.data as { total?: number })?.total || 0;
			const testResults =
				(testResultsResponse.data as { results?: { accuracyPercentage?: number }[] })?.results || [];

			// Calculate average score
			const averageScore = testResults?.length
				? testResults.reduce(
						(acc: number, result: { accuracyPercentage?: number }) =>
							acc + (result.accuracyPercentage || 0),
						0
				  ) / testResults.length
				: 0;

			// Mock data for demonstration - replace with actual API calls
			const mockData: AnalyticsData = {
				overview: {
					totalUsers,
					totalQuestions,
					totalTests,
					averageScore: Math.round(averageScore),
					activeUsers: Math.floor(totalUsers * 0.3), // 30% active
					newUsersThisMonth: Math.floor(totalUsers * 0.1), // 10% new this month
				},
				userGrowth: generateMockUserGrowth(startDate, endDate),
				subjectPerformance: generateMockSubjectPerformance(),
				recentActivity: generateMockRecentActivity(),
				topPerformers: generateMockTopPerformers(),
			};

			setAnalyticsData(mockData);
		} catch (error) {
			console.error("Error loading analytics:", error);
			toast.error("Failed to load analytics data");
		} finally {
			setLoading(false);
		}
	}, [timeRange]);

	useEffect(() => {
		loadAnalytics();
	}, [loadAnalytics]);

	// Mock data generators - replace with actual API calls
	const generateMockUserGrowth = (startDate: Date, endDate: Date) => {
		const data = [];
		const current = new Date(startDate);
		let baseUsers = 100;

		while (current <= endDate) {
			baseUsers += Math.floor(Math.random() * 5);
			data.push({
				date: current.toISOString().split("T")[0],
				users: baseUsers,
			});
			current.setDate(current.getDate() + 1);
		}
		return data;
	};

	const generateMockSubjectPerformance = () => {
		const subjects = [
			"Private Pilot",
			"Commercial Pilot",
			"Instrument Rating",
			"CFI",
			"ATP",
		];
		return subjects.map((subject) => ({
			subject,
			questions: Math.floor(Math.random() * 200) + 50,
			averageScore: Math.floor(Math.random() * 30) + 70,
			totalTests: Math.floor(Math.random() * 100) + 20,
		}));
	};

	const generateMockRecentActivity = () => {
		const activities = [];
		for (let i = 0; i < 10; i++) {
			activities.push({
				user: `User ${i + 1}`,
				test: `Test ${i + 1}`,
				score: Math.floor(Math.random() * 30) + 70,
				date: new Date(
					Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000
				).toISOString(),
			});
		}
		return activities;
	};

	const generateMockTopPerformers = () => {
		const performers = [];
		for (let i = 0; i < 5; i++) {
			performers.push({
				user: `Top Performer ${i + 1}`,
				averageScore: Math.floor(Math.random() * 20) + 80,
				lastActive: new Date(
					Date.now() - Math.random() * 3 * 24 * 60 * 60 * 1000
				).toISOString(),
			});
		}
		return performers;
	};

	if (loading) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				<div className='text-center'>
					<div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto'></div>
					<p className='mt-4 text-lg text-gray-600'>Loading analytics...</p>
				</div>
			</div>
		);
	}

	if (!analyticsData) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				<div className='text-center'>
					<p className='text-lg text-gray-600'>No analytics data available</p>
					<Button onClick={loadAnalytics} className='mt-4'>
						Retry
					</Button>
				</div>
			</div>
		);
	}

	return (
		<div className='container mx-auto p-6 space-y-6'>
			<div className='flex justify-between items-center'>
				<h1 className='text-3xl font-bold'>Analytics Dashboard</h1>
				<div className='flex gap-4'>
					<Select value={timeRange} onValueChange={setTimeRange}>
						<SelectTrigger className='w-32'>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='7d'>Last 7 days</SelectItem>
							<SelectItem value='30d'>Last 30 days</SelectItem>
							<SelectItem value='90d'>Last 90 days</SelectItem>
						</SelectContent>
					</Select>
					<Button onClick={loadAnalytics}>Refresh</Button>
				</div>
			</div>

			{/* Overview Cards */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Total Users</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{analyticsData.overview.totalUsers}
						</div>
						<p className='text-xs text-muted-foreground'>
							+{analyticsData.overview.newUsersThisMonth} this month
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>
							Total Questions
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{analyticsData.overview.totalQuestions}
						</div>
						<p className='text-xs text-muted-foreground'>
							Available for practice
						</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>
							Tests Completed
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{analyticsData.overview.totalTests}
						</div>
						<p className='text-xs text-muted-foreground'>All time</p>
					</CardContent>
				</Card>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Average Score</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{analyticsData.overview.averageScore}%
						</div>
						<p className='text-xs text-muted-foreground'>Across all tests</p>
					</CardContent>
				</Card>
			</div>

			{/* Subject Performance */}
			<Card>
				<CardHeader>
					<CardTitle>Subject Performance</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						{analyticsData.subjectPerformance.map((subject, index) => (
							<div key={index} className='space-y-2'>
								<div className='flex justify-between items-center'>
									<span className='font-medium'>{subject.subject}</span>
									<div className='flex gap-4 text-sm text-muted-foreground'>
										<span>{subject.questions} questions</span>
										<span>{subject.totalTests} tests</span>
									</div>
								</div>
								<div className='flex items-center gap-4'>
									<Progress value={subject.averageScore} className='flex-1' />
									<span className='text-sm font-medium w-12'>
										{subject.averageScore}%
									</span>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Recent Activity */}
			<Card>
				<CardHeader>
					<CardTitle>Recent Activity</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='space-y-3'>
						{analyticsData.recentActivity.map((activity, index) => (
							<div
								key={index}
								className='flex items-center justify-between p-3 border rounded-lg'
							>
								<div>
									<p className='font-medium'>{activity.user}</p>
									<p className='text-sm text-muted-foreground'>
										{activity.test}
									</p>
								</div>
								<div className='text-right'>
									<Badge
										variant={activity.score >= 80 ? "default" : "secondary"}
									>
										{activity.score}%
									</Badge>
									<p className='text-xs text-muted-foreground mt-1'>
										{new Date(activity.date).toLocaleDateString()}
									</p>
								</div>
							</div>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Top Performers */}
			<Card>
				<CardHeader>
					<CardTitle>Top Performers</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='space-y-3'>
						{analyticsData.topPerformers.map((performer, index) => (
							<div
								key={index}
								className='flex items-center justify-between p-3 border rounded-lg'
							>
								<div>
									<p className='font-medium'>{performer.user}</p>
									<p className='text-sm text-muted-foreground'>
										Last active:{" "}
										{new Date(performer.lastActive).toLocaleDateString()}
									</p>
								</div>
								<Badge variant='default'>{performer.averageScore}%</Badge>
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
