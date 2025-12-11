"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import { useEffect, useState, Suspense, useCallback } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { AviationLoading } from "@/components/ui/aviation-loading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
	Clock,
	BarChart3,
	BookOpen,
	Trophy,
	ArrowLeft,
	Home,
	Eye,
	EyeOff,
	Download,
	AlertTriangle,
	CheckCircle,
	XCircle,
} from "lucide-react";
// Removed Supabase import - using API service instead
import { toast } from "sonner";
import { testsService } from "@/lib/tests";

interface TestResult {
	id: string;
	user_id: string;
	test_instance_id: string;
	total_questions: number;
	correct_answers: number;
	incorrect_answers: number;
	unanswered_questions: number;
	accuracy_percentage: number;
	time_taken_seconds: number;
	completed_at: string;
}

interface TestAnswer {
	id: string;
	question_id: string;
	selected_option: string;
	is_correct: boolean;
	answered_at: string;
	question: {
		prompt: string;
		correct_answer: string;
		explanation: string;
		difficulty: string;
		subject: {
			name: string;
		};
		topic: {
			name: string;
		};
		options: Array<{
			option_letter: string;
			option_text: string;
			is_correct: boolean;
		}>;
	};
}

interface SubjectPerformance {
	subject: string;
	total_questions: number;
	correct_answers: number;
	accuracy: number;
}

