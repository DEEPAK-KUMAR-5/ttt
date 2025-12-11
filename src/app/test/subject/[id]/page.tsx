"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, Suspense, useCallback } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { AviationLoading } from "@/components/ui/aviation-loading";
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
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	BookOpen,
	Clock,
	Target,
	Play,
	Home,
	ArrowLeft,
	BarChart3,
} from "lucide-react";
// Removed Supabase import - using mock data
import { toast } from "sonner";

interface Subject {
	id: string;
	name: string;
	description: string;
	question_count: number;
}

interface Topic {
	id: string;
	name: string;
	question_count: number;
}

function SubjectTestPageContent() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const params = useParams();
	const [subject, setSubject] = useState<Subject | null>(null);
	const [topics, setTopics] = useState<Topic[]>([]);
	const [testConfig, setTestConfig] = useState({
		duration: "30",
		questionCount: "25",
		difficulty: "mixed",
	});
	const [loadingData, setLoadingData] = useState(true);

	const subjectId = params.id as string;

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	const loadSubjectData = useCallback(async () => {
		try {
			// Mock subject data based on subjectId
			const mockSubjects = {
				subj1: {
					id: "subj1",
					name: "Flight Instruments",
					description: "Basic flight instruments and their functions",
					question_count: 25,
				},
				subj2: {
					id: "subj2",
					name: "Navigation",
					description: "Navigation procedures and techniques",
					question_count: 30,
				},
				subj3: {
					id: "subj3",
					name: "Weather",
					description: "Weather patterns and aviation meteorology",
					question_count: 20,
				},
			};

			const subjectData = mockSubjects[subjectId as keyof typeof mockSubjects];
			if (subjectData) {
				setSubject(subjectData);
			}

			// Mock topics data
			const mockTopics = {
				subj1: [
					{ id: "topic1", name: "Altimeter", question_count: 8 },
					{ id: "topic2", name: "Airspeed Indicator", question_count: 7 },
					{ id: "topic3", name: "Attitude Indicator", question_count: 10 },
				],
				subj2: [
					{ id: "topic4", name: "VOR Navigation", question_count: 12 },
					{ id: "topic5", name: "GPS Navigation", question_count: 10 },
					{ id: "topic6", name: "Dead Reckoning", question_count: 8 },
				],
				subj3: [
					{ id: "topic7", name: "Weather Systems", question_count: 8 },
					{ id: "topic8", name: "Clouds", question_count: 7 },
					{ id: "topic9", name: "Icing", question_count: 5 },
				],
			};

			const topicsData = mockTopics[subjectId as keyof typeof mockTopics] || [];
			setTopics(topicsData);
		} catch (error) {
			console.error("Error loading subject data:", error);
			toast.error("Failed to load subject data");
		} finally {
			setLoadingData(false);
		}
	}, [subjectId]);

	useEffect(() => {
		if (user && subjectId) {
			loadSubjectData();
		}
	}, [user, subjectId, loadSubjectData]);

	const startSubjectTest = () => {
		if (!subject || subject.question_count === 0) {
			toast.error("No questions available for this subject");
			return;
		}

		if (parseInt(testConfig.questionCount) > subject.question_count) {
			toast.error(
				`Only ${subject.question_count} questions available for this subject`
			);
			return;
		}

		// Navigate to test with subject configuration
		const params = new URLSearchParams({
			subjects: subjectId,
			duration: testConfig.duration,
			questions: testConfig.questionCount,
			difficulty: testConfig.difficulty,
			type: "subject",
		});

		router.push(`/test/custom/start?${params.toString()}`);
	};

	if (loading || loadingData) {
		return <AviationLoading message='Loading Subject...' />;
	}

	if (!user) {
		return null;
	}

	if (!subject) {
		return (
			<MainLayout showNavbar={true}>
				<div className='min-h-screen bg-black pt-20 flex items-center justify-center'>
					<Card className='bg-black/60 backdrop-blur-md border-red-400/20 max-w-md'>
						<CardHeader>
							<CardTitle className='text-white text-center'>
								Subject Not Found
							</CardTitle>
						</CardHeader>
						<CardContent className='text-center'>
							<p className='text-slate-300 mb-4'>
								The requested subject could not be found or is not available.
							</p>
							<Button
								onClick={() => router.push("/test")}
								className='bg-yellow-400 text-black'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Back to Tests
							</Button>
						</CardContent>
					</Card>
				</div>
			</MainLayout>
		);
	}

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
								onClick={() => router.push("/test")}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Back to Tests
							</Button>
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
							{subject.name} Practice
						</h1>
						<p className='text-slate-300 text-lg'>
							{subject.description || "Subject-specific practice test"}
						</p>
					</div>

					<div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
						{/* Test Configuration */}
						<div className='lg:col-span-2'>
							{/* Subject Overview */}
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 mb-6'>
								<CardHeader>
									<CardTitle className='text-white flex items-center gap-2'>
										<BookOpen className='w-5 h-5 text-yellow-400' />
										Subject Overview
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
										<div className='text-center'>
											<div className='text-3xl font-bold text-yellow-400 mb-2'>
												{subject.question_count}
											</div>
											<p className='text-slate-300'>Total Questions</p>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-blue-400 mb-2'>
												{topics.length}
											</div>
											<p className='text-slate-300'>Topics Available</p>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-green-400 mb-2'>
												{testConfig.duration}m
											</div>
											<p className='text-slate-300'>Suggested Duration</p>
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Test Settings */}
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 mb-6'>
								<CardHeader>
									<CardTitle className='text-white flex items-center gap-2'>
										<Target className='w-5 h-5 text-yellow-400' />
										Test Configuration
									</CardTitle>
									<CardDescription className='text-slate-300'>
										Customize your practice session settings
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className='grid grid-cols-1 md:grid-cols-3 gap-6'>
										<div className='space-y-2'>
											<label className='text-white text-sm font-medium'>
												Duration (minutes)
											</label>
											<Select
												value={testConfig.duration}
												onValueChange={(value) =>
													setTestConfig({ ...testConfig, duration: value })
												}
											>
												<SelectTrigger className='bg-black/40 border-yellow-400/30 text-white'>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value='15'>15 minutes</SelectItem>
													<SelectItem value='30'>30 minutes</SelectItem>
													<SelectItem value='45'>45 minutes</SelectItem>
													<SelectItem value='60'>60 minutes</SelectItem>
												</SelectContent>
											</Select>
										</div>

										<div className='space-y-2'>
											<label className='text-white text-sm font-medium'>
												Number of Questions
											</label>
											<Select
												value={testConfig.questionCount}
												onValueChange={(value) =>
													setTestConfig({ ...testConfig, questionCount: value })
												}
											>
												<SelectTrigger className='bg-black/40 border-yellow-400/30 text-white'>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value='10'>10 questions</SelectItem>
													<SelectItem value='25'>25 questions</SelectItem>
													<SelectItem value='50'>50 questions</SelectItem>
													{subject.question_count >= 100 && (
														<SelectItem value='100'>100 questions</SelectItem>
													)}
												</SelectContent>
											</Select>
										</div>

										<div className='space-y-2'>
											<label className='text-white text-sm font-medium'>
												Difficulty Level
											</label>
											<Select
												value={testConfig.difficulty}
												onValueChange={(value) =>
													setTestConfig({ ...testConfig, difficulty: value })
												}
											>
												<SelectTrigger className='bg-black/40 border-yellow-400/30 text-white'>
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value='easy'>Easy</SelectItem>
													<SelectItem value='medium'>Medium</SelectItem>
													<SelectItem value='hard'>Hard</SelectItem>
													<SelectItem value='mixed'>Mixed</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Topics Breakdown */}
							{topics.length > 0 && (
								<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
									<CardHeader>
										<CardTitle className='text-white flex items-center gap-2'>
											<BarChart3 className='w-5 h-5 text-yellow-400' />
											Topics in this Subject
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
											{topics.map((topic) => (
												<div
													key={topic.id}
													className='flex items-center justify-between p-3 rounded-lg border border-slate-600/20'
												>
													<span className='text-white'>{topic.name}</span>
													<Badge
														variant='outline'
														className='border-green-400/30 text-green-400'
													>
														{topic.question_count} questions
													</Badge>
												</div>
											))}
										</div>
									</CardContent>
								</Card>
							)}
						</div>

						{/* Test Summary & Actions */}
						<div>
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 sticky top-24'>
								<CardHeader>
									<CardTitle className='text-white flex items-center gap-2'>
										<Clock className='w-5 h-5 text-yellow-400' />
										Practice Session
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className='space-y-4'>
										<div className='text-center p-4 bg-yellow-400/10 rounded-lg border border-yellow-400/20'>
											<h3 className='text-yellow-400 font-semibold text-lg'>
												{subject.name}
											</h3>
											<p className='text-slate-300 text-sm mt-1'>
												Subject Practice Test
											</p>
										</div>

										<div className='space-y-3'>
											<div className='flex justify-between'>
												<span className='text-slate-400'>Questions:</span>
												<span className='text-yellow-400 font-medium'>
													{testConfig.questionCount}
												</span>
											</div>
											<div className='flex justify-between'>
												<span className='text-slate-400'>Duration:</span>
												<span className='text-blue-400 font-medium'>
													{testConfig.duration} minutes
												</span>
											</div>
											<div className='flex justify-between'>
												<span className='text-slate-400'>Difficulty:</span>
												<span className='text-purple-400 font-medium capitalize'>
													{testConfig.difficulty}
												</span>
											</div>
											<div className='flex justify-between'>
												<span className='text-slate-400'>Topics:</span>
												<span className='text-green-400 font-medium'>
													{topics.length}
												</span>
											</div>
										</div>

										<div className='pt-4 border-t border-yellow-400/20'>
											<Button
												onClick={startSubjectTest}
												disabled={subject.question_count === 0}
												className='w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold disabled:opacity-50 disabled:cursor-not-allowed mb-3'
											>
												<Play className='w-4 h-4 mr-2' />
												Start Practice Test
											</Button>

											{subject.question_count === 0 && (
												<p className='text-red-400 text-sm text-center'>
													No questions available for this subject
												</p>
											)}

											{parseInt(testConfig.questionCount) >
												subject.question_count &&
												subject.question_count > 0 && (
													<p className='text-red-400 text-sm text-center mt-2'>
														Only {subject.question_count} questions available
													</p>
												)}
										</div>
									</div>
								</CardContent>
							</Card>
						</div>
					</div>
				</div>
			</div>
		</MainLayout>
	);
}

export default function SubjectTestPage() {
	return (
		<Suspense fallback={null}>
			<SubjectTestPageContent />
		</Suspense>
	);
}
