"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, Suspense, useCallback } from "react";
// Removed Supabase import - using mock data
import { MainLayout } from "@/components/layout/main-layout";
import { AviationLoading } from "@/components/ui/aviation-loading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
	Clock,
	Target,
	BarChart3,
	BookOpen,
	Trophy,
	ArrowLeft,
	Home,
	Eye,
	EyeOff,
	Download,
	AlertTriangle,
	XCircle,
} from "lucide-react";
import { toast } from "sonner";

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
			id: string;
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
	const params = useParams();
	// Removed Supabase client - using mock data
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
	const [isRedirecting, setIsRedirecting] = useState(false);

	// Get test ID from URL params
	const testId = params?.id as string;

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

				// Mock test results data
				const mockTestResult = {
					id: `result_${testId}`,
					user_id: user?.id || "mock-user",
					test_instance_id: testId,
					total_questions: 25,
					correct_answers: 18,
					incorrect_answers: 7,
					unanswered_questions: 0,
					accuracy_percentage: 72.0,
					time_taken_seconds: 1800, // 30 minutes
					completed_at: new Date().toISOString(),
				};

				setTestResult(mockTestResult);

				// Mock test answers
				const mockAnswers = [
					{
						id: "answer1",
						question_id: "q1",
						selected_option: "A",
						is_correct: true,
						answered_at: new Date().toISOString(),
						question: {
							prompt: "What is the primary function of the altimeter?",
							correct_answer: "A",
							explanation: "The altimeter measures altitude above sea level.",
							difficulty: "easy",
							subject: { name: "Flight Instruments" },
							topic: { name: "Altimeter" },
							options: [
								{
									id: "opt1",
									option_letter: "A",
									option_text: "Measures altitude",
									is_correct: true,
								},
								{
									id: "opt2",
									option_letter: "B",
									option_text: "Measures airspeed",
									is_correct: false,
								},
								{
									id: "opt3",
									option_letter: "C",
									option_text: "Measures heading",
									is_correct: false,
								},
								{
									id: "opt4",
									option_letter: "D",
									option_text: "Measures vertical speed",
									is_correct: false,
								},
							],
						},
					},
					{
						id: "answer2",
						question_id: "q2",
						selected_option: "C",
						is_correct: false,
						answered_at: new Date().toISOString(),
						question: {
							prompt: "Which instrument shows the aircraft's attitude?",
							correct_answer: "B",
							explanation:
								"The attitude indicator shows the aircraft's pitch and bank attitude.",
							difficulty: "medium",
							subject: { name: "Flight Instruments" },
							topic: { name: "Attitude Indicator" },
							options: [
								{
									id: "opt5",
									option_letter: "A",
									option_text: "Altimeter",
									is_correct: false,
								},
								{
									id: "opt6",
									option_letter: "B",
									option_text: "Attitude Indicator",
									is_correct: true,
								},
								{
									id: "opt7",
									option_letter: "C",
									option_text: "Airspeed Indicator",
									is_correct: false,
								},
								{
									id: "opt8",
									option_letter: "D",
									option_text: "Turn Coordinator",
									is_correct: false,
								},
							],
						},
					},
				];

				setTestAnswers(mockAnswers);

				// Mock subject performance
				const mockSubjectPerformance = [
					{
						subject: "Flight Instruments",
						total_questions: 15,
						correct_answers: 12,
						accuracy: 80.0,
					},
					{
						subject: "Navigation",
						total_questions: 10,
						correct_answers: 6,
						accuracy: 60.0,
					},
				];

				setSubjectPerformance(mockSubjectPerformance);
				setRetryCount(0);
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
		[testId, user?.id, retryCount]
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
		} else if (minutes > 0) {
			return `${minutes}m ${secs}s`;
		} else {
			return `${secs}s`;
		}
	};

	const getFilteredAnswers = () => {
		if (currentFilter === "correct") {
			return testAnswers.filter((answer) => answer.is_correct);
		} else if (currentFilter === "incorrect") {
			return testAnswers.filter((answer) => !answer.is_correct);
		}
		return testAnswers;
	};

	const downloadResults = () => {
		if (!testResult) return;

		const resultsData = {
			testId: testResult.test_instance_id,
			score: `${testResult.correct_answers}/${testResult.total_questions}`,
			accuracy: `${testResult.accuracy_percentage.toFixed(1)}%`,
			timeTaken: formatTime(testResult.time_taken_seconds),
			completedAt: new Date(testResult.completed_at).toLocaleString(),
			answers: testAnswers.map((answer) => ({
				question: answer.question.prompt,
				selectedOption: answer.selected_option,
				correct: answer.is_correct,
				explanation: answer.question.explanation,
			})),
		};

		const dataStr = JSON.stringify(resultsData, null, 2);
		const dataBlob = new Blob([dataStr], { type: "application/json" });
		const url = URL.createObjectURL(dataBlob);
		const a = document.createElement("a");
		a.href = url;
		a.download = `test-results-${testResult.test_instance_id}.json`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	if (loading || loadingData || isRedirecting) {
		return (
			<AviationLoading
				message={
					isRedirecting
						? "Redirecting to test session..."
						: "Loading Test Results..."
				}
			/>
		);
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

	return (
		<MainLayout showNavbar={true}>
			<div className='min-h-screen bg-black pt-20'>
				<div className='container mx-auto px-4 py-8'>
					{/* Header */}
					<div className='flex items-center justify-between mb-8'>
						<div className='flex items-center gap-4'>
							<Button
								variant='outline'
								onClick={() => router.push("/test")}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Back to Tests
							</Button>
							<div>
								<h1 className='text-3xl font-bold text-white'>Test Results</h1>
								<p className='text-slate-300'>
									Completed on{" "}
									{new Date(testResult.completed_at).toLocaleDateString()}
								</p>
							</div>
						</div>
						<div className='flex gap-2'>
							<Button
								onClick={downloadResults}
								variant='outline'
								className='border-blue-400/30 text-blue-400 hover:bg-blue-400/10'
							>
								<Download className='w-4 h-4 mr-2' />
								Download
							</Button>
							<Button
								onClick={() => setShowAnswers(!showAnswers)}
								variant='outline'
								className='border-green-400/30 text-green-400 hover:bg-green-400/10'
							>
								{showAnswers ? (
									<>
										<EyeOff className='w-4 h-4 mr-2' />
										Hide Answers
									</>
								) : (
									<>
										<Eye className='w-4 h-4 mr-2' />
										Show Answers
									</>
								)}
							</Button>
						</div>
					</div>

					{/* Score Overview */}
					<div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
						<Card className='bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20'>
							<CardContent className='p-6 text-center'>
								<Trophy className='w-8 h-8 text-green-400 mx-auto mb-2' />
								<div className='text-3xl font-bold text-white mb-1'>
									{testResult.correct_answers}
								</div>
								<div className='text-sm text-slate-300'>Correct Answers</div>
							</CardContent>
						</Card>

						<Card className='bg-gradient-to-br from-red-500/10 to-red-600/5 border-red-500/20'>
							<CardContent className='p-6 text-center'>
								<XCircle className='w-8 h-8 text-red-400 mx-auto mb-2' />
								<div className='text-3xl font-bold text-white mb-1'>
									{testResult.incorrect_answers}
								</div>
								<div className='text-sm text-slate-300'>Incorrect Answers</div>
							</CardContent>
						</Card>

						<Card className='bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20'>
							<CardContent className='p-6 text-center'>
								<Target className='w-8 h-8 text-blue-400 mx-auto mb-2' />
								<div className='text-3xl font-bold text-white mb-1'>
									{testResult.accuracy_percentage.toFixed(1)}%
								</div>
								<div className='text-sm text-slate-300'>Accuracy</div>
							</CardContent>
						</Card>

						<Card className='bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20'>
							<CardContent className='p-6 text-center'>
								<Clock className='w-8 h-8 text-yellow-400 mx-auto mb-2' />
								<div className='text-3xl font-bold text-white mb-1'>
									{totalTime}
								</div>
								<div className='text-sm text-slate-300'>Time Taken</div>
							</CardContent>
						</Card>
					</div>

					{/* Subject Performance */}
					{subjectPerformance.length > 0 && (
						<Card className='mb-8 bg-slate-900/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<BarChart3 className='w-5 h-5' />
									Subject Performance
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className='space-y-4'>
									{subjectPerformance.map((subject, index) => (
										<div key={index} className='space-y-2'>
											<div className='flex justify-between items-center'>
												<span className='text-white font-medium'>
													{subject.subject}
												</span>
												<span className='text-slate-300'>
													{subject.correct_answers}/{subject.total_questions} (
													{subject.accuracy.toFixed(1)}%)
												</span>
											</div>
											<Progress value={subject.accuracy} className='h-2' />
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					)}

					{/* Answer Review */}
					{showAnswers && (
						<Card className='bg-slate-900/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<BookOpen className='w-5 h-5' />
									Answer Review
								</CardTitle>
								<div className='flex gap-2 mt-4'>
									<Button
										variant={currentFilter === "all" ? "default" : "outline"}
										size='sm'
										onClick={() => setCurrentFilter("all")}
									>
										All ({testAnswers.length})
									</Button>
									<Button
										variant={
											currentFilter === "correct" ? "default" : "outline"
										}
										size='sm'
										onClick={() => setCurrentFilter("correct")}
										className='text-green-400 border-green-400/30'
									>
										Correct ({testAnswers.filter((a) => a.is_correct).length})
									</Button>
									<Button
										variant={
											currentFilter === "incorrect" ? "default" : "outline"
										}
										size='sm'
										onClick={() => setCurrentFilter("incorrect")}
										className='text-red-400 border-red-400/30'
									>
										Incorrect ({testAnswers.filter((a) => !a.is_correct).length}
										)
									</Button>
								</div>
							</CardHeader>
							<CardContent>
								<div className='space-y-6'>
									{filteredAnswers.map((answer, index) => (
										<div
											key={answer.id}
											className='p-4 rounded-lg border border-slate-600'
										>
											<div className='flex items-start justify-between mb-3'>
												<div className='flex items-center gap-2'>
													<Badge
														variant={
															answer.is_correct ? "default" : "destructive"
														}
														className={
															answer.is_correct ? "bg-green-500" : "bg-red-500"
														}
													>
														{answer.is_correct ? "Correct" : "Incorrect"}
													</Badge>
													<span className='text-slate-400 text-sm'>
														Question {index + 1}
													</span>
												</div>
												<span className='text-slate-400 text-sm'>
													{answer.question.subject.name} -{" "}
													{answer.question.topic.name}
												</span>
											</div>
											<p className='text-white mb-3'>
												{answer.question.prompt}
											</p>
											<div className='space-y-2'>
												{answer.question.options.map((option) => (
													<div
														key={option.id}
														className={`p-2 rounded border ${
															option.id === answer.selected_option
																? answer.is_correct
																	? "bg-green-500/20 border-green-500"
																	: "bg-red-500/20 border-red-500"
																: option.is_correct
																? "bg-green-500/10 border-green-500/50"
																: "bg-slate-700 border-slate-600"
														}`}
													>
														<span className='text-white'>
															{option.option_letter}. {option.option_text}
														</span>
													</div>
												))}
											</div>
											{answer.question.explanation && (
												<div className='mt-3 p-3 bg-slate-800 rounded border border-slate-600'>
													<p className='text-slate-300 text-sm'>
														<strong>Explanation:</strong>{" "}
														{answer.question.explanation}
													</p>
												</div>
											)}
										</div>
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
