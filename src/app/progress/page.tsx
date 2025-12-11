"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
	ChevronDown,
	Trophy,
	Target,
	CheckCircle,
	Circle,
	TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

interface ProgressStep {
	id: string;
	title: string;
	description: string;
	completed: boolean;
	completedAt?: string;
	order: number;
	category: string;
}

interface SubjectProgress {
	subject: string;
	totalQuestions: number;
	answeredQuestions: number;
	correctAnswers: number;
	averageScore: number;
	lastTestDate?: string;
}

interface Achievement {
	id: string;
	title: string;
	description: string;
	icon: string;
	unlockedAt?: string;
	progress: number;
	maxProgress: number;
}

export default function ProgressPage() {
	const [loadingData, setLoadingData] = useState(true);
	const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([]);
	const [subjectProgress, setSubjectProgress] = useState<SubjectProgress[]>([]);
	const [achievements, setAchievements] = useState<Achievement[]>([]);
	const [overallProgress, setOverallProgress] = useState(0);
	const [currentLevel, setCurrentLevel] = useState(1);

	useEffect(() => {
		loadProgressData();
	}, []);

	const loadProgressData = async () => {
		try {
			setLoadingData(true);

			// Mock data for demonstration - replace with actual API calls
			const mockProgressSteps: ProgressStep[] = [
				{
					id: "1",
					title: "Complete First Test",
					description: "Take your first practice test",
					completed: true,
					completedAt: "2024-01-15T10:30:00Z",
					order: 1,
					category: "Getting Started",
				},
				{
					id: "2",
					title: "Score 80% or Higher",
					description: "Achieve a score of 80% or higher on any test",
					completed: true,
					completedAt: "2024-01-20T14:45:00Z",
					order: 2,
					category: "Getting Started",
				},
				{
					id: "3",
					title: "Complete 10 Tests",
					description: "Take 10 practice tests",
					completed: false,
					order: 3,
					category: "Practice",
				},
				{
					id: "4",
					title: "Master Private Pilot",
					description: "Score 90% or higher on Private Pilot tests",
					completed: false,
					order: 4,
					category: "Mastery",
				},
			];

			const mockSubjectProgress: SubjectProgress[] = [
				{
					subject: "Private Pilot",
					totalQuestions: 100,
					answeredQuestions: 75,
					correctAnswers: 60,
					averageScore: 80,
					lastTestDate: "2024-01-20T14:45:00Z",
				},
				{
					subject: "Commercial Pilot",
					totalQuestions: 120,
					answeredQuestions: 45,
					correctAnswers: 36,
					averageScore: 80,
					lastTestDate: "2024-01-18T09:30:00Z",
				},
				{
					subject: "Instrument Rating",
					totalQuestions: 80,
					answeredQuestions: 30,
					correctAnswers: 24,
					averageScore: 80,
					lastTestDate: "2024-01-15T16:20:00Z",
				},
			];

			const mockAchievements: Achievement[] = [
				{
					id: "1",
					title: "First Steps",
					description: "Complete your first test",
					icon: "🎯",
					unlockedAt: "2024-01-15T10:30:00Z",
					progress: 1,
					maxProgress: 1,
				},
				{
					id: "2",
					title: "High Flyer",
					description: "Score 90% or higher on a test",
					icon: "🏆",
					unlockedAt: "2024-01-20T14:45:00Z",
					progress: 1,
					maxProgress: 1,
				},
				{
					id: "3",
					title: "Dedicated Learner",
					description: "Complete 50 tests",
					icon: "⭐",
					progress: 12,
					maxProgress: 50,
				},
				{
					id: "4",
					title: "Subject Master",
					description: "Master all subjects",
					icon: "🎓",
					progress: 1,
					maxProgress: 3,
				},
			];

			setProgressSteps(mockProgressSteps);
			setSubjectProgress(mockSubjectProgress);
			setAchievements(mockAchievements);

			// Calculate overall progress
			const completedSteps = mockProgressSteps.filter(
				(step) => step.completed
			).length;
			const totalSteps = mockProgressSteps.length;
			const progressPercentage = (completedSteps / totalSteps) * 100;
			setOverallProgress(progressPercentage);

			// Calculate current level (simplified)
			const level = Math.floor(progressPercentage / 25) + 1;
			setCurrentLevel(level);
		} catch (error) {
			console.error("Error loading progress data:", error);
			toast.error("Failed to load progress data");
		} finally {
			setLoadingData(false);
		}
	};

	const getCategoryIcon = (category: string) => {
		switch (category) {
			case "Getting Started":
				return <Target className='h-4 w-4' />;
			case "Practice":
				return <TrendingUp className='h-4 w-4' />;
			case "Mastery":
				return <Trophy className='h-4 w-4' />;
			default:
				return <Circle className='h-4 w-4' />;
		}
	};

	if (loadingData) {
		return (
			<div className='flex items-center justify-center min-h-screen'>
				<div className='text-center'>
					<div className='animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto'></div>
					<p className='mt-4 text-lg text-gray-600'>Loading your progress...</p>
				</div>
			</div>
		);
	}

	return (
		<div className='container mx-auto p-6 space-y-6'>
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Your Progress</h1>
					<p className='text-gray-600'>
						Track your learning journey and achievements
					</p>
				</div>
				<div className='text-right'>
					<div className='text-2xl font-bold'>Level {currentLevel}</div>
					<div className='text-sm text-gray-600'>Overall Progress</div>
				</div>
			</div>

			{/* Overall Progress Card */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<TrendingUp className='h-5 w-5' />
						Overall Progress
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						<div className='flex justify-between items-center'>
							<span className='text-sm font-medium'>Learning Journey</span>
							<span className='text-sm text-gray-600'>
								{Math.round(overallProgress)}%
							</span>
						</div>
						<Progress value={overallProgress} className='h-2' />
						<div className='grid grid-cols-3 gap-4 text-center'>
							<div>
								<div className='text-2xl font-bold text-blue-600'>
									{progressSteps.filter((s) => s.completed).length}
								</div>
								<div className='text-sm text-gray-600'>Steps Completed</div>
							</div>
							<div>
								<div className='text-2xl font-bold text-green-600'>
									{achievements.filter((a) => a.unlockedAt).length}
								</div>
								<div className='text-sm text-gray-600'>Achievements</div>
							</div>
							<div>
								<div className='text-2xl font-bold text-purple-600'>
									{subjectProgress.length}
								</div>
								<div className='text-sm text-gray-600'>Subjects</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			<Tabs defaultValue='steps' className='space-y-6'>
				<TabsList className='grid w-full grid-cols-3'>
					<TabsTrigger value='steps'>Learning Steps</TabsTrigger>
					<TabsTrigger value='subjects'>Subject Progress</TabsTrigger>
					<TabsTrigger value='achievements'>Achievements</TabsTrigger>
				</TabsList>

				{/* Learning Steps Tab */}
				<TabsContent value='steps' className='space-y-4'>
					{["Getting Started", "Practice", "Mastery"].map((category) => {
						const categorySteps = progressSteps.filter(
							(step) => step.category === category
						);
						const completedInCategory = categorySteps.filter(
							(step) => step.completed
						).length;
						const categoryProgress =
							(completedInCategory / categorySteps.length) * 100;

						return (
							<Card key={category}>
								<Collapsible>
									<CollapsibleTrigger asChild>
										<CardHeader className='cursor-pointer hover:bg-gray-50'>
											<div className='flex items-center justify-between'>
												<div className='flex items-center gap-3'>
													{getCategoryIcon(category)}
													<div>
														<CardTitle className='text-lg'>
															{category}
														</CardTitle>
														<p className='text-sm text-gray-600'>
															{completedInCategory} of {categorySteps.length}{" "}
															steps completed
														</p>
													</div>
												</div>
												<div className='flex items-center gap-2'>
													<Progress
														value={categoryProgress}
														className='w-24 h-2'
													/>
													<ChevronDown className='h-4 w-4' />
												</div>
											</div>
										</CardHeader>
									</CollapsibleTrigger>
									<CollapsibleContent>
										<CardContent className='pt-0'>
											<div className='space-y-3'>
												{categorySteps.map((step) => (
													<div
														key={step.id}
														className='flex items-center gap-3 p-3 border rounded-lg'
													>
														{step.completed ? (
															<CheckCircle className='h-5 w-5 text-green-600' />
														) : (
															<Circle className='h-5 w-5 text-gray-400' />
														)}
														<div className='flex-1'>
															<div className='font-medium'>{step.title}</div>
															<div className='text-sm text-gray-600'>
																{step.description}
															</div>
															{step.completedAt && (
																<div className='text-xs text-gray-500 mt-1'>
																	Completed:{" "}
																	{new Date(
																		step.completedAt
																	).toLocaleDateString()}
																</div>
															)}
														</div>
														{step.completed && (
															<Badge
																variant='default'
																className='bg-green-100 text-green-800'
															>
																Completed
															</Badge>
														)}
													</div>
												))}
											</div>
										</CardContent>
									</CollapsibleContent>
								</Collapsible>
							</Card>
						);
					})}
				</TabsContent>

				{/* Subject Progress Tab */}
				<TabsContent value='subjects' className='space-y-4'>
					{subjectProgress.map((subject, index) => (
						<Card key={index}>
							<CardHeader>
								<CardTitle className='flex items-center justify-between'>
									<span>{subject.subject}</span>
									<Badge variant='outline'>{subject.averageScore}%</Badge>
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className='space-y-4'>
									<div className='grid grid-cols-2 gap-4'>
										<div>
											<div className='text-sm text-gray-600'>
												Questions Answered
											</div>
											<div className='text-lg font-semibold'>
												{subject.answeredQuestions} / {subject.totalQuestions}
											</div>
										</div>
										<div>
											<div className='text-sm text-gray-600'>
												Correct Answers
											</div>
											<div className='text-lg font-semibold'>
												{subject.correctAnswers}
											</div>
										</div>
									</div>
									<div>
										<div className='flex justify-between text-sm mb-2'>
											<span>Progress</span>
											<span>
												{Math.round(
													(subject.answeredQuestions / subject.totalQuestions) *
														100
												)}
												%
											</span>
										</div>
										<Progress
											value={
												(subject.answeredQuestions / subject.totalQuestions) *
												100
											}
										/>
									</div>
									{subject.lastTestDate && (
										<div className='text-sm text-gray-600'>
											Last test:{" "}
											{new Date(subject.lastTestDate).toLocaleDateString()}
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					))}
				</TabsContent>

				{/* Achievements Tab */}
				<TabsContent value='achievements' className='space-y-4'>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
						{achievements.map((achievement) => (
							<Card key={achievement.id}>
								<CardContent className='p-6'>
									<div className='flex items-start gap-4'>
										<div className='text-4xl'>{achievement.icon}</div>
										<div className='flex-1'>
											<div className='flex items-center gap-2 mb-2'>
												<h3 className='font-semibold'>{achievement.title}</h3>
												{achievement.unlockedAt && (
													<Badge
														variant='default'
														className='bg-green-100 text-green-800'
													>
														Unlocked
													</Badge>
												)}
											</div>
											<p className='text-sm text-gray-600 mb-3'>
												{achievement.description}
											</p>
											{!achievement.unlockedAt && (
												<div>
													<div className='flex justify-between text-sm mb-1'>
														<span>Progress</span>
														<span>
															{achievement.progress} / {achievement.maxProgress}
														</span>
													</div>
													<Progress
														value={
															(achievement.progress / achievement.maxProgress) *
															100
														}
													/>
												</div>
											)}
											{achievement.unlockedAt && (
												<div className='text-xs text-gray-500 mt-2'>
													Unlocked:{" "}
													{new Date(
														achievement.unlockedAt
													).toLocaleDateString()}
												</div>
											)}
										</div>
									</div>
								</CardContent>
							</Card>
						))}
					</div>
				</TabsContent>
			</Tabs>
		</div>
	);
}
