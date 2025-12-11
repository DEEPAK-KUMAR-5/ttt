"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { QuestionService } from "@/lib/api-service";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	Clock,
	BookOpen,
	Target,
	Users,
	ArrowRight,
	Home,
	Filter,
	Play,
	Zap,
} from "lucide-react";
// Removed Supabase import - using mock data

interface Subject {
	id: string;
	name: string;
	description: string;
	question_count: number;
}

interface TestTemplate {
	id: string;
	name: string;
	description: string;
	total_questions: number;
	duration_minutes: number;
	difficulty: "easy" | "medium" | "hard" | "mixed";
}

export default function TestPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const [userStats, setUserStats] = useState({
		testsCompleted: 0,
		averageScore: 0,
	});
	const [loadingData, setLoadingData] = useState(true);

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	const loadUserStats = useCallback(async () => {
		if (!user) return;

		try {
			// Mock user stats
			setUserStats({
				testsCompleted: 5,
				averageScore: 78,
			});
		} catch (error) {
			console.error("Error loading user stats:", error);
		}
	}, [user]);

	const loadSubjects = async () => {
		try {
			setLoadingData(true);
			const response = await QuestionService.getSubjects();
			if (response.success && response.data) {
				setSubjects((response.data.subjects as Subject[]) || []);
			}
		} catch (error) {
			console.error("Error loading subjects:", error);
		} finally {
			setLoadingData(false);
		}
	};

	useEffect(() => {
		if (user) {
			loadSubjects();
			loadUserStats();
		}
	}, [user, loadUserStats]);

	const startFullMockTest = () => {
		router.push("/test/mock");
	};

	const startSubjectTest = (subjectId: string, subjectName: string) => {
		router.push(
			`/test/subject/${subjectId}?name=${encodeURIComponent(subjectName)}`
		);
	};

	const startCustomTest = () => {
		router.push("/test/custom");
	};

	if (loading || loadingData) {
		return null;
	}

	if (!user) {
		return null;
	}

	const testTemplates: TestTemplate[] = [
		{
			id: "full-mock",
			name: "Complete Mock Test",
			description: "Full DGCA examination simulation with 100 questions",
			total_questions: 100,
			duration_minutes: 120,
			difficulty: "mixed",
		},
		{
			id: "quick-practice",
			name: "Quick Practice",
			description: "Short practice session with 25 random questions",
			total_questions: 25,
			duration_minutes: 30,
			difficulty: "mixed",
		},
		{
			id: "speed-test",
			name: "Speed Test",
			description: "Fast-paced test with 50 questions in 45 minutes",
			total_questions: 50,
			duration_minutes: 45,
			difficulty: "medium",
		},
	];

	return (
		<MainLayout showNavbar={true}>
			<div className='min-h-screen bg-black pt-20'>
				{/* Background Effects */}
				<div className='absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none' />
				<div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,215,0,0.1)_0%,transparent_50%)] pointer-events-none' />

				<div className='container mx-auto px-6 py-8 relative z-10'>
					{/* Header with Navigation */}
					<div className='mb-8'>
						<div className='flex items-center gap-4 mb-6'>
							<Button
								variant='outline'
								size='sm'
								onClick={() => router.push("/dashboard")}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
							>
								<Home className='w-4 h-4 mr-2' />
								Dashboard
							</Button>
						</div>
						<h1 className='text-4xl font-bold text-white mb-3 tracking-tight'>
							Mock Test Platform
						</h1>
						<p className='text-slate-300 text-lg'>
							Choose your test type and start your DGCA preparation
						</p>
					</div>

					{/* Test Statistics */}
					<div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
										<BookOpen className='w-6 h-6 text-yellow-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-yellow-400'>
											{subjects.reduce(
												(sum, subject) => sum + subject.question_count,
												0
											)}
										</p>
										<p className='text-sm text-slate-300'>Total Questions</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-blue-400/10 flex items-center justify-center'>
										<Target className='w-6 h-6 text-blue-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-blue-400'>
											{subjects.length}
										</p>
										<p className='text-sm text-slate-300'>Subjects Available</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-green-400/10 flex items-center justify-center'>
										<Clock className='w-6 h-6 text-green-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-green-400'>
											{userStats.testsCompleted}
										</p>
										<p className='text-sm text-slate-300'>Tests Completed</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-purple-400/10 flex items-center justify-center'>
										<Users className='w-6 h-6 text-purple-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-purple-400'>
											{userStats.averageScore}%
										</p>
										<p className='text-sm text-slate-300'>Average Score</p>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Test Templates */}
					<div className='mb-12'>
						<h2 className='text-2xl font-bold text-white mb-6'>Test Types</h2>
						<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
							{testTemplates.map((template) => (
								<Card
									key={template.id}
									className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80 cursor-pointer group'
								>
									<CardHeader>
										<div className='flex items-center justify-between'>
											<CardTitle className='text-white group-hover:text-yellow-400 transition-colors'>
												{template.name}
											</CardTitle>
											<Badge
												variant='outline'
												className='border-yellow-400/30 text-yellow-400'
											>
												{template.difficulty}
											</Badge>
										</div>
										<CardDescription className='text-slate-300'>
											{template.description}
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className='space-y-4'>
											<div className='flex justify-between text-sm'>
												<span className='text-slate-400'>Questions:</span>
												<span className='text-yellow-400 font-medium'>
													{template.total_questions}
												</span>
											</div>
											<div className='flex justify-between text-sm'>
												<span className='text-slate-400'>Duration:</span>
												<span className='text-yellow-400 font-medium'>
													{template.duration_minutes} minutes
												</span>
											</div>
											<Button
												onClick={() => {
													if (template.id === "full-mock") {
														startFullMockTest();
													} else {
														startCustomTest();
													}
												}}
												className='w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold'
											>
												<Play className='w-4 h-4 mr-2' />
												Start Test
											</Button>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</div>

					{/* Subject-wise Tests */}
					<div className='mb-12'>
						<div className='flex items-center justify-between mb-6'>
							<h2 className='text-2xl font-bold text-white'>
								Subject-wise Practice
							</h2>
							<Button
								variant='outline'
								onClick={startCustomTest}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
							>
								<Filter className='w-4 h-4 mr-2' />
								Custom Test
							</Button>
						</div>
						<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
							{subjects.map((subject) => (
								<Card
									key={subject._id || subject.id}
									className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80 cursor-pointer group'
								>
									<CardHeader>
										<CardTitle className='text-white group-hover:text-yellow-400 transition-colors'>
											{subject.name}
										</CardTitle>
										<CardDescription className='text-slate-300'>
											{subject.description}
										</CardDescription>
									</CardHeader>
									<CardContent>
										<div className='space-y-4'>
											<div className='flex justify-between text-sm'>
												<span className='text-slate-400'>
													Available Questions:
												</span>
												<Badge
													variant='outline'
													className='border-green-400/30 text-green-400'
												>
													{subject.question_count}
												</Badge>
											</div>
											<Button
												onClick={() =>
													startSubjectTest(subject.id, subject.name)
												}
												disabled={subject.question_count === 0}
												className='w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold disabled:opacity-50 disabled:cursor-not-allowed'
											>
												<Zap className='w-4 h-4 mr-2' />
												Practice Subject
												<ArrowRight className='w-4 h-4 ml-2' />
											</Button>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</div>

					{/* Study Tips */}
					<Card className='bg-gradient-to-r from-yellow-400/10 to-yellow-500/10 border-yellow-400/20'>
						<CardHeader>
							<CardTitle className='text-white'>💡 Test Taking Tips</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-300'>
								<div>
									<h4 className='text-yellow-400 font-semibold mb-2'>
										Before Starting:
									</h4>
									<ul className='space-y-1 text-sm'>
										<li>• Ensure stable internet connection</li>
										<li>• Close unnecessary applications</li>
										<li>• Find a quiet environment</li>
										<li>• Keep water and snacks nearby</li>
									</ul>
								</div>
								<div>
									<h4 className='text-yellow-400 font-semibold mb-2'>
										During Test:
									</h4>
									<ul className='space-y-1 text-sm'>
										<li>• Read questions carefully</li>
										<li>• Manage your time effectively</li>
										<li>• Use elimination method for difficult questions</li>
										<li>• Review marked questions before submitting</li>
									</ul>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</MainLayout>
	);
}
