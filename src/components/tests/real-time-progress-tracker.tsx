"use client";

import React, { useState, useEffect } from "react";
import { testsService } from "../../lib/tests";
import type { TestProgress } from "../../lib/api-types";
import { useAuth } from "../../contexts/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Progress } from "../ui/progress";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import {
	Clock,
	CheckCircle,
	Target,
	TrendingUp,
	Loader2,
	AlertCircle,
	Play,
	Pause,
	RotateCcw,
} from "lucide-react";
// Removed Supabase import - using API service instead

interface RealTimeProgressTrackerProps {
	testInstanceId: string;
	onProgressUpdate?: (progress: TestProgress) => void;
	showDetails?: boolean;
	className?: string;
}

export function RealTimeProgressTracker({
	testInstanceId,
	onProgressUpdate,
	showDetails = true,
	className = "",
}: RealTimeProgressTrackerProps) {
	const { user } = useAuth();
	const [progress, setProgress] = useState<TestProgress | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [isPaused, setIsPaused] = useState(false);
	const [timeRemaining, setTimeRemaining] = useState(0);

	useEffect(() => {
		if (!testInstanceId || !user) return;

		// Initial load
		const loadProgress = async () => {
			try {
				setLoading(true);
				setError(null);
				const progressData = await testsService.getTestProgress(
					testInstanceId,
					user._id
				);
				if (progressData) {
					setProgress(progressData);
					setTimeRemaining(progressData.time_remaining);
					setIsPaused(
						(progressData.status as { status?: string }).status === "paused"
					);
					onProgressUpdate?.(progressData);
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to load progress"
				);
			} finally {
				setLoading(false);
			}
		};

		// Set up progress polling (fallback)
		const progressInterval = setInterval(loadProgress, 10000); // Every 10 seconds

		// Set up time countdown
		const timeInterval = setInterval(() => {
			if (!isPaused && timeRemaining > 0) {
				setTimeRemaining((prev) => Math.max(0, prev - 1));
			}
		}, 1000);

		return () => {
			clearInterval(progressInterval);
			clearInterval(timeInterval);
		};
	}, [testInstanceId, user, isPaused, onProgressUpdate, timeRemaining]);

	const handlePauseResume = async () => {
		if (!user) return;

		try {
			if (isPaused) {
				await testsService.resumeTest(testInstanceId, user.id);
				setIsPaused(false);
			} else {
				await testsService.pauseTest(testInstanceId, user.id);
				setIsPaused(true);
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to pause/resume test"
			);
		}
	};

	const formatTime = (seconds: number) => {
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor((seconds % 3600) / 60);
		const secs = seconds % 60;

		if (hours > 0) {
			return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
				.toString()
				.padStart(2, "0")}`;
		}
		return `${minutes}:${secs.toString().padStart(2, "0")}`;
	};

	const getProgressPercentage = () => {
		if (!progress) return 0;
		return progress.total_questions > 0
			? (progress.questions_answered / progress.total_questions) * 100
			: 0;
	};

	const getAccuracyColor = (accuracy: number) => {
		if (accuracy >= 80) return "text-green-600";
		if (accuracy >= 60) return "text-yellow-600";
		return "text-red-600";
	};

	if (loading) {
		return (
			<Card className={className}>
				<CardContent className='p-6 text-center'>
					<Loader2 className='h-8 w-8 animate-spin mx-auto mb-4' />
					<p className='text-muted-foreground'>Loading progress...</p>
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

	if (!progress) {
		return (
			<Card className={className}>
				<CardContent className='p-6 text-center'>
					<AlertCircle className='h-8 w-8 text-gray-400 mx-auto mb-4' />
					<p className='text-muted-foreground'>No progress data available</p>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className={className}>
			<CardHeader>
				<CardTitle className='flex items-center justify-between'>
					<div className='flex items-center gap-2'>
						<TrendingUp className='w-5 h-5' />
						Test Progress
					</div>
					<Badge variant={isPaused ? "secondary" : "default"}>
						{isPaused ? "Paused" : "Active"}
					</Badge>
				</CardTitle>
			</CardHeader>
			<CardContent className='space-y-4'>
				{/* Progress Bar */}
				<div className='space-y-2'>
					<div className='flex justify-between text-sm'>
						<span>Progress</span>
						<span>
							{progress.questions_answered} / {progress.total_questions}
						</span>
					</div>
					<Progress value={getProgressPercentage()} className='h-3' />
					<div className='text-xs text-muted-foreground'>
						{getProgressPercentage().toFixed(1)}% complete
					</div>
				</div>

				{/* Time Remaining */}
				<div className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'>
					<div className='flex items-center gap-2'>
						<Clock className='w-4 h-4 text-blue-600' />
						<span className='text-sm font-medium'>Time Remaining</span>
					</div>
					<div
						className={`text-lg font-bold ${
							timeRemaining < 300 ? "text-red-600" : "text-gray-900"
						}`}
					>
						{formatTime(timeRemaining)}
					</div>
				</div>

				{/* Accuracy */}
				<div className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'>
					<div className='flex items-center gap-2'>
						<Target className='w-4 h-4 text-green-600' />
						<span className='text-sm font-medium'>Accuracy</span>
					</div>
					<div
						className={`text-lg font-bold ${getAccuracyColor(
							progress.accuracy || 0
						)}`}
					>
						{(progress.accuracy || 0).toFixed(1)}%
					</div>
				</div>

				{/* Control Buttons */}
				<div className='flex gap-2 pt-2'>
					<button
						onClick={handlePauseResume}
						className='flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors'
					>
						{isPaused ? (
							<Play className='w-4 h-4' />
						) : (
							<Pause className='w-4 h-4' />
						)}
						{isPaused ? "Resume" : "Pause"}
					</button>
				</div>

				{/* Detailed Stats */}
				{showDetails && (
					<div className='pt-4 border-t'>
						<div className='grid grid-cols-2 gap-4 text-sm'>
							<div className='text-center p-2 bg-green-50 rounded'>
								<div className='text-lg font-bold text-green-600'>
									{Math.round(
										((progress.accuracy || 0) / 100) *
											progress.questions_answered
									)}
								</div>
								<div className='text-muted-foreground'>Correct</div>
							</div>
							<div className='text-center p-2 bg-red-50 rounded'>
								<div className='text-lg font-bold text-red-600'>
									{progress.questions_answered -
										Math.round(
											((progress.accuracy || 0) / 100) *
												progress.questions_answered
										)}
								</div>
								<div className='text-muted-foreground'>Incorrect</div>
							</div>
						</div>
					</div>
				)}
			</CardContent>
		</Card>
	);
}

// Compact version for smaller spaces
export function CompactProgressTracker({
	testInstanceId,
	onProgressUpdate,
	className = "",
}: Omit<RealTimeProgressTrackerProps, "showDetails">) {
	const { user } = useAuth();
	const [progress, setProgress] = useState<TestProgress | null>(null);
	const [timeRemaining, setTimeRemaining] = useState(0);

	useEffect(() => {
		if (!testInstanceId || !user) return;

		const loadProgress = async () => {
			try {
				const progressData = await testsService.getTestProgress(
					testInstanceId,
					user._id
				);
				if (progressData) {
					setProgress(progressData);
					setTimeRemaining(progressData.time_remaining);
					onProgressUpdate?.(progressData);
				}
			} catch (err) {
				console.error("Failed to load progress:", err);
			}
		};

		loadProgress();
		const interval = setInterval(loadProgress, 30000); // Every 30 seconds

		return () => clearInterval(interval);
	}, [testInstanceId, user, onProgressUpdate]);

	if (!progress) return null;

	const formatTime = (seconds: number) => {
		const minutes = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${minutes}:${secs.toString().padStart(2, "0")}`;
	};

	return (
		<div className={`flex items-center gap-4 ${className}`}>
			<div className='flex items-center gap-1'>
				<CheckCircle className='w-4 h-4 text-green-600' />
				<span className='text-sm font-medium'>
					{progress.questions_answered}/{progress.total_questions}
				</span>
			</div>

			<div className='flex items-center gap-1'>
				<Clock className='w-4 h-4 text-blue-600' />
				<span className='text-sm font-medium'>{formatTime(timeRemaining)}</span>
			</div>

			<div className='flex items-center gap-1'>
				<Target className='w-4 h-4 text-green-600' />
				<span className='text-sm font-medium'>
					{(progress.accuracy || 0).toFixed(1)}%
				</span>
			</div>
		</div>
	);
}
