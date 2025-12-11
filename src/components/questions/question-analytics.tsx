"use client";

import React, { useState, useEffect, useCallback } from "react";
import { questionsService } from "../../lib/questions";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Alert, AlertDescription } from "../ui/alert";
import {
	BarChart3,
	TrendingUp,
	TrendingDown,
	Target,
	CheckCircle,
	XCircle,
	Loader2,
	AlertCircle,
	Eye,
	Brain,
	Zap,
} from "lucide-react";

interface QuestionAnalyticsProps {
	questionId?: string;
	subjectId?: string;
	topicId?: string;
	timeRange?: "7d" | "30d" | "90d" | "1y";
	className?: string;
}

interface AnalyticsData {
	total: number;
	correct: number;
	incorrect: number;
	accuracy: number;
	answers: Array<{
		id: string;
		user_id: string;
		question_id: string;
		selected_option_id: string;
		is_correct: boolean;
		time_spent: number;
		created_at: string;
	}>;
}

interface DifficultyStats {
	easy: number;
	medium: number;
	hard: number;
	total: number;
}

export function QuestionAnalytics({
	questionId,
	subjectId,
	topicId,
	timeRange = "30d",
	className = "",
}: QuestionAnalyticsProps) {
	const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
		null
	);
	const [difficultyStats, setDifficultyStats] =
		useState<DifficultyStats | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [selectedTimeRange, setSelectedTimeRange] = useState(timeRange);

	const loadAnalytics = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

		if (questionId) {
			const data = await questionsService.getQuestionAnalytics(questionId) as unknown as Record<string, unknown>;
			// Transform the data to match the expected interface
			const transformedData: AnalyticsData = {
				total: (typeof data.total === 'number' ? data.total : 0),
				correct: (typeof data.correct === 'number' ? data.correct : 0),
				incorrect: (typeof data.incorrect === 'number' ? data.incorrect : 0),
				accuracy: (typeof data.accuracy === 'number' ? data.accuracy : 0),
				answers: (Array.isArray(data.answers) ? data.answers : []).map((answer: unknown) => {
					const ans = answer as Record<string, unknown>;
					return {
						id: String(ans.id || ""),
						user_id: String(ans.user_id || ""),
						question_id: String(ans.question_id || ""),
						selected_option_id: String(ans.selected_option_id || ""),
						is_correct: Boolean(ans.is_correct),
						time_spent: Number(ans.time_spent || 0),
						created_at: String(ans.created_at || ""),
					};
				}),
			};
			setAnalyticsData(transformedData);
		} else {
				const stats = await questionsService.getDifficultyStats();
				setDifficultyStats(stats as DifficultyStats);
			}
		} catch (err) {
			setError("Failed to load analytics data");
			console.error(err);
		} finally {
			setLoading(false);
		}
	}, [questionId]);

	useEffect(() => {
		loadAnalytics();
	}, [questionId, subjectId, topicId, selectedTimeRange, loadAnalytics]);

	const getAccuracyColor = (accuracy: number) => {
		if (accuracy >= 80) return "text-green-600";
		if (accuracy >= 60) return "text-yellow-600";
		return "text-red-600";
	};

	const getAccuracyIcon = (accuracy: number) => {
		if (accuracy >= 80)
			return <TrendingUp className='w-4 h-4 text-green-600' />;
		if (accuracy >= 60) return <Target className='w-4 h-4 text-yellow-600' />;
		return <TrendingDown className='w-4 h-4 text-red-600' />;
	};

	if (loading) {
		return (
			<Card className={className}>
				<CardContent className='p-8 text-center'>
					<Loader2 className='h-8 w-8 animate-spin mx-auto mb-4' />
					<p className='text-muted-foreground'>Loading analytics...</p>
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

	return (
		<div className={`space-y-6 ${className}`}>
			<div className='flex items-center justify-between'>
				<div className='flex items-center gap-2'>
					<BarChart3 className='w-5 h-5' />
					<h2 className='text-xl font-semibold'>Question Analytics</h2>
				</div>

				<div className='flex gap-1'>
					{(["7d", "30d", "90d", "1y"] as const).map((range) => (
						<Button
							key={range}
							variant={selectedTimeRange === range ? "default" : "outline"}
							size='sm'
							onClick={() => setSelectedTimeRange(range)}
						>
							{range}
						</Button>
					))}
				</div>
			</div>

			{questionId && analyticsData && (
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
					<Card>
						<CardContent className='p-4'>
							<div className='flex items-center gap-2'>
								<Eye className='w-4 h-4 text-blue-600' />
								<div>
									<div className='text-2xl font-bold'>
										{analyticsData.total}
									</div>
									<div className='text-sm text-muted-foreground'>
										Total Attempts
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className='p-4'>
							<div className='flex items-center gap-2'>
								<CheckCircle className='w-4 h-4 text-green-600' />
								<div>
									<div className='text-2xl font-bold text-green-600'>
										{analyticsData.correct}
									</div>
									<div className='text-sm text-muted-foreground'>
										Correct Answers
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className='p-4'>
							<div className='flex items-center gap-2'>
								<XCircle className='w-4 h-4 text-red-600' />
								<div>
									<div className='text-2xl font-bold text-red-600'>
										{analyticsData.incorrect}
									</div>
									<div className='text-sm text-muted-foreground'>
										Incorrect Answers
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className='p-4'>
							<div className='flex items-center gap-2'>
								{getAccuracyIcon(analyticsData.accuracy)}
								<div>
									<div
										className={`text-2xl font-bold ${getAccuracyColor(
											analyticsData.accuracy
										)}`}
									>
										{analyticsData.accuracy.toFixed(1)}%
									</div>
									<div className='text-sm text-muted-foreground'>
										Accuracy Rate
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}

			{!questionId && difficultyStats && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Brain className='w-5 h-5' />
							Difficulty Distribution
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
							<div className='flex items-center gap-3 p-4 bg-green-50 rounded-lg'>
								<Target className='w-6 h-6 text-green-600' />
								<div className='flex-1'>
									<div className='text-lg font-semibold text-green-800'>
										{difficultyStats.easy}
									</div>
									<div className='text-sm text-green-600'>Easy Questions</div>
									<div className='text-xs text-green-500'>
										{(
											(difficultyStats.easy / difficultyStats.total) *
											100
										).toFixed(1)}
										% of total
									</div>
								</div>
							</div>

							<div className='flex items-center gap-3 p-4 bg-yellow-50 rounded-lg'>
								<TrendingUp className='w-6 h-6 text-yellow-600' />
								<div className='flex-1'>
									<div className='text-lg font-semibold text-yellow-800'>
										{difficultyStats.medium}
									</div>
									<div className='text-sm text-yellow-600'>
										Medium Questions
									</div>
									<div className='text-xs text-yellow-500'>
										{(
											(difficultyStats.medium / difficultyStats.total) *
											100
										).toFixed(1)}
										% of total
									</div>
								</div>
							</div>

							<div className='flex items-center gap-3 p-4 bg-red-50 rounded-lg'>
								<Zap className='w-6 h-6 text-red-600' />
								<div className='flex-1'>
									<div className='text-lg font-semibold text-red-800'>
										{difficultyStats.hard}
									</div>
									<div className='text-sm text-red-600'>Hard Questions</div>
									<div className='text-xs text-red-500'>
										{(
											(difficultyStats.hard / difficultyStats.total) *
											100
										).toFixed(1)}
										% of total
									</div>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

export function CompactQuestionAnalytics({
	questionId,
	className = "",
}: Pick<QuestionAnalyticsProps, "questionId" | "className">) {
	const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(
		null
	);
	const [loading, setLoading] = useState(true);

	const loadAnalytics = useCallback(async () => {
		try {
			setLoading(true);
			const data = await questionsService.getQuestionAnalytics(questionId!) as unknown as Record<string, unknown>;
			// Transform the data to match the expected interface
			const transformedData: AnalyticsData = {
				total: (typeof data.total === 'number' ? data.total : 0),
				correct: (typeof data.correct === 'number' ? data.correct : 0),
				incorrect: (typeof data.incorrect === 'number' ? data.incorrect : 0),
				accuracy: (typeof data.accuracy === 'number' ? data.accuracy : 0),
				answers: (Array.isArray(data.answers) ? data.answers : []).map((answer: unknown) => {
				const ans = answer as Record<string, unknown>;
				return {
					id: String(ans.id || ""),
					user_id: String(ans.user_id || ""),
					question_id: String(ans.question_id || ""),
					selected_option_id: String(ans.selected_option_id || ""),
					is_correct: Boolean(ans.is_correct),
					time_spent: Number(ans.time_spent || 0),
					created_at: String(ans.created_at || ""),
				};
			}),
			};
			setAnalyticsData(transformedData);
		} catch (err) {
			console.error(err);
		} finally {
			setLoading(false);
		}
	}, [questionId]);

	useEffect(() => {
		if (questionId) {
			loadAnalytics();
		}
	}, [questionId, loadAnalytics]);

	if (loading) {
		return (
			<div className={`flex items-center gap-2 ${className}`}>
				<Loader2 className='w-4 h-4 animate-spin' />
				<span className='text-sm text-muted-foreground'>Loading...</span>
			</div>
		);
	}

	if (!analyticsData) {
		return null;
	}

	return (
		<div className={`flex items-center gap-4 ${className}`}>
			<div className='flex items-center gap-1'>
				<Eye className='w-4 h-4 text-blue-600' />
				<span className='text-sm font-medium'>{analyticsData.total}</span>
			</div>

			<div className='flex items-center gap-1'>
				<CheckCircle className='w-4 h-4 text-green-600' />
				<span className='text-sm font-medium'>{analyticsData.correct}</span>
			</div>

			<div className='flex items-center gap-1'>
				<XCircle className='w-4 h-4 text-red-600' />
				<span className='text-sm font-medium'>{analyticsData.incorrect}</span>
			</div>

			<Badge variant='outline' className='text-xs'>
				{analyticsData.accuracy.toFixed(1)}% accuracy
			</Badge>
		</div>
	);
}
