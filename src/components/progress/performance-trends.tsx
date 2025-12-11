"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { progressService, type PerformanceTrend } from "../../lib/progress";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import {
	LineChart,
	Line,
	XAxis,
	YAxis,
	CartesianGrid,
	Tooltip,
	ResponsiveContainer,
	AreaChart,
	Area,
	BarChart,
	Bar,
	ComposedChart,
	Scatter,
} from "recharts";
import {
	TrendingUp,
	TrendingDown,
	Activity,
	Target,
	Clock,
	Loader2,
	AlertCircle,
	RefreshCw,
	Calendar,
	BarChart3,
	LineChart as LineChartIcon,
	AreaChart as AreaChartIcon,
	BarChart as BarChartIcon,
	Zap,
	Award,
	AlertTriangle,
	Info,
} from "lucide-react";

interface PerformanceTrendsProps {
	className?: string;
	initialDays?: number;
	showCharts?: boolean;
	refreshInterval?: number;
}

export function PerformanceTrends({
	className = "",
	initialDays = 30,
	showCharts = true,
	refreshInterval = 30000,
}: PerformanceTrendsProps) {
	const { user } = useAuth();
	const [trends, setTrends] = useState<PerformanceTrend[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
	const [selectedDays, setSelectedDays] = useState(initialDays);
	const [chartType, setChartType] = useState<
		"line" | "area" | "bar" | "composed"
	>("line");

	useEffect(() => {
		if (!user) return;

		// Load initial data
		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				const trendsData = await progressService.getPerformanceTrends(
					user.id,
					selectedDays.toString()
				);
				setTrends(trendsData as PerformanceTrend[]);
				setLastUpdated(new Date());
			} catch (err) {
				setError(
					err instanceof Error
						? err.message
						: "Failed to load performance trends"
				);
			} finally {
				setLoading(false);
			}
		};

		// Set up polling for regular updates
		const refreshTimer = setInterval(loadData, refreshInterval);

		// Initial load
		loadData();

		return () => {
			clearInterval(refreshTimer);
		};
	}, [user, selectedDays, refreshInterval]);

	const handleRefresh = async () => {
		if (!user) return;
		try {
			setLoading(true);
			const trendsData = await progressService.getPerformanceTrends(
				user.id,
				selectedDays.toString()
			);
			setTrends(trendsData as PerformanceTrend[]);
			setLastUpdated(new Date());
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to refresh data");
		} finally {
			setLoading(false);
		}
	};

	const handleDaysChange = (days: string) => {
		setSelectedDays(parseInt(days));
	};

	const calculateTrends = () => {
		if (trends.length < 2) return null;

		const recentTrends = trends.slice(-7); // Last 7 data points
		const olderTrends = trends.slice(-14, -7); // 7 data points before that

		const recentAvg =
			recentTrends.reduce(
				(sum, t) => sum + (t as { accuracy: number }).accuracy,
				0
			) / recentTrends.length;
		const olderAvg =
			olderTrends.reduce(
				(sum, t) => sum + (t as { accuracy: number }).accuracy,
				0
			) / olderTrends.length;

		const accuracyChange = recentAvg - olderAvg;
		const accuracyChangePercent = (accuracyChange / olderAvg) * 100;

		const recentActivity = recentTrends.reduce(
			(sum, t) =>
				sum + (t as { questions_attempted: number }).questions_attempted,
			0
		);
		const olderActivity = olderTrends.reduce(
			(sum, t) =>
				sum + (t as { questions_attempted: number }).questions_attempted,
			0
		);
		const activityChange = recentActivity - olderActivity;

		return {
			accuracyChange,
			accuracyChangePercent,
			activityChange,
			recentAvg,
			olderAvg,
			recentActivity,
			olderActivity,
		};
	};

	const getTrendIcon = (change: number) => {
		if (change > 0) return <TrendingUp className='h-4 w-4 text-green-600' />;
		if (change < 0) return <TrendingDown className='h-4 w-4 text-red-600' />;
		return <Activity className='h-4 w-4 text-yellow-600' />;
	};

	const getTrendColor = (change: number) => {
		if (change > 0) return "text-green-600";
		if (change < 0) return "text-red-600";
		return "text-yellow-600";
	};

	const getTrendBadgeVariant = (change: number) => {
		if (change > 0) return "default";
		if (change < 0) return "destructive";
		return "secondary";
	};

	const formatDate = (dateString: string) => {
		const date = new Date(dateString);
		return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
	};

	const getInsights = () => {
		if (trends.length === 0) return [];

		const insights = [];
		const trendAnalysis = calculateTrends();

		if (trendAnalysis) {
			if (trendAnalysis.accuracyChangePercent > 5) {
				insights.push({
					type: "positive",
					icon: <Award className='h-4 w-4' />,
					title: "Improving Performance",
					description: `Your accuracy has improved by ${Math.abs(
						trendAnalysis.accuracyChangePercent
					).toFixed(1)}% in the last week.`,
				});
			} else if (trendAnalysis.accuracyChangePercent < -5) {
				insights.push({
					type: "warning",
					icon: <AlertTriangle className='h-4 w-4' />,
					title: "Performance Decline",
					description: `Your accuracy has decreased by ${Math.abs(
						trendAnalysis.accuracyChangePercent
					).toFixed(1)}% in the last week.`,
				});
			}

			if (trendAnalysis.activityChange > 10) {
				insights.push({
					type: "positive",
					icon: <Zap className='h-4 w-4' />,
					title: "Increased Activity",
					description: `You've been ${Math.abs(
						trendAnalysis.activityChange
					)} more active in the last week.`,
				});
			} else if (trendAnalysis.activityChange < -10) {
				insights.push({
					type: "warning",
					icon: <Clock className='h-4 w-4' />,
					title: "Decreased Activity",
					description: `Your activity has decreased by ${Math.abs(
						trendAnalysis.activityChange
					)} in the last week.`,
				});
			}
		}

		// Add general insights
		const avgAccuracy =
			trends.reduce((sum, t) => sum + (t as { accuracy: number }).accuracy, 0) /
			trends.length;
		if (avgAccuracy >= 80) {
			insights.push({
				type: "positive",
				icon: <Target className='h-4 w-4' />,
				title: "Excellent Performance",
				description: `Your average accuracy of ${avgAccuracy.toFixed(
					1
				)}% is outstanding.`,
			});
		} else if (avgAccuracy < 60) {
			insights.push({
				type: "warning",
				icon: <Info className='h-4 w-4' />,
				title: "Room for Improvement",
				description: `Your average accuracy of ${avgAccuracy.toFixed(
					1
				)}% suggests focusing on fundamentals.`,
			});
		}

		return insights;
	};

	if (loading && trends.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-12'>
					<Loader2 className='h-8 w-8 animate-spin' />
					<span className='ml-3'>Loading performance trends...</span>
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

	if (trends.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='p-6 text-center'>
					<Activity className='h-12 w-12 text-gray-400 mx-auto mb-4' />
					<p className='text-gray-600'>No performance data available</p>
					<p className='text-sm text-muted-foreground'>
						Complete some tests to see your performance trends
					</p>
				</CardContent>
			</Card>
		);
	}

	const trendAnalysis = calculateTrends();
	const insights = getInsights();

	// Prepare chart data
	const chartData = trends.map((trend) => ({
		date: formatDate(trend.date),
		accuracy: (trend as { accuracy: number }).accuracy,
		questions: (trend as { questions_attempted: number }).questions_attempted,
		timeSpent: (trend as { time_spent: number }).time_spent,
	}));

	const renderChart = () => {
		switch (chartType) {
			case "line":
				return (
					<LineChart data={chartData}>
						<CartesianGrid strokeDasharray='3 3' />
						<XAxis dataKey='date' />
						<YAxis />
						<Tooltip />
						<Line
							type='monotone'
							dataKey='accuracy'
							stroke='#8884d8'
							strokeWidth={2}
							name='Accuracy %'
						/>
					</LineChart>
				);
			case "area":
				return (
					<AreaChart data={chartData}>
						<CartesianGrid strokeDasharray='3 3' />
						<XAxis dataKey='date' />
						<YAxis />
						<Tooltip />
						<Area
							type='monotone'
							dataKey='accuracy'
							stroke='#8884d8'
							fill='#8884d8'
							fillOpacity={0.3}
							name='Accuracy %'
						/>
					</AreaChart>
				);
			case "bar":
				return (
					<BarChart data={chartData}>
						<CartesianGrid strokeDasharray='3 3' />
						<XAxis dataKey='date' />
						<YAxis />
						<Tooltip />
						<Bar dataKey='accuracy' fill='#8884d8' name='Accuracy %' />
					</BarChart>
				);
			case "composed":
				return (
					<ComposedChart data={chartData}>
						<CartesianGrid strokeDasharray='3 3' />
						<XAxis dataKey='date' />
						<YAxis yAxisId='left' />
						<YAxis yAxisId='right' orientation='right' />
						<Tooltip />
						<Line
							yAxisId='left'
							type='monotone'
							dataKey='accuracy'
							stroke='#8884d8'
							strokeWidth={2}
							name='Accuracy %'
						/>
						<Bar
							yAxisId='right'
							dataKey='questions'
							fill='#82ca9d'
							name='Questions'
						/>
					</ComposedChart>
				);
			default:
				return null;
		}
	};

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Performance Trends</h1>
					<p className='text-muted-foreground'>
						Track your learning progress over time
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

			{/* Controls */}
			<div className='flex items-center gap-4'>
				<div className='flex items-center gap-2'>
					<span className='text-sm font-medium'>Time Period:</span>
					<Select
						value={selectedDays.toString()}
						onValueChange={handleDaysChange}
					>
						<SelectTrigger className='w-32'>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='7'>7 days</SelectItem>
							<SelectItem value='14'>14 days</SelectItem>
							<SelectItem value='30'>30 days</SelectItem>
							<SelectItem value='60'>60 days</SelectItem>
							<SelectItem value='90'>90 days</SelectItem>
						</SelectContent>
					</Select>
				</div>
				<div className='flex items-center gap-2'>
					<span className='text-sm font-medium'>Chart Type:</span>
					<div className='flex gap-1'>
						<Button
							variant={chartType === "line" ? "default" : "outline"}
							size='sm'
							onClick={() => setChartType("line")}
						>
							<LineChartIcon className='h-4 w-4' />
						</Button>
						<Button
							variant={chartType === "area" ? "default" : "outline"}
							size='sm'
							onClick={() => setChartType("area")}
						>
							<AreaChartIcon className='h-4 w-4' />
						</Button>
						<Button
							variant={chartType === "bar" ? "default" : "outline"}
							size='sm'
							onClick={() => setChartType("bar")}
						>
							<BarChartIcon className='h-4 w-4' />
						</Button>
						<Button
							variant={chartType === "composed" ? "default" : "outline"}
							size='sm'
							onClick={() => setChartType("composed")}
						>
							<BarChart3 className='h-4 w-4' />
						</Button>
					</div>
				</div>
			</div>

			{/* Trend Analysis */}
			{trendAnalysis && (
				<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
					<Card>
						<CardHeader className='pb-3'>
							<CardTitle className='text-sm font-medium'>
								Accuracy Trend
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='flex items-center justify-between'>
								<div className='flex items-center gap-2'>
									{getTrendIcon(trendAnalysis.accuracyChange)}
									<span className='text-sm'>Weekly Change</span>
								</div>
								<div
									className={`text-lg font-bold ${getTrendColor(
										trendAnalysis.accuracyChange
									)}`}
								>
									{trendAnalysis.accuracyChangePercent > 0 ? "+" : ""}
									{trendAnalysis.accuracyChangePercent.toFixed(1)}%
								</div>
							</div>
							<div className='text-xs text-muted-foreground mt-1'>
								{trendAnalysis.recentAvg.toFixed(1)}% vs{" "}
								{trendAnalysis.olderAvg.toFixed(1)}%
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className='pb-3'>
							<CardTitle className='text-sm font-medium'>
								Activity Trend
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='flex items-center justify-between'>
								<div className='flex items-center gap-2'>
									{getTrendIcon(trendAnalysis.activityChange)}
									<span className='text-sm'>Weekly Change</span>
								</div>
								<div
									className={`text-lg font-bold ${getTrendColor(
										trendAnalysis.activityChange
									)}`}
								>
									{trendAnalysis.activityChange > 0 ? "+" : ""}
									{trendAnalysis.activityChange}
								</div>
							</div>
							<div className='text-xs text-muted-foreground mt-1'>
								{trendAnalysis.recentActivity} vs {trendAnalysis.olderActivity}{" "}
								questions
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardHeader className='pb-3'>
							<CardTitle className='text-sm font-medium'>
								Overall Performance
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='flex items-center justify-between'>
								<span className='text-sm'>Average Accuracy</span>
								<div className='text-lg font-bold'>
									{(
										trends.reduce(
											(sum, t) => sum + (t as { accuracy: number }).accuracy,
											0
										) / trends.length
									).toFixed(1)}
									%
								</div>
							</div>
							<div className='text-xs text-muted-foreground mt-1'>
								{trends.length} data points
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{/* Chart */}
			{showCharts && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Calendar className='h-5 w-5' />
							Performance Over Time
						</CardTitle>
					</CardHeader>
					<CardContent>
						<ResponsiveContainer width='100%' height={400}>
							{renderChart() || <div>No chart data available</div>}
						</ResponsiveContainer>
					</CardContent>
				</Card>
			)}

			{/* Insights */}
			{insights.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Info className='h-5 w-5' />
							Performance Insights
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
							{insights.map((insight, index) => (
								<div
									key={index}
									className={`p-4 rounded-lg border ${
										insight.type === "positive"
											? "bg-green-50 border-green-200"
											: "bg-yellow-50 border-yellow-200"
									}`}
								>
									<div className='flex items-start gap-3'>
										<div
											className={`mt-1 ${
												insight.type === "positive"
													? "text-green-600"
													: "text-yellow-600"
											}`}
										>
											{insight.icon}
										</div>
										<div>
											<h4 className='font-medium mb-1'>{insight.title}</h4>
											<p className='text-sm text-muted-foreground'>
												{insight.description}
											</p>
										</div>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Data Summary */}
			<Card>
				<CardHeader>
					<CardTitle>Data Summary</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
						<div className='text-center'>
							<div className='text-2xl font-bold'>{trends.length}</div>
							<div className='text-sm text-muted-foreground'>Data Points</div>
						</div>
						<div className='text-center'>
							<div className='text-2xl font-bold'>
								{(
									trends.reduce(
										(sum, t) => sum + (t as { accuracy: number }).accuracy,
										0
									) / trends.length
								).toFixed(1)}
								%
							</div>
							<div className='text-sm text-muted-foreground'>Avg Accuracy</div>
						</div>
						<div className='text-center'>
							<div className='text-2xl font-bold'>
								{trends.reduce(
									(sum, t) =>
										sum +
										(t as { questions_attempted: number }).questions_attempted,
									0
								)}
							</div>
							<div className='text-sm text-muted-foreground'>
								Total Questions
							</div>
						</div>
						<div className='text-center'>
							<div className='text-2xl font-bold'>
								{Math.max(
									...trends.map((t) => (t as { accuracy: number }).accuracy)
								).toFixed(1)}
								%
							</div>
							<div className='text-sm text-muted-foreground'>Best Day</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

// Compact version for smaller spaces
export function CompactPerformanceTrends({
	className = "",
}: Omit<
	PerformanceTrendsProps,
	"showCharts" | "refreshInterval" | "initialDays"
>) {
	const { user } = useAuth();
	const [trends, setTrends] = useState<PerformanceTrend[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!user) return;

		const loadData = async () => {
			try {
				const trendsData = await progressService.getPerformanceTrends(
					user.id,
					"7"
				);
				setTrends(trendsData as PerformanceTrend[]);
			} catch (err) {
				console.error("Failed to load compact performance trends:", err);
			} finally {
				setLoading(false);
			}
		};

		loadData();
	}, [user]);

	if (loading || trends.length === 0) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	const avgAccuracy =
		trends.reduce((sum, t) => sum + (t as { accuracy: number }).accuracy, 0) /
		trends.length;
	const recentTrends = trends.slice(-3);
	const olderTrends = trends.slice(-6, -3);
	const recentAvg =
		recentTrends.reduce(
			(sum, t) => sum + (t as { accuracy: number }).accuracy,
			0
		) / recentTrends.length;
	const olderAvg =
		olderTrends.reduce((sum, t) => sum + (t as { accuracy: number }).accuracy, 0) /
		olderTrends.length;
	const trend = recentAvg - olderAvg;

	return (
		<div className={`space-y-3 ${className}`}>
			<div className='flex items-center justify-between'>
				<span className='text-sm font-medium'>Performance Trend</span>
				<div className='flex items-center gap-1'>
					{trend > 0 ? (
						<TrendingUp className='h-4 w-4 text-green-600' />
					) : (
						<TrendingDown className='h-4 w-4 text-red-600' />
					)}
					<span
						className={`text-sm font-bold ${
							trend > 0 ? "text-green-600" : "text-red-600"
						}`}
					>
						{Math.abs(trend).toFixed(1)}%
					</span>
				</div>
			</div>
			<div className='text-center'>
				<div className='text-2xl font-bold'>{avgAccuracy.toFixed(1)}%</div>
				<div className='text-xs text-muted-foreground'>Average Accuracy</div>
			</div>
		</div>
	);
}
