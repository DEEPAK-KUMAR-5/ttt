"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { progressService, type SubjectPerformance } from "../../lib/progress";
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
} from "recharts";
import {
	BookOpen,
	Target,
	TrendingUp,
	TrendingDown,
	Clock,
	CheckCircle,
	AlertTriangle,
	Loader2,
	AlertCircle,
	BarChart3,
	RefreshCw,
	Calendar,
	Activity,
	Award,
	Zap,
} from "lucide-react";
// Removed Supabase import - using API service instead

interface SubjectPerformanceTrackerProps {
	className?: string;
	selectedSubjectId?: string;
	showCharts?: boolean;
	refreshInterval?: number;
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

export function SubjectPerformanceTracker({
	className = "",
	selectedSubjectId,
	showCharts = true,
	refreshInterval = 30000,
}: SubjectPerformanceTrackerProps) {
	const { user } = useAuth();
	const [subjects, setSubjects] = useState<SubjectPerformance[]>([]);
	const [selectedSubject, setSelectedSubject] =
		useState<SubjectPerformance | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
	const [performanceHistory, setPerformanceHistory] = useState<
		Record<string, unknown>[]
	>([]);

	useEffect(() => {
		if (!user) return;

		let isSubscribed = true;

		// Load initial data
		const loadData = async () => {
			if (!isSubscribed) return;

			try {
				setLoading(true);
				setError(null);

				const subjectsData = await progressService.getUserSubjectPerformance(
					user.id
				);

				if (isSubscribed) {
					setSubjects(subjectsData);
					setLastUpdated(new Date());

					// Set selected subject
					if (selectedSubjectId) {
						const subject = subjectsData.find(
							(s) => s.subject_id === selectedSubjectId
						);
						setSelectedSubject(subject || null);
					} else if (subjectsData.length > 0) {
						setSelectedSubject(subjectsData[0]);
					}
				}
			} catch (err) {
				if (isSubscribed) {
					setError(
						err instanceof Error
							? err.message
							: "Failed to load subject performance"
					);
				}
			} finally {
				if (isSubscribed) {
					setLoading(false);
				}
			}
		};

		// Set up polling for regular updates (increased interval)
		const refreshTimer = setInterval(
			loadData,
			Math.max(refreshInterval, 120000)
		); // Minimum 2 minutes

		return () => {
			isSubscribed = false;
			clearInterval(refreshTimer);
		};
	}, [user, selectedSubjectId, refreshInterval]);

	// Load performance history when selected subject changes
	useEffect(() => {
		if (selectedSubject && user) {
			loadPerformanceHistory(selectedSubject.subject_id);
		}
	}, [selectedSubject, user]);

	const loadPerformanceHistory = async (subjectId: string) => {
		try {
			// Mock performance history for now - would be replaced with actual API call
			setPerformanceHistory([]);
		} catch (err) {
			console.error("Failed to load performance history:", err);
		}
	};

	const handleRefresh = async () => {
		if (!user) return;
		try {
			setLoading(true);
			const subjectsData = await progressService.getUserSubjectPerformance(
				user.id
			);
			setSubjects(subjectsData);
			setLastUpdated(new Date());

			if (selectedSubject) {
				await loadPerformanceHistory(selectedSubject.subject_id);
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to refresh data");
		} finally {
			setLoading(false);
		}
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

	const getPerformanceTrend = (subject: SubjectPerformance) => {
		// This would need historical data to calculate actual trends
		// For now, we&apos;ll use a simple heuristic based on accuracy
		if (subject.accuracy >= 80) return "improving";
		if (subject.accuracy >= 60) return "stable";
		return "declining";
	};

	const getTrendIcon = (trend: string) => {
		switch (trend) {
			case "improving":
				return <TrendingUp className='h-4 w-4 text-green-600' />;
			case "declining":
				return <TrendingDown className='h-4 w-4 text-red-600' />;
			default:
				return <Activity className='h-4 w-4 text-yellow-600' />;
		}
	};

	const formatLastPracticed = (dateString: string | null) => {
		if (!dateString) return "Never";
		const date = new Date(dateString);
		const now = new Date();
		const diffInHours = Math.floor(
			(now.getTime() - date.getTime()) / (1000 * 60 * 60)
		);

		if (diffInHours < 24) {
			return `${diffInHours} hours ago`;
		} else if (diffInHours < 168) {
			return `${Math.floor(diffInHours / 24)} days ago`;
		} else {
			return date.toLocaleDateString();
		}
	};

	if (loading && subjects.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-12'>
					<Loader2 className='h-8 w-8 animate-spin' />
					<span className='ml-3'>Loading subject performance...</span>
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

	if (subjects.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='p-6 text-center'>
					<BookOpen className='h-12 w-12 text-gray-400 mx-auto mb-4' />
					<p className='text-gray-600'>No subject performance data available</p>
					<p className='text-sm text-muted-foreground'>
						Start practicing questions to see your performance metrics
					</p>
				</CardContent>
			</Card>
		);
	}

	// Prepare chart data
	const subjectChartData = subjects.map((subject) => ({
		name: (subject as { subject_name: string }).subject_name,
		accuracy: (subject as { accuracy: number }).accuracy,
		attempts: (subject as { total_attempts: number }).total_attempts,
		correct: (subject as { correct_answers: number }).correct_answers,
	}));

	const topicChartData = performanceHistory.map((topic) => ({
		name: topic.name,
		accuracy: topic.accuracy,
		attempts: topic.attempts,
		correct: (topic as { correct: number }).correct,
	}));

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Subject Performance Tracker</h1>
					<p className='text-muted-foreground'>
						Track your performance across all subjects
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

			{/* Subject Selection */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
				{subjects.map((subject) => {
					const trend = getPerformanceTrend(subject);
					const isSelected = selectedSubject?.subject_id === subject.subject_id;

					return (
						<Card
							key={subject.subject_id}
							className={`cursor-pointer transition-all hover:shadow-md ${
								isSelected ? "ring-2 ring-blue-500" : ""
							}`}
							onClick={() => setSelectedSubject(subject)}
						>
							<CardHeader className='pb-3'>
								<div className='flex items-center justify-between'>
									<CardTitle className='text-lg'>
										{(subject as { subject_name: string }).subject_name}
									</CardTitle>
									{getTrendIcon(trend)}
								</div>
							</CardHeader>
							<CardContent className='space-y-3'>
								<div className='flex items-center justify-between'>
									<span className='text-sm text-muted-foreground'>
										Accuracy
									</span>
									<div
										className={`text-lg font-bold ${getAccuracyColor(
											subject.accuracy
										)}`}
									>
										{subject.accuracy.toFixed(1)}%
									</div>
								</div>
								<Progress value={subject.accuracy} className='h-2' />
								<div className='flex items-center justify-between text-sm'>
									<span className='text-muted-foreground'>
										{(subject as { total_attempts: number }).total_attempts}{" "}
										attempts
									</span>
									<span className='text-muted-foreground'>
										{(subject as { correct_answers: number }).correct_answers}{" "}
										correct
									</span>
								</div>
								<div className='flex items-center justify-between text-xs text-muted-foreground'>
									<span>Last practiced:</span>
									<span>
										{formatLastPracticed(
											(subject as { last_practiced?: string }).last_practiced
										)}
									</span>
								</div>
							</CardContent>
						</Card>
					);
				})}
			</div>

			{/* Selected Subject Details */}
			{selectedSubject && (
				<div className='space-y-6'>
					<Card>
						<CardHeader>
							<CardTitle className='flex items-center gap-2'>
								<BookOpen className='h-5 w-5' />
								{(selectedSubject as { subject_name: string }).subject_name} -
								Detailed Performance
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
								{/* Overall Stats */}
								<div className='space-y-4'>
									<h3 className='font-semibold'>Overall Performance</h3>
									<div className='space-y-3'>
										<div className='flex items-center justify-between p-3 bg-blue-50 rounded-lg'>
											<div className='flex items-center gap-2'>
												<Target className='h-4 w-4 text-blue-600' />
												<span className='text-sm font-medium'>Accuracy</span>
											</div>
											<div
												className={`text-lg font-bold ${getAccuracyColor(
													selectedSubject.accuracy
												)}`}
											>
												{selectedSubject.accuracy.toFixed(1)}%
											</div>
										</div>
										<div className='flex items-center justify-between p-3 bg-green-50 rounded-lg'>
											<div className='flex items-center gap-2'>
												<CheckCircle className='h-4 w-4 text-green-600' />
												<span className='text-sm font-medium'>
													Total Attempts
												</span>
											</div>
											<div className='text-lg font-bold text-green-600'>
												{
													(selectedSubject as { total_attempts: number })
														.total_attempts
												}
											</div>
										</div>
										<div className='flex items-center justify-between p-3 bg-purple-50 rounded-lg'>
											<div className='flex items-center gap-2'>
												<Award className='h-4 w-4 text-purple-600' />
												<span className='text-sm font-medium'>
													Correct Answers
												</span>
											</div>
											<div className='text-lg font-bold text-purple-600'>
												{
													(selectedSubject as { correct_answers: number })
														.correct_answers
												}
											</div>
										</div>
									</div>
								</div>

								{/* Performance Insights */}
								<div className='space-y-4'>
									<h3 className='font-semibold'>Performance Insights</h3>
									<div className='space-y-3'>
										<div className='p-3 bg-yellow-50 rounded-lg'>
											<div className='flex items-center gap-2 mb-2'>
												<Zap className='h-4 w-4 text-yellow-600' />
												<span className='text-sm font-medium'>
													Performance Trend
												</span>
											</div>
											<div className='flex items-center gap-2'>
												{getTrendIcon(getPerformanceTrend(selectedSubject))}
												<span className='text-sm capitalize'>
													{getPerformanceTrend(selectedSubject)}
												</span>
											</div>
										</div>
										<div className='p-3 bg-blue-50 rounded-lg'>
											<div className='flex items-center gap-2 mb-2'>
												<Clock className='h-4 w-4 text-blue-600' />
												<span className='text-sm font-medium'>
													Last Practice
												</span>
											</div>
											<span className='text-sm'>
												{formatLastPracticed(
													(selectedSubject as { last_practiced?: string })
														.last_practiced
												)}
											</span>
										</div>
										<div className='p-3 bg-green-50 rounded-lg'>
											<div className='flex items-center gap-2 mb-2'>
												<Activity className='h-4 w-4 text-green-600' />
												<span className='text-sm font-medium'>
													Activity Level
												</span>
											</div>
											<span className='text-sm'>
												{(selectedSubject as { total_attempts: number })
													.total_attempts >= 50
													? "Very Active"
													: (selectedSubject as { total_attempts: number })
															.total_attempts >= 20
													? "Active"
													: (selectedSubject as { total_attempts: number })
															.total_attempts >= 5
													? "Moderate"
													: "Beginner"}
											</span>
										</div>
									</div>
								</div>

								{/* Recommendations */}
								<div className='space-y-4'>
									<h3 className='font-semibold'>Recommendations</h3>
									<div className='space-y-3'>
										{selectedSubject.accuracy < 60 && (
											<div className='p-3 bg-red-50 rounded-lg'>
												<div className='flex items-center gap-2 mb-2'>
													<AlertTriangle className='h-4 w-4 text-red-600' />
													<span className='text-sm font-medium'>
														Needs Improvement
													</span>
												</div>
												<p className='text-sm text-red-700'>
													Focus on fundamentals and review basic concepts
												</p>
											</div>
										)}
										{(selectedSubject as { total_attempts: number })
											.total_attempts < 10 && (
											<div className='p-3 bg-blue-50 rounded-lg'>
												<div className='flex items-center gap-2 mb-2'>
													<BookOpen className='h-4 w-4 text-blue-600' />
													<span className='text-sm font-medium'>
														More Practice Needed
													</span>
												</div>
												<p className='text-sm text-blue-700'>
													Complete more questions to build confidence
												</p>
											</div>
										)}
										{selectedSubject.accuracy >= 80 && (
											<div className='p-3 bg-green-50 rounded-lg'>
												<div className='flex items-center gap-2 mb-2'>
													<Award className='h-4 w-4 text-green-600' />
													<span className='text-sm font-medium'>
														Excellent Performance
													</span>
												</div>
												<p className='text-sm text-green-700'>
													Keep up the great work! Consider advanced topics
												</p>
											</div>
										)}
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Charts */}
					{showCharts && (
						<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
							{/* Subject Comparison Chart */}
							<Card>
								<CardHeader>
									<CardTitle className='flex items-center gap-2'>
										<BarChart3 className='h-5 w-5' />
										Subject Comparison
									</CardTitle>
								</CardHeader>
								<CardContent>
									<ResponsiveContainer width='100%' height={300}>
										<BarChart data={subjectChartData}>
											<CartesianGrid strokeDasharray='3 3' />
											<XAxis dataKey='name' />
											<YAxis />
											<Tooltip />
											<Bar
												dataKey='accuracy'
												fill='#8884d8'
												name='Accuracy %'
											/>
										</BarChart>
									</ResponsiveContainer>
								</CardContent>
							</Card>

							{/* Topic Performance Chart */}
							<Card>
								<CardHeader>
									<CardTitle className='flex items-center gap-2'>
										<PieChart className='h-5 w-5' />
										Topic Performance
									</CardTitle>
								</CardHeader>
								<CardContent>
									<ResponsiveContainer width='100%' height={300}>
										<PieChart>
											<Pie
												data={topicChartData}
												cx='50%'
												cy='50%'
												labelLine={false}
												label={({ name, accuracy }) =>
													`${name}: ${accuracy.toFixed(1)}%`
												}
												outerRadius={80}
												fill='#8884d8'
												dataKey='accuracy'
											>
												{topicChartData.map((entry, index) => (
													<Cell
														key={`cell-${index}`}
														fill={COLORS[index % COLORS.length]}
													/>
												))}
											</Pie>
											<Tooltip />
										</PieChart>
									</ResponsiveContainer>
								</CardContent>
							</Card>
						</div>
					)}

					{/* Topic Breakdown */}
					{performanceHistory.length > 0 && (
						<Card>
							<CardHeader>
								<CardTitle>Topic Breakdown</CardTitle>
							</CardHeader>
							<CardContent>
								<div className='space-y-4'>
									{performanceHistory.map((topic, index) => (
										<div
											key={index}
											className='flex items-center justify-between p-4 border rounded-lg'
										>
											<div className='flex-1'>
												<h3 className='font-medium'>
													{(topic as { name: string }).name}
												</h3>
												<p className='text-sm text-muted-foreground'>
													{(topic as { attempts: number }).attempts} attempts
												</p>
											</div>
											<div className='flex items-center gap-4'>
												<div className='text-right'>
													<div
														className={`text-lg font-bold ${getAccuracyColor(
															(topic as { accuracy: number }).accuracy
														)}`}
													>
														{(topic as { accuracy: number }).accuracy.toFixed(
															1
														)}
														%
													</div>
													<div className='text-xs text-muted-foreground'>
														{(topic as { correct: number }).correct}/
														{(topic as { attempts: number }).attempts} correct
													</div>
												</div>
												<Badge
													variant={getAccuracyBadgeVariant(
														(topic as { accuracy: number }).accuracy
													)}
												>
													{(topic as { accuracy: number }).accuracy >= 80
														? "Excellent"
														: (topic as { accuracy: number }).accuracy >= 60
														? "Good"
														: "Needs Work"}
												</Badge>
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					)}
				</div>
			)}
		</div>
	);
}

// Compact version for smaller spaces
export function CompactSubjectTracker({
	className = "",
}: Omit<SubjectPerformanceTrackerProps, "showCharts" | "refreshInterval">) {
	const { user } = useAuth();
	const [subjects, setSubjects] = useState<SubjectPerformance[]>([]);
	const [loading, setLoading] = useState(true);

	const getAccuracyColor = (accuracy: number) => {
		if (accuracy >= 80) return "text-green-600";
		if (accuracy >= 60) return "text-yellow-600";
		return "text-red-600";
	};

	useEffect(() => {
		if (!user) return;

		const loadData = async () => {
			try {
				const subjectsData = await progressService.getUserSubjectPerformance(
					user.id
				);
				setSubjects(subjectsData as SubjectPerformance[]);
			} catch (err) {
				console.error("Failed to load compact subject tracker:", err);
			} finally {
				setLoading(false);
			}
		};

		loadData();
	}, [user]);

	if (loading || subjects.length === 0) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	return (
		<div className={`space-y-3 ${className}`}>
			{subjects.slice(0, 3).map((subject) => (
			<div
				key={subject.subject_id}
				className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'
			>
				<div className='flex-1'>
					<h3 className='font-medium text-sm'>
						{subject.name || subject.subject_name || 'Unknown'}
					</h3>
					<p className='text-xs text-muted-foreground'>
						{subject.attempts || subject.total_attempts || 0} attempts
					</p>
				</div>
				<div className='text-right'>
					<div
						className={`text-lg font-bold ${getAccuracyColor(
							subject.accuracy
						)}`}
					>
						{subject.accuracy.toFixed(1)}%
					</div>
					<div className='text-xs text-muted-foreground'>
						{subject.correct || subject.correct_answers || 0} correct
					</div>
				</div>
			</div>
			))}
		</div>
	);
}
