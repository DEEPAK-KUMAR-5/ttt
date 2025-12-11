"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import {
	progressService,
	type ProgressData,
	type DashboardData,
} from "../../lib/progress";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	LineChart,
	Line,
	PieChart,
	Pie,
	Cell,
	AreaChart,
	Area,
} from "recharts";
import {
	TrendingUp,
	Target,
	Clock,
	CheckCircle,
	AlertTriangle,
	Loader2,
	AlertCircle,
	BookOpen,
	Trophy,
	Calendar,
	Activity,
	BarChart3,
	PieChart as PieChartIcon,
	RefreshCw,
} from "lucide-react";
// Removed Supabase import - using API service instead

interface ComprehensiveDashboardProps {
	className?: string;
	showCharts?: boolean;
	refreshInterval?: number;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

export function ComprehensiveDashboard({
	className = "",
	showCharts = true,
	refreshInterval = 30000,
}: ComprehensiveDashboardProps) {
	const { user } = useAuth();
	const [progressData, setProgressData] = useState<ProgressData | null>(null);
	const [dashboardData, setDashboardData] = useState<DashboardData | null>(
		null
	);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user) return;

		let isSubscribed = true;

		// Load initial data
		const loadData = async () => {
			if (!isSubscribed) return;

			try {
				setLoading(true);
				setError(null);

				const [progress, dashboard] = await Promise.all([
					progressService.getUserDashboard(user._id),
					progressService.getUserDashboard(user._id),
				]);

				if (isSubscribed) {
					setProgressData(progress as ProgressData);
					setDashboardData(dashboard as DashboardData);
					setLastUpdated(new Date());
				}
			} catch (err) {
				if (isSubscribed) {
					setError(
						err instanceof Error ? err.message : "Failed to load dashboard data"
					);
				}
			} finally {
				if (isSubscribed) {
					setLoading(false);
				}
			}
		};

		// Set up periodic refresh for progress updates (debounced)
		const debounceTimer: NodeJS.Timeout = setTimeout(loadData, 2000);
		const debouncedLoadData = () => {
			clearTimeout(debounceTimer);
			setTimeout(loadData, 2000); // Debounce for 2 seconds
		};

		// Set up polling for regular updates (increased interval)
		const refreshTimer = setInterval(
			loadData,
			Math.max(refreshInterval, 120000)
		); // Minimum 2 minutes

