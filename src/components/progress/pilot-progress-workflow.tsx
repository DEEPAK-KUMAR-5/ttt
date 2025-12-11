"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import {
	progressService,
	type PilotProgressStep,
	type UserPilotProgress,
} from "../../lib/progress";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import { Textarea } from "../ui/textarea";
import { Checkbox } from "../ui/checkbox";
import {
	CheckCircle,
	Circle,
	Clock,
	AlertTriangle,
	Loader2,
	AlertCircle,
	RefreshCw,
	BookOpen,
	Award,
	Target,
	Calendar,
	FileText,
	Edit,
	Save,
	X,
	Play,
	Pause,
	Flag,
} from "lucide-react";
// Removed Supabase import - using API service instead

interface PilotProgressWorkflowProps {
	className?: string;
	showDetails?: boolean;
	refreshInterval?: number;
}

export function PilotProgressWorkflow({
	className = "",
	showDetails = true,
	refreshInterval = 30000,
}: PilotProgressWorkflowProps) {
	const { user } = useAuth();
	const [steps, setSteps] = useState<PilotProgressStep[]>([]);
	const [userProgress, setUserProgress] = useState<UserPilotProgress[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
	const [editingStep, setEditingStep] = useState<string | null>(null);
	const [editingNotes, setEditingNotes] = useState<string>("");
	const [updatingStep, setUpdatingStep] = useState<string | null>(null);

	useEffect(() => {
		if (!user) return;

		// Load initial data
		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				const [stepsData, progressData] = await Promise.all([
					progressService.getProgressSteps(user._id),
					progressService.getPilotProgress(user._id),
				]);

				setSteps(
					stepsData as {
						step_id: string;
						title: string;
						description: string;
						order: number;
						is_required: boolean;
						estimated_time: number;
					}[]
				);
				setUserProgress(
					progressData as {
						step_id: string;
						is_completed: boolean;
						completed_at?: string;
						progress_percentage: number;
					}[]
				);
				setLastUpdated(new Date());
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to load pilot progress"
				);
			} finally {
				setLoading(false);
			}
		};

		// Set up polling for regular updates
		const refreshTimer = setInterval(loadData, refreshInterval);

		return () => {
			clearInterval(refreshTimer);
		};
	}, [user, refreshInterval]);

	const handleRefresh = async () => {
		if (!user) return;
		try {
			setLoading(true);
			const [stepsData, progressData] = await Promise.all([
				progressService.getProgressSteps(user._id),
				progressService.getPilotProgress(user._id),
			]);
			setSteps(
				stepsData as {
					step_id: string;
					title: string;
					description: string;
					order: number;
					is_required: boolean;
					estimated_time: number;
				}[]
			);
			setUserProgress(
				progressData as {
					step_id: string;
					is_completed: boolean;
					completed_at?: string;
					progress_percentage: number;
				}[]
			);
			setLastUpdated(new Date());
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to refresh data");
		} finally {
			setLoading(false);
		}
	};

	const handleStepToggle = async (stepId: string, isCompleted: boolean) => {
		if (!user) return;
		try {
			setUpdatingStep(stepId);
			await progressService.updatePilotProgress(
				user._id,
				stepId,
				isCompleted ? 1 : 0,
				10
			);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update step");
		} finally {
			setUpdatingStep(null);
		}
	};

	const handleEditNotes = (stepId: string, currentNotes: string) => {
		setEditingStep(stepId);
		setEditingNotes(currentNotes || "");
	};

	const handleSaveNotes = async (stepId: string) => {
		if (!user) return;
		try {
			setUpdatingStep(stepId);
			const currentProgress = userProgress.find(
				(p) => (p as { step_id: string }).step_id === stepId
			);
			const isCompleted =
				(currentProgress as { is_completed?: boolean })?.is_completed || false;
			await progressService.updatePilotProgress(
				user._id,
				stepId,
				isCompleted ? 1 : 0,
				editingNotes.length
			);
			setEditingStep(null);
			setEditingNotes("");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save notes");
		} finally {
			setUpdatingStep(null);
		}
	};

	const handleCancelEdit = () => {
		setEditingStep(null);
		setEditingNotes("");
	};

	const getStepProgress = (stepId: string) => {
		return userProgress.find(
			(p) => (p as { step_id: string }).step_id === stepId
		);
	};

	const getOverallProgress = () => {
		if (steps.length === 0) return 0;
		const completedSteps = userProgress.filter(
			(p) => (p as { is_completed: boolean }).is_completed
		).length;
		return (completedSteps / steps.length) * 100;
	};

	const getStepStatus = (step: PilotProgressStep) => {
		const progress = getStepProgress(step.id);
		if ((progress as { is_completed?: boolean })?.is_completed)
			return "completed";
		if (progress) return "in_progress";
		return "not_started";
	};

	const getStatusIcon = (status: string) => {
		switch (status) {
			case "completed":
				return <CheckCircle className='h-5 w-5 text-green-600' />;
			case "in_progress":
				return <Play className='h-5 w-5 text-blue-600' />;
			default:
				return <Circle className='h-5 w-5 text-gray-400' />;
		}
	};

	const getStatusBadgeVariant = (status: string) => {
		switch (status) {
			case "completed":
				return "default";
			case "in_progress":
				return "secondary";
			default:
				return "outline";
		}
	};

	const getStatusText = (status: string) => {
		switch (status) {
			case "completed":
				return "Completed";
			case "in_progress":
				return "In Progress";
			default:
				return "Not Started";
		}
	};

	const formatDate = (dateString: string | null) => {
		if (!dateString) return "Not completed";
		return new Date(dateString).toLocaleDateString();
	};

	if (loading && steps.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-12'>
					<Loader2 className='h-8 w-8 animate-spin' />
					<span className='ml-3'>Loading pilot progress...</span>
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

	if (steps.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='p-6 text-center'>
					<BookOpen className='h-12 w-12 text-gray-400 mx-auto mb-4' />
					<p className='text-gray-600'>No pilot training steps available</p>
					<p className='text-sm text-muted-foreground'>
						Contact your instructor to set up training steps
					</p>
				</CardContent>
			</Card>
		);
	}

	const overallProgress = getOverallProgress();

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Pilot Training Progress</h1>
					<p className='text-muted-foreground'>
						Track your progress through pilot training steps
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

			{/* Overall Progress */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Target className='h-5 w-5' />
						Overall Progress
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						<div className='flex items-center justify-between'>
							<span className='text-sm font-medium'>Training Completion</span>
							<span className='text-lg font-bold'>
								{overallProgress.toFixed(1)}%
							</span>
						</div>
						<Progress value={overallProgress} className='h-3' />
						<div className='flex items-center justify-between text-sm text-muted-foreground'>
							<span>
								{
									userProgress.filter(
										(p) => (p as { is_completed: boolean }).is_completed
									).length
								}{" "}
								of {steps.length} steps completed
							</span>
							<span>
								{steps.length -
									userProgress.filter(
										(p) => (p as { is_completed: boolean }).is_completed
									).length}{" "}
								remaining
							</span>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Training Steps */}
			<div className='space-y-4'>
				{steps.map((step, index) => {
					const status = getStepStatus(step);
					const progress = getStepProgress(step.id);
					const isEditing = editingStep === step.id;
					const isUpdating = updatingStep === step.id;

					return (
						<Card key={step.id} className='transition-all hover:shadow-md'>
							<CardHeader>
								<div className='flex items-start justify-between'>
									<div className='flex items-start gap-3 flex-1'>
										<div className='flex items-center gap-2 mt-1'>
											<span className='text-sm font-medium text-muted-foreground'>
												Step {index + 1}
											</span>
											{getStatusIcon(status)}
										</div>
										<div className='flex-1'>
											<CardTitle className='text-lg'>
												{(step as { step_name?: string }).step_name ||
													step.title}
											</CardTitle>
											<p className='text-muted-foreground mt-1'>
												{(step as { step_description?: string })
													.step_description || step.description}
											</p>
										</div>
									</div>
									<div className='flex items-center gap-2'>
										<Badge variant={getStatusBadgeVariant(status)}>
											{getStatusText(status)}
										</Badge>
										{false && (
											<div className='flex items-center gap-1 text-sm text-muted-foreground'>
												<Clock className='h-4 w-4' />
												<span>N/A</span>
											</div>
										)}
									</div>
								</div>
							</CardHeader>
							<CardContent className='space-y-4'>
								{/* Step Details */}
								{showDetails && (
									<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
										<div className='space-y-2'>
											<h4 className='font-medium flex items-center gap-2'>
												<FileText className='h-4 w-4' />
												Requirements
											</h4>
											<div className='text-sm text-muted-foreground'>
												{"No specific requirements listed"}
											</div>
										</div>
										<div className='space-y-2'>
											<h4 className='font-medium flex items-center gap-2'>
												<Calendar className='h-4 w-4' />
												Timeline
											</h4>
											<div className='text-sm text-muted-foreground'>
												{false ? (
													<span>Estimated N/A hours</span>
												) : (
													<span>No time estimate provided</span>
												)}
											</div>
										</div>
									</div>
								)}

								{/* Progress Controls */}
								<div className='flex items-center justify-between'>
									<div className='flex items-center gap-3'>
										<Checkbox
											checked={
												(progress as { is_completed?: boolean })
													?.is_completed || false
											}
											onCheckedChange={(checked) =>
												handleStepToggle(step.id, checked as boolean)
											}
											disabled={isUpdating}
										/>
										<span className='text-sm font-medium'>
											Mark as{" "}
											{(progress as { is_completed?: boolean })?.is_completed
												? "incomplete"
												: "complete"}
										</span>
									</div>
									{(progress as { completed_at?: string })?.completed_at && (
										<div className='text-sm text-muted-foreground'>
											Completed:{" "}
											{formatDate(
												(progress as { completed_at?: string }).completed_at
											)}
										</div>
									)}
								</div>

								{/* Notes Section */}
								<div className='space-y-2'>
									<div className='flex items-center justify-between'>
										<h4 className='font-medium flex items-center gap-2'>
											<Edit className='h-4 w-4' />
											Notes
										</h4>
										{!isEditing && (
											<Button
												variant='ghost'
												size='sm'
												onClick={() =>
													handleEditNotes(step.id, progress?.notes || "")
												}
											>
												<Edit className='h-4 w-4' />
											</Button>
										)}
									</div>

									{isEditing ? (
										<div className='space-y-2'>
											<Textarea
												value={editingNotes}
												onChange={(e) => setEditingNotes(e.target.value)}
												placeholder='Add notes about this training step...'
												rows={3}
											/>
											<div className='flex gap-2'>
												<Button
													size='sm'
													onClick={() => handleSaveNotes(step.id)}
													disabled={isUpdating}
												>
													{isUpdating ? (
														<Loader2 className='h-4 w-4 animate-spin' />
													) : (
														<Save className='h-4 w-4' />
													)}
													Save
												</Button>
												<Button
													variant='outline'
													size='sm'
													onClick={handleCancelEdit}
												>
													<X className='h-4 w-4' />
													Cancel
												</Button>
											</div>
										</div>
									) : (
										<div className='text-sm text-muted-foreground min-h-[3rem] p-2 bg-gray-50 rounded'>
											{progress?.notes || "No notes added yet"}
										</div>
									)}
								</div>

								{/* Loading State */}
								{isUpdating && (
									<div className='flex items-center gap-2 text-sm text-muted-foreground'>
										<Loader2 className='h-4 w-4 animate-spin' />
										Updating...
									</div>
								)}
							</CardContent>
						</Card>
					);
				})}
			</div>

			{/* Completion Summary */}
			{overallProgress === 100 && (
				<Card className='border-green-200 bg-green-50'>
					<CardContent className='p-6 text-center'>
						<Award className='h-12 w-12 text-green-600 mx-auto mb-4' />
						<h3 className='text-lg font-semibold text-green-800 mb-2'>
							Congratulations!
						</h3>
						<p className='text-green-700'>
							You have completed all pilot training steps. You&apos;re ready for
							the next phase!
						</p>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

// Compact version for smaller spaces
export function CompactPilotProgress({
	className = "",
}: Omit<PilotProgressWorkflowProps, "showDetails" | "refreshInterval">) {
	const { user } = useAuth();
	const [steps, setSteps] = useState<PilotProgressStep[]>([]);
	const [userProgress, setUserProgress] = useState<UserPilotProgress[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!user) return;

		const loadData = async () => {
			try {
				const [stepsData, progressData] = await Promise.all([
					progressService.getProgressSteps(user._id),
					progressService.getPilotProgress(user._id),
				]);
				setSteps(
					stepsData as {
						step_id: string;
						title: string;
						description: string;
						order: number;
						is_required: boolean;
						estimated_time: number;
					}[]
				);
				setUserProgress(
					progressData as {
						step_id: string;
						is_completed: boolean;
						completed_at?: string;
						progress_percentage: number;
					}[]
				);
			} catch (err) {
				console.error("Failed to load compact pilot progress:", err);
			} finally {
				setLoading(false);
			}
		};

		loadData();
	}, [user]);

	if (loading || steps.length === 0) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	const completedSteps = userProgress.filter(
		(p) => (p as { is_completed: boolean }).is_completed
	).length;
	const overallProgress =
		steps.length > 0 ? (completedSteps / steps.length) * 100 : 0;

	return (
		<div className={`space-y-3 ${className}`}>
			<div className='flex items-center justify-between'>
				<span className='text-sm font-medium'>Pilot Training</span>
				<span className='text-sm text-muted-foreground'>
					{completedSteps}/{steps.length}
				</span>
			</div>
			<Progress value={overallProgress} className='h-2' />
			<div className='text-xs text-muted-foreground'>
				{overallProgress.toFixed(1)}% complete
			</div>
		</div>
	);
}