function TestResultsContent() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const searchParams = useSearchParams();
	const params = useParams();
	const [testResult, setTestResult] = useState<TestResult | null>(null);
	const [testAnswers, setTestAnswers] = useState<TestAnswer[]>([]);
	const [subjectPerformance, setSubjectPerformance] = useState<
		SubjectPerformance[]
	>([]);
	const [loadingData, setLoadingData] = useState(true);
	const [showAnswers, setShowAnswers] = useState(false);
	const [currentFilter, setCurrentFilter] = useState<
		"all" | "correct" | "incorrect"
	>("all");
	const [error, setError] = useState<string | null>(null);
	const [retryCount, setRetryCount] = useState(0);

	// Get test ID from URL params or search params (supporting both routing patterns)
	const testId = (params?.id as string) || searchParams.get("testId");

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	const loadTestResults = useCallback(
		async (forceRetry = false) => {
			if (!testId) {
				setError("No test ID provided");
				setLoadingData(false);
				return;
			}

			try {
				setLoadingData(true);
				setError(null);

				// Use testsService for consistent data access with built-in retry logic
				const testResults = await testsService.getTestResults(testId);

				if (!testResults) {
					throw new Error("Test results not found");
				}

				// Validate required data structure
				// if (!testResults.test_instance) {
				// 	throw new Error("Invalid test results format - missing test instance");
				// }

				// Transform to match expected interface with safe defaults
				const testResultsData = testResults as {
					id?: string;
					user_id?: string;
					test_instance_id?: string;
					subject_wise_scores?: Record<string, unknown> | Array<{ subject: string; correctAnswers: number; totalQuestions: number; accuracy: number }>;
					answers?: unknown[];
					accuracy_percentage?: number;
					time_taken_seconds?: number;
					completed_at?: string;
					created_at?: string;
					updated_at?: string;
					test?: { name?: string; description?: string };
					unansweredQuestions?: number;
					accuracy?: number;
					subjectWiseScores?: Array<{ subject: string; correctAnswers: number; totalQuestions: number; accuracy: number }> | Record<string, unknown>;
				};

				// Extract test result data safely
				const testData = testResultsData as {
					id?: string;
					user_id?: string;
					test_instance_id?: string;
					total_questions?: number;
					correct_answers?: number;
					incorrect_answers?: number;
					unanswered_questions?: number;
					time_taken_seconds?: number;
					accuracy_percentage?: number;
					completed_at?: string;
					subject_wise_scores?: Record<string, unknown> | Array<{ subject: string; correctAnswers: number; totalQuestions: number; accuracy: number }>;
					answers?: unknown[];
				};

				const transformedResult = {
					id: testData.id || "",
					user_id: testData.user_id || "",
					test_instance_id: testData.test_instance_id || testId,
					total_questions:
						testData.total_questions ||
						(testData.answers as unknown[])?.length ||
						0,
					correct_answers:
						testData.correct_answers ||
						(testData.answers as Record<string, unknown>[])?.filter(
							(a: Record<string, unknown>) => a.is_correct
						).length ||
						0,
					incorrect_answers:
						testData.incorrect_answers ||
						((testData.subject_wise_scores as Record<string, unknown>)
							?.incorrect_answers as number) ||
						(testData.answers as Record<string, unknown>[])?.filter(
							(a: Record<string, unknown>) => !a.is_correct
						).length ||
						0,
					unanswered_questions:
						testData.unanswered_questions ||
						((testData.subject_wise_scores as Record<string, unknown>)
							?.unanswered_questions as number) || 0,
					accuracy_percentage: testData.accuracy_percentage || 0,
					time_taken_seconds:
						testData.time_taken_seconds ||
						((testData.subject_wise_scores as Record<string, unknown>)
							?.time_taken_seconds as number) || 0,
					completed_at:
						testData.completed_at || new Date().toISOString(),
				};

				setTestResult(transformedResult);

				// Transform answers with proper validation
				const answerData = testResults.answers as Array<{
					id?: string;
					question_id?: string;
					selected_option_id?: string;
					is_correct?: boolean;
					answered_at?: string;
					question?: {
						prompt?: string;
						correct_answer?: string;
						explanation?: string;
						difficulty?: string;
						subject?: { name?: string };
						topic?: { name?: string };
						options?: Array<{ id?: string; option_letter?: string }>;
					};
				}>;

				const transformedAnswers: TestAnswer[] = (answerData || []).map((answer) => {
					// Safely find the selected option
					const selectedOption = answer.question?.options?.find(
						(opt) => opt.id === answer.selected_option_id
					);

					// Transform options to match expected format
					const transformedOptions = (answer.question?.options || []).map((opt) => ({
						option_letter: opt.option_letter || "",
						option_text: (opt as { option_text?: string }).option_text || "",
						is_correct: (opt as { is_correct?: boolean }).is_correct || false,
					}));

					return {
						id: answer.id || "",
						question_id: answer.question_id || "",
						selected_option: selectedOption?.option_letter || "Unknown",
						is_correct: Boolean(answer.is_correct),
						answered_at: answer.answered_at || new Date().toISOString(),
						question: {
							prompt: answer.question?.prompt || "Question not available",
							correct_answer: answer.question?.correct_answer || "",
							explanation: answer.question?.explanation || "",
							difficulty: answer.question?.difficulty || "medium",
							subject: {
								name: answer.question?.subject?.name || "Unknown Subject",
							},
							topic: {
								name: answer.question?.topic?.name || "Unknown Topic",
							},
							options: transformedOptions,
						},
					};
				});

				setTestAnswers(transformedAnswers);

				// Calculate subject-wise performance with error handling
				const subjectMap = new Map<
					string,
					{ total: number; correct: number }
				>();

				transformedAnswers.forEach((answer) => {
					const subjectName = answer.question.subject.name;
					if (subjectName && subjectName !== "Unknown Subject") {
						const current = subjectMap.get(subjectName) || {
							total: 0,
							correct: 0,
						};
						current.total++;
						if (answer.is_correct) current.correct++;
						subjectMap.set(subjectName, current);
					}
				});

				const subjectPerf = Array.from(subjectMap.entries()).map(
					([subject, stats]) => ({
						subject,
						total_questions: stats.total,
						correct_answers: stats.correct,
						accuracy: stats.total > 0 ? (stats.correct / stats.total) * 100 : 0,
					})
				);

				setSubjectPerformance(subjectPerf);
				setRetryCount(0); // Reset retry count on success
			} catch (error) {
				const errorMessage =
					error instanceof Error
						? error.message
						: "Failed to load test results";
				console.error("Error loading test results:", error);

				setError(errorMessage);

				// Implement retry logic for transient errors
				if (retryCount < 3 && !forceRetry) {
					const retryDelay = Math.pow(2, retryCount) * 1000; // Exponential backoff
					setTimeout(() => {
						setRetryCount((prev) => prev + 1);
						loadTestResults(true);
					}, retryDelay);
				} else {
					toast.error(errorMessage);
				}
			} finally {
				setLoadingData(false);
			}
		},
		[testId, retryCount]
	);

	useEffect(() => {
		if (user && testId) {
			loadTestResults();
		}
	}, [user, testId, loadTestResults]);

	const formatTime = (seconds: number) => {
		const hours = Math.floor(seconds / 3600);
		const minutes = Math.floor((seconds % 3600) / 60);
		const secs = seconds % 60;

		if (hours > 0) {
			return `${hours}h ${minutes}m ${secs}s`;
		}
		return `${minutes}m ${secs}s`;
	};

	const getFilteredAnswers = () => {
		switch (currentFilter) {
			case "correct":
				return testAnswers.filter((answer) => answer.is_correct);
			case "incorrect":
				return testAnswers.filter((answer) => !answer.is_correct);
			default:
				return testAnswers;
		}
	};

	const downloadResults = () => {
		if (!testResult) return;

		const data = {
			testResult,
			answers: testAnswers,
			subjectPerformance,
			generatedAt: new Date().toISOString(),
		};

		const blob = new Blob([JSON.stringify(data, null, 2)], {
			type: "application/json",
		});
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `test-results-${testResult.id}.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	if (loading || loadingData) {
		return <AviationLoading message='Loading Test Results...' />;
	}

	if (!user) {
		return null;
	}

	// Enhanced error handling with retry option
	if (error || !testResult) {
		return (
			<MainLayout showNavbar={true}>
				<div className='min-h-screen bg-black pt-20 flex items-center justify-center'>
					<Card className='bg-red-500/10 border-red-500/20 max-w-md'>
						<CardContent className='p-6 text-center'>
							<AlertTriangle className='w-12 h-12 text-red-500 mx-auto mb-4' />
							<h3 className='text-lg font-semibold text-white mb-2'>
								{error || "Test Results Not Found"}
							</h3>
							<p className='text-slate-300 mb-4'>
								{error
									? "We encountered an issue loading your test results. This might be a temporary problem."
									: "The test results you're looking for couldn't be found or may have expired."}
							</p>
							<div className='flex gap-3 justify-center'>
								{error && (
									<Button
										onClick={() => loadTestResults(true)}
										disabled={loadingData}
										variant='outline'
										className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10'
									>
										{loadingData ? "Retrying..." : "Try Again"}
									</Button>
								)}
								<Button
									onClick={() => router.push("/test")}
									className='bg-yellow-400 text-black hover:bg-yellow-500'
								>
									<Home className='w-4 h-4 mr-2' />
									Back to Tests
								</Button>
							</div>
							{retryCount > 0 && (
								<p className='text-xs text-slate-400 mt-2'>
									Retry attempt: {retryCount}/3
								</p>
							)}
						</CardContent>
					</Card>
				</div>
			</MainLayout>
		);
	}

	const filteredAnswers = getFilteredAnswers();
	const totalTime = formatTime(testResult.time_taken_seconds);
	const averageTimePerQuestion =
		testResult.time_taken_seconds / testResult.total_questions;

	return (
		<MainLayout showNavbar={true}>
			<div className='min-h-screen bg-black pt-20'>
				{/* Background Effects */}
				<div className='absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none' />
				<div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,215,0,0.1)_0%,transparent_50%)] pointer-events-none' />

				<div className='container mx-auto px-6 py-8 relative z-10'>
					{/* Header */}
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
							Test Results
						</h1>
						<p className='text-slate-300 text-lg'>
							Detailed analysis of your mock test performance
						</p>
					</div>

					{/* Overall Performance */}
					<div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
										<Trophy className='w-6 h-6 text-yellow-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-yellow-400'>
											{testResult.accuracy_percentage.toFixed(1)}%
										</p>
										<p className='text-sm text-slate-300'>Accuracy</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-green-400/20 hover:border-green-400/40 transition-all duration-300'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-green-400/10 flex items-center justify-center'>
										<CheckCircle className='w-6 h-6 text-green-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-green-400'>
											{testResult.correct_answers}/{testResult.total_questions}
										</p>
										<p className='text-sm text-slate-300'>Correct Answers</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-red-400/20 hover:border-red-400/40 transition-all duration-300'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-red-400/10 flex items-center justify-center'>
										<XCircle className='w-6 h-6 text-red-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-red-400'>
											{testResult.incorrect_answers}
										</p>
										<p className='text-sm text-slate-300'>Incorrect Answers</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-blue-400/20 hover:border-blue-400/40 transition-all duration-300'>
							<CardContent className='p-6'>
								<div className='flex items-center gap-4'>
									<div className='w-12 h-12 rounded-lg bg-blue-400/10 flex items-center justify-center'>
										<Clock className='w-6 h-6 text-blue-400' />
									</div>
									<div>
										<p className='text-2xl font-bold text-blue-400'>
											{totalTime}
										</p>
										<p className='text-sm text-slate-300'>Time Taken</p>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>

					<div className='grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8'>
						{/* Performance Overview */}
						<Card className='lg:col-span-2 bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<BarChart3 className='w-5 h-5 text-yellow-400' />
									Performance Overview
								</CardTitle>
							</CardHeader>
							<CardContent className='space-y-6'>
								<div className='space-y-4'>
									<div className='flex items-center justify-between'>
										<span className='text-slate-300'>Overall Accuracy</span>
										<span className='text-yellow-400 font-semibold'>
											{testResult.accuracy_percentage.toFixed(1)}%
										</span>
									</div>
									<Progress
										value={testResult.accuracy_percentage}
										className='h-3'
									/>
								</div>

								<div className='grid grid-cols-2 gap-4'>
									<div className='space-y-2'>
										<p className='text-sm text-slate-400'>
											Average Time per Question
										</p>
										<p className='text-lg font-semibold text-white'>
											{Math.round(averageTimePerQuestion)}s
										</p>
									</div>
									<div className='space-y-2'>
										<p className='text-sm text-slate-400'>Completion Date</p>
										<p className='text-lg font-semibold text-white'>
											{new Date(testResult.completed_at).toLocaleDateString()}
										</p>
									</div>
								</div>

								{/* Subject Performance */}
								<div className='space-y-4'>
									<h4 className='text-white font-medium'>
										Subject-wise Performance
									</h4>
									<div className='space-y-3'>
										{subjectPerformance.map((subject, index) => (
											<div key={index} className='space-y-2'>
												<div className='flex items-center justify-between'>
													<span className='text-slate-300'>
														{subject.subject}
													</span>
													<span className='text-yellow-400 font-semibold'>
														{subject.accuracy.toFixed(1)}%
													</span>
												</div>
												<Progress value={subject.accuracy} className='h-2' />
												<p className='text-xs text-slate-400'>
													{subject.correct_answers}/{subject.total_questions}{" "}
													correct
												</p>
											</div>
										))}
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Quick Actions */}
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardHeader>
								<CardTitle className='text-white'>Quick Actions</CardTitle>
							</CardHeader>
							<CardContent className='space-y-4'>
								<Button
									onClick={() => setShowAnswers(!showAnswers)}
									variant='outline'
									className='w-full border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10'
								>
									{showAnswers ? (
										<EyeOff className='w-4 h-4 mr-2' />
									) : (
										<Eye className='w-4 h-4 mr-2' />
									)}
									{showAnswers ? "Hide" : "Show"} Answer Review
								</Button>
								<Button
									onClick={downloadResults}
									variant='outline'
									className='w-full border-blue-400/30 text-blue-400 hover:bg-blue-400/10'
								>
									<Download className='w-4 h-4 mr-2' />
									Download Results
								</Button>
								<Button
									onClick={() => router.push("/test")}
									className='w-full bg-yellow-400 text-black hover:bg-yellow-500'
								>
									<BookOpen className='w-4 h-4 mr-2' />
									Take Another Test
								</Button>
							</CardContent>
						</Card>
					</div>

					{/* Answer Review */}
					{showAnswers && (
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 mb-8'>
							<CardHeader>
								<div className='flex items-center justify-between'>
									<CardTitle className='text-white'>Answer Review</CardTitle>
									<div className='flex gap-2'>
										<Button
											variant={currentFilter === "all" ? "default" : "outline"}
											size='sm'
											onClick={() => setCurrentFilter("all")}
											className={
												currentFilter === "all"
													? "bg-yellow-400 text-black"
													: "border-yellow-400/30 text-yellow-400"
											}
										>
											All ({testAnswers.length})
										</Button>
										<Button
											variant={
												currentFilter === "correct" ? "default" : "outline"
											}
											size='sm'
											onClick={() => setCurrentFilter("correct")}
											className={
												currentFilter === "correct"
													? "bg-green-400 text-black"
													: "border-green-400/30 text-green-400"
											}
										>
											Correct ({testAnswers.filter((a) => a.is_correct).length})
										</Button>
										<Button
											variant={
												currentFilter === "incorrect" ? "default" : "outline"
											}
											size='sm'
											onClick={() => setCurrentFilter("incorrect")}
											className={
												currentFilter === "incorrect"
													? "bg-red-400 text-black"
													: "border-red-400/30 text-red-400"
											}
										>
											Incorrect (
											{testAnswers.filter((a) => !a.is_correct).length})
										</Button>
									</div>
								</div>
							</CardHeader>
							<CardContent>
								<div className='space-y-6'>
									{filteredAnswers.map((answer, index) => (
										<Card
											key={answer.id}
											className={`${
												answer.is_correct
													? "bg-green-500/10 border-green-500/20"
													: "bg-red-500/10 border-red-500/20"
											}`}
										>
											<CardContent className='p-6'>
												<div className='flex items-start justify-between mb-4'>
													<div className='flex items-center gap-3'>
														<Badge
															variant='outline'
															className='border-blue-400/30 text-blue-400'
														>
															Q{index + 1}
														</Badge>
														<Badge
															variant='outline'
															className='border-purple-400/30 text-purple-400'
														>
															{answer.question.subject.name}
														</Badge>
														<Badge
															variant='outline'
															className='border-green-400/30 text-green-400'
														>
															{answer.question.topic.name}
														</Badge>
													</div>
													<Badge
														variant='outline'
														className={
															answer.is_correct
																? "border-green-400/30 text-green-400"
																: "border-red-400/30 text-red-400"
														}
													>
														{answer.is_correct ? (
															<CheckCircle className='w-3 h-3 mr-1' />
														) : (
															<XCircle className='w-3 h-3 mr-1' />
														)}
														{answer.is_correct ? "Correct" : "Incorrect"}
													</Badge>
												</div>

												<h3 className='text-lg text-white font-medium mb-4 leading-relaxed'>
													{answer.question.prompt}
												</h3>

												<div className='grid grid-cols-1 md:grid-cols-2 gap-3 mb-4'>
													{answer.question.options.map((option) => {
														const isSelected =
															answer.selected_option === option.option_letter;
														const isCorrect = option.is_correct;

														let optionClass =
															"p-3 rounded-lg border transition-all";
														if (isCorrect) {
															optionClass +=
																" border-green-400 bg-green-400/10 text-green-400";
														} else if (isSelected && !isCorrect) {
															optionClass +=
																" border-red-400 bg-red-400/10 text-red-400";
														} else {
															optionClass += " border-slate-600 text-slate-300";
														}

														return (
															<div
																key={option.option_letter}
																className={optionClass}
															>
																<div className='flex items-start gap-3'>
																	<div className='w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0'>
																		{isCorrect ? (
																			<CheckCircle className='w-4 h-4 text-green-400' />
																		) : isSelected && !isCorrect ? (
																			<XCircle className='w-4 h-4 text-red-400' />
																		) : (
																			<span className='text-slate-400 text-sm font-medium'>
																				{option.option_letter}
																			</span>
																		)}
																	</div>
																	<span className='flex-1'>
																		{option.option_text}
																	</span>
																</div>
															</div>
														);
													})}
												</div>

												{answer.question.explanation && (
													<div className='bg-blue-500/10 border border-blue-500/20 rounded-lg p-4'>
														<h4 className='text-blue-400 font-medium mb-2'>
															Explanation:
														</h4>
														<p className='text-slate-300 text-sm leading-relaxed'>
															{answer.question.explanation}
														</p>
													</div>
												)}
											</CardContent>
										</Card>
									))}
								</div>
							</CardContent>
						</Card>
					)}
				</div>
			</div>
		</MainLayout>
	);
}

export default function TestResultsPage() {
	return (
		<Suspense fallback={<AviationLoading message='Loading Test Results...' />}>
			<TestResultsContent />
		</Suspense>
	);
}
