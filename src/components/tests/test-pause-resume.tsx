"use client";

import React, { useState, useEffect } from "react";
import { testsService } from "../../lib/tests";
import { useAuth } from "../../contexts/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import {
	Play,
	Pause,
	Clock,
	AlertTriangle,
	Loader2,
	AlertCircle,
	Info,
} from "lucide-react";
// Removed Supabase import - using API service instead

interface TestPauseResumeProps {
	testInstanceId: string;
	onPauseStateChange?: (isPaused: boolean) => void;
	showTimer?: boolean;
	className?: string;
}

export function TestPauseResume({
	testInstanceId,
	onPauseStateChange,
	showTimer = true,
	className = "",
}: TestPauseResumeProps) {
	const { user } = useAuth();
	const [isPaused, setIsPaused] = useState(false);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [pauseStartTime, setPauseStartTime] = useState<Date | null>(null);
	const [totalPauseTime, setTotalPauseTime] = useState(0);

	useEffect(() => {
		if (!testInstanceId || !user) return;

		// Load initial status
		const loadStatus = async () => {
			try {
				// Mock status for now - would be replaced with actual API call
				setIsPaused(false);
			} catch (err) {
				console.error("Failed to load test status:", err);
			}
		};

		loadStatus();

		return () => {
			// Cleanup if needed
		};
	}, [testInstanceId, user, isPaused, onPauseStateChange, pauseStartTime]);

	const handlePauseResume = async () => {
		if (!user) return;

		try {
			setLoading(true);
			setError(null);

			if (isPaused) {
				await testsService.resumeTest(testInstanceId, user._id);
			} else {
				await testsService.pauseTest(testInstanceId, user._id);
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to pause/resume test"
			);
		} finally {
			setLoading(false);
		}
	};

	const formatPauseTime = (milliseconds: number) => {
		const seconds = Math.floor(milliseconds / 1000);
		const minutes = Math.floor(seconds / 60);
		const hours = Math.floor(minutes / 60);

		if (hours > 0) {
			return `${hours}h ${minutes % 60}m`;
		}
		if (minutes > 0) {
			return `${minutes}m ${seconds % 60}s`;
		}
		return `${seconds}s`;
	};

	const getCurrentPauseDuration = () => {
		if (!pauseStartTime) return 0;
		return Date.now() - pauseStartTime.getTime();
	};

	return (
		<Card className={className}>
			<CardHeader>
				<CardTitle className='flex items-center justify-between'>
					<div className='flex items-center gap-2'>
						{isPaused ? (
							<Pause className='w-5 h-5' />
						) : (
							<Play className='w-5 h-5' />
						)}
						Test Control
					</div>
					<Badge variant={isPaused ? "secondary" : "default"}>
						{isPaused ? "Paused" : "Active"}
					</Badge>
				</CardTitle>
			</CardHeader>
			<CardContent className='space-y-4'>
				{/* Pause/Resume Button */}
				<Button
					onClick={handlePauseResume}
					disabled={loading}
					variant={isPaused ? "default" : "outline"}
					className='w-full flex items-center gap-2'
				>
					{loading ? (
						<Loader2 className='w-4 h-4 animate-spin' />
					) : isPaused ? (
						<Play className='w-4 h-4' />
					) : (
						<Pause className='w-4 h-4' />
					)}
					{loading ? "Processing..." : isPaused ? "Resume Test" : "Pause Test"}
				</Button>

				{/* Pause Information */}
				{isPaused && (
					<Alert>
						<Info className='h-4 w-4' />
						<AlertDescription>
							Your test is currently paused. You can resume at any time.
						</AlertDescription>
					</Alert>
				)}

				{/* Timer Display */}
				{showTimer && (isPaused || totalPauseTime > 0) && (
					<div className='space-y-2'>
						<div className='flex items-center justify-between p-3 bg-gray-50 rounded-lg'>
							<div className='flex items-center gap-2'>
								<Clock className='w-4 h-4 text-blue-600' />
								<span className='text-sm font-medium'>Pause Time</span>
							</div>
							<div className='text-lg font-bold text-blue-600'>
								{formatPauseTime(totalPauseTime + getCurrentPauseDuration())}
							</div>
						</div>

						{isPaused && (
							<div className='text-xs text-muted-foreground text-center'>
								Paused since {pauseStartTime?.toLocaleTimeString()}
							</div>
						)}
					</div>
				)}

				{/* Error Display */}
				{error && (
					<Alert variant='destructive'>
						<AlertCircle className='h-4 w-4' />
						<AlertDescription>{error}</AlertDescription>
					</Alert>
				)}

				{/* Pause Guidelines */}
				<div className='pt-4 border-t'>
					<div className='text-xs text-muted-foreground space-y-1'>
						<div className='flex items-center gap-2'>
							<AlertTriangle className='w-3 h-3' />
							<span>Pausing will stop the timer</span>
						</div>
						<div className='flex items-center gap-2'>
							<Info className='w-3 h-3' />
							<span>You can pause up to 3 times per test</span>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

// Compact version for smaller spaces
export function CompactPauseResume({
	testInstanceId,
	onPauseStateChange,
	className = "",
}: Omit<TestPauseResumeProps, "showTimer">) {
	const { user } = useAuth();
	const [isPaused, setIsPaused] = useState(false);
	const [loading, setLoading] = useState(false);

	useEffect(() => {
		if (!testInstanceId || !user) return;

		// Mock status for now - would be replaced with actual API call
		setIsPaused(false);

		return () => {
			// Cleanup if needed
		};
	}, [testInstanceId, user, onPauseStateChange]);

	const handlePauseResume = async () => {
		if (!user) return;

		try {
			setLoading(true);
			if (isPaused) {
				await testsService.resumeTest(testInstanceId, user._id);
			} else {
				await testsService.pauseTest(testInstanceId, user._id);
			}
		} catch (err) {
			console.error("Failed to pause/resume test:", err);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className={`flex items-center gap-2 ${className}`}>
			<Button
				onClick={handlePauseResume}
				disabled={loading}
				variant={isPaused ? "default" : "outline"}
				size='sm'
				className='flex items-center gap-2'
			>
				{loading ? (
					<Loader2 className='w-3 h-3 animate-spin' />
				) : isPaused ? (
					<Play className='w-3 h-3' />
				) : (
					<Pause className='w-3 h-3' />
				)}
				{isPaused ? "Resume" : "Pause"}
			</Button>

			<Badge variant={isPaused ? "secondary" : "default"} className='text-xs'>
				{isPaused ? "Paused" : "Active"}
			</Badge>
		</div>
	);
}