		return () => {
			isSubscribed = false;
			clearTimeout(debounceTimer);
			clearInterval(refreshTimer);
		};
	}, [user, refreshInterval]);

	const handleRefresh = async () => {
		if (!user) return;
		try {
			setLoading(true);
			const [progress, dashboard] = await Promise.all([
				progressService.getUserDashboard(user._id),
				progressService.getUserDashboard(user._id),
			]);
			setProgressData(progress as ProgressData);
			setDashboardData(dashboard as DashboardData);
			setLastUpdated(new Date());
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to refresh data");
		} finally {
			setLoading(false);
		}
	};

	const formatTime = (minutes: number) => {
		const hours = Math.floor(minutes / 60);
		const mins = minutes % 60;
		return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
	};

	const getAccuracyColor = (accuracy: number) => {
		if (accuracy >= 80) return "text-green-600";
		if (accuracy >= 60) return "text-yellow-600";
		return "text-red-600";
	};

	const getAccuracyBadgeVariant = (accuracy: number) => {
		if (accuracy >= 80) return "default";
		if (accuracy >= 60) return "secondary";
		return "destructive";
	};

	if (loading && !progressData) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-12'>
					<Loader2 className='h-8 w-8 animate-spin' />
					<span className='ml-3'>Loading comprehensive dashboard...</span>
				</CardContent>
			</Card>
		);
	}

	if (error) {
		return (
			<Alert variant='destructive' className={className}>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>{error}</AlertDescription>
			</Alert>
		);
	}

	if (!progressData || !dashboardData) {
		return (
			<Card className={className}>
				<CardContent className='p-6 text-center'>
					<AlertCircle className='h-12 w-12 text-gray-400 mx-auto mb-4' />
					<p className='text-gray-600'>No dashboard data available</p>
				</CardContent>
			</Card>
		);
	}

	// Prepare chart data
	const subjectChartData = progressData.subject_performance.map(
		(subject: {
			subject: string;
			score: number;
		}) => ({
			name: subject.subject,
			accuracy: subject.score,
		})
	);

	const activityChartData = progressData.recent_activity
		.slice(0, 7)
		.reverse()
		.map(
			(activity: { score?: number; activity_type: string }, index: number) => ({
				day: `Day ${index + 1}`,
				score: activity.score || 0,
				activity: activity.activity_type,
			})
		);

	const strengthWeaknessData = [
		...progressData.strength_areas
			.slice(0, 3)
			.map((area: { subject: string; score: number }) => ({
				name: area.subject,
				value: area.score,
				type: "strength",
			})),
		...progressData.weakest_areas
			.slice(0, 3)
			.map((area: { subject: string; score: number }) => ({
				name: area.subject,
				value: area.score,
				type: "weakness",
			})),
	];

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Comprehensive Dashboard</h1>
					<p className='text-muted-foreground'>
						Your complete learning progress overview
					</p>
				</div>
				<div className='flex items-center gap-2'>
					{lastUpdated && (
						<span className='text-sm text-muted-foreground'>
							Last updated: {lastUpdated.toLocaleTimeString()}
						</span>
					)}
					<Button
						variant='outline'
						size='sm'
						onClick={handleRefresh}
						disabled={loading}
					>
						{loading ? (
							<Loader2 className='h-4 w-4 animate-spin' />
						) : (
							<RefreshCw className='h-4 w-4' />
						)}
					</Button>
				</div>
			</div>

			{/* Overall Stats Grid */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>
							Overall Accuracy
						</CardTitle>
						<Target className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{(
								progressData as {
									overall_stats?: { overall_accuracy?: number };
								}
							).overall_stats?.overall_accuracy?.toFixed(1) || 0}
							%
						</div>
						<Progress
							value={
								(
									progressData as {
										overall_stats?: { overall_accuracy?: number };
									}
								).overall_stats?.overall_accuracy || 0
							}
							className='mt-2'
						/>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>
							Questions Attempted
						</CardTitle>
						<BookOpen className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{(
								progressData as {
									overall_stats?: { total_correct_answers?: number };
								}
							).overall_stats?.totalQuestionsAttempted?.toLocaleString() || 0}
						</div>
						<p className='text-xs text-muted-foreground'>
							{(
								progressData as {
									overall_stats?: { total_correct_answers?: number };
								}
							).overall_stats?.total_correct_answers || 0}{" "}
							correct
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>
							Current Streak
						</CardTitle>
						<Activity className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{(progressData as { overall_stats?: { current_streak?: number } })
								.overall_stats?.current_streak || 0}{" "}
							days
						</div>
						<p className='text-xs text-muted-foreground'>
							Best:{" "}
							{(progressData as { overall_stats?: { longest_streak?: number } })
								.overall_stats?.longest_streak || 0}{" "}
							days
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>
							Tests Completed
						</CardTitle>
						<Trophy className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{(
								progressData as { overall_stats?: { tests_completed?: number } }
							).overall_stats?.tests_completed || 0}
						</div>
						<p className='text-xs text-muted-foreground'>
							{(
								dashboardData as {
									test_statistics?: { average_accuracy?: number };
								}
							).test_statistics?.average_accuracy?.toFixed(1) || 0}
							% avg
						</p>
					</CardContent>
				</Card>
			</div>

			{/* Charts Section */}
			{showCharts && (
				<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
					{/* Subject Performance Chart */}
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center gap-2'>
								<BarChart3 className='h-5 w-5' />
								Subject Performance
							</CardTitle>
						</CardHeader>
						<CardContent>
							<ResponsiveContainer width='100%' height={300}>
								<BarChart data={subjectChartData}>
									<CartesianGrid strokeDasharray='3 3' />
									<XAxis dataKey='name' />
									<YAxis />
									<Tooltip />
									<Bar dataKey='accuracy' fill='#8884d8' name='Accuracy %' />
								</BarChart>
							</ResponsiveContainer>
						</CardContent>
					</Card>

					{/* Recent Activity Chart */}
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center gap-2'>
								<TrendingUp className='h-5 w-5' />
								Recent Activity
							</CardTitle>
						</CardHeader>
						<CardContent>
							<ResponsiveContainer width='100%' height={300}>
								<LineChart data={activityChartData}>
									<CartesianGrid strokeDasharray='3 3' />
									<XAxis dataKey='day' />
									<YAxis />
									<Tooltip />
									<Line
										type='monotone'
										dataKey='score'
										stroke='#8884d8'
										strokeWidth={2}
									/>
								</LineChart>
							</ResponsiveContainer>
						</CardContent>
					</Card>

					{/* Strength vs Weakness Chart */}
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center gap-2'>
								<PieChartIcon className='h-5 w-5' />
								Performance Areas
							</CardTitle>
						</CardHeader>
						<CardContent>
							<ResponsiveContainer width='100%' height={300}>
								<PieChart>
									<Pie
										data={strengthWeaknessData}
										cx='50%'
										cy='50%'
										labelLine={false}
										label={({ name, value }) => `${name}: ${value.toFixed(1)}%`}
										outerRadius={80}
										fill='#8884d8'
										dataKey='value'
									>
										{strengthWeaknessData.map((entry, index) => (
											<Cell
												key={`cell-${index}`}
												fill={entry.type === "strength" ? "#00C49F" : "#FF8042"}
											/>
										))}
									</Pie>
									<Tooltip />
								</PieChart>
							</ResponsiveContainer>
						</CardContent>
					</Card>

					{/* Progress Trend Chart */}
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center gap-2'>
								<Calendar className='h-5 w-5' />
								Progress Trend
							</CardTitle>
						</CardHeader>
						<CardContent>
							<ResponsiveContainer width='100%' height={300}>
								<AreaChart data={activityChartData}>
									<CartesianGrid strokeDasharray='3 3' />
									<XAxis dataKey='day' />
									<YAxis />
									<Tooltip />
									<Area
										type='monotone'
										dataKey='score'
										stroke='#8884d8'
										fill='#8884d8'
										fillOpacity={0.3}
									/>
								</AreaChart>
							</ResponsiveContainer>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Subject Performance Details */}
			<Card>
				<CardHeader>
					<CardTitle>Subject Performance Breakdown</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						{progressData.subject_performance.map(
							(subject: {
								subject_id: string;
								subject_name: string;
								accuracy: number;
								total_attempts: number;
								correct_answers: number;
							}) => (
								<div
									key={subject.subject_id}
									className='flex items-center justify-between p-4 border rounded-lg'
								>
									<div className='flex-1'>
										<h3 className='font-medium'>{subject.subject}</h3>
										<p className='text-sm text-muted-foreground'>
											{subject.total_attempts} attempts
										</p>
									</div>
									<div className='flex items-center gap-4'>
										<div className='text-right'>
											<div
												className={`text-lg font-bold ${getAccuracyColor(
													subject.score
												)}`}
											>
												{subject.score.toFixed(1)}%
											</div>
											<div className='text-xs text-muted-foreground'>
												{subject.correct_answers}/{subject.total_attempts}{" "}
												correct
											</div>
										</div>
										<Badge variant={getAccuracyBadgeVariant(subject.score)}>
											{subject.score >= 80
												? "Excellent"
												: subject.score >= 60
												? "Good"
												: "Needs Work"}
										</Badge>
									</div>
								</div>
							)
						)}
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
						{progressData.recent_activity.slice(0, 5).map(
							(
								activity: {
									activity_type: string;
									score?: number;
									date: string;
								},
								index: number
							) => (
								<div
									key={index}
									className='flex items-center justify-between p-3 border rounded-lg'
								>
									<div className='flex items-center gap-3'>
										<div className='p-2 bg-blue-100 rounded-full'>
											<CheckCircle className='h-4 w-4 text-blue-600' />
										</div>
										<div>
											<p className='font-medium capitalize'>
												{activity.activity_type}
											</p>
											<p className='text-sm text-muted-foreground'>
												{new Date(activity.date).toLocaleDateString()}
											</p>
										</div>
									</div>
									{activity.score !== undefined && (
										<Badge variant='outline'>
											{activity.score.toFixed(1)}%
										</Badge>
									)}
								</div>
							)
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

// Compact version for smaller spaces
export function CompactDashboard({
	className = "",
}: Omit<ComprehensiveDashboardProps, "showCharts" | "refreshInterval">) {
	const { user } = useAuth();
	const [progressData, setProgressData] = useState<ProgressData | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!user) return;

		const loadData = async () => {
			try {
				const progress = await progressService.getUserDashboard(user._id);
				setProgressData(progress as ProgressData);
			} catch (err) {
				console.error("Failed to load compact dashboard:", err);
			} finally {
				setLoading(false);
			}
		};

		loadData();
	}, [user]);

	if (loading || !progressData) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	return (
		<div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
			<div className='text-center p-3 bg-blue-50 rounded-lg'>
				<div className='text-2xl font-bold text-blue-600'>
					{(
						progressData as { overall_stats?: { overall_accuracy?: number } }
					).overall_stats?.overall_accuracy?.toFixed(1) || 0}
					%
				</div>
				<div className='text-xs text-blue-600'>Accuracy</div>
			</div>
			<div className='text-center p-3 bg-green-50 rounded-lg'>
				<div className='text-2xl font-bold text-green-600'>
					{(progressData as { overall_stats?: { totalQuestionsAttempted?: number } }).overall_stats?.totalQuestionsAttempted || 0}
				</div>
				<div className='text-xs text-green-600'>Questions</div>
			</div>
			<div className='text-center p-3 bg-purple-50 rounded-lg'>
				<div className='text-2xl font-bold text-purple-600'>
					{(progressData as { overall_stats?: { current_streak?: number } }).overall_stats?.current_streak || 0}
				</div>
				<div className='text-xs text-purple-600'>Streak</div>
			</div>
			<div className='text-center p-3 bg-orange-50 rounded-lg'>
				<div className='text-2xl font-bold text-orange-600'>
					{(progressData as { overall_stats?: { tests_completed?: number } }).overall_stats?.tests_completed || 0}
				</div>
				<div className='text-xs text-orange-600'>Tests</div>
			</div>
		</div>
	);
}
