"use client";

import React, {
	useState,
	useEffect,
	useCallback,
	useRef,
	memo,
	useMemo,
} from "react";
import { useRouter } from "next/navigation";
import { useTest, useTestTimer } from "@/hooks/use-tests";
import { useQuestionBookmarking } from "@/hooks/use-progress";
import { useAtomicTestCompletion } from "@/hooks/use-atomic-test-completion";
import { useAuth } from "@/contexts/auth-context";
import { toast } from "sonner";
import type { QuestionWithOptions } from "@/lib/api-types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AviationLoading } from "@/components/ui/aviation-loading";
import { ErrorBoundary } from "@/components/error-boundary";
import {
	Clock,
	Home,
	ChevronLeft,
	ChevronRight,
	CheckCircle,
	AlertTriangle,
	Flag,
	BookOpen,
} from "lucide-react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TestInterfaceProps {
	testInstanceId: string;
}

const TestInterface = memo(function TestInterface({
	testInstanceId,
}: TestInterfaceProps) {
	const router = useRouter();
	const { user } = useAuth();
	const {
		testSession,
		loading,
		error,
		submitAnswer,
		navigateToQuestion,
		abandonTest,
	} = useTest(testInstanceId);

	const { bookmarkQuestion, isBookmarked } = useQuestionBookmarking();
	const {
		completeTest: completeTestAtomically,
		isCompleting,
		completionError,
	} = useAtomicTestCompletion(testInstanceId);

	const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
	const [showCompleteDialog, setShowCompleteDialog] = useState(false);
	const [showAbandonDialog, setShowAbandonDialog] = useState(false);
	const [explanationOpen, setExplanationOpen] = useState(false);
	const [notes, setNotes] = useState("");
	const [navigationBlocked, setNavigationBlocked] = useState(false);
	const [isSubmittingAnswer, setIsSubmittingAnswer] = useState(false);
	const [questionTimeRemaining, setQuestionTimeRemaining] = useState(15);
	const [isQuestionTimerActive, setIsQuestionTimerActive] = useState(false);
	const questionTimerIntervalRef = useRef<number | null>(null);
	const questionTimerDuration = 15; // Define the constant for question timer duration

	const getCurrentQuestion = useCallback((): QuestionWithOptions | null => {
		if (!testSession) return null;
		return testSession.questions[testSession.currentQuestionIndex] || null;
	}, [testSession]);

	// Answer submission function
	const handleSaveAnswer = useCallback(async () => {
		if (!selectedOptionId || !testSession || isSubmittingAnswer || !user) {
			toast.error("Please select an answer before submitting");
			return;
		}

		// Security validation before submission
		if (!validateTestSession(testSession)) {
			console.error("Security validation failed - cannot submit answer");
			toast.error("Test session is invalid. Please refresh the page.");
			return;
		}

		try {
			setIsSubmittingAnswer(true);
			const currentQuestion = getCurrentQuestion();
			if (!currentQuestion) {
				console.error("No current question found");
				toast.error("Question not found. Please try again.");
				return;
			}

			// Additional security check for question ownership
			if (testSession.test.user.toString() !== user._id) {
				console.error("Unauthorized answer submission attempt");
				toast.error("Unauthorized access. Please refresh the page.");
				return;
			}

			// Calculate time spent on current question
			const timeSpent =
				questionTimeRemaining > 0
					? questionTimerDuration - questionTimeRemaining
					: questionTimerDuration;

			await submitAnswer({
				testId: testSession.test._id,
				questionId: currentQuestion._id,
				selectedOptionId: selectedOptionId,
				timeSpent: Math.max(0, timeSpent),
			});
			toast.success("Answer saved successfully");
		} catch (error) {
			console.error("Failed to save answer:", error);
			// Don't expose detailed error to user for security
			toast.error("Failed to save answer. Please try again.");
		} finally {
			setIsSubmittingAnswer(false);
		}
	}, [selectedOptionId, testSession, isSubmittingAnswer, user, questionTimeRemaining, questionTimerDuration, submitAnswer, validateTestSession, getCurrentQuestion]);

	// Question timer functions
	const startQuestionTimer = useCallback(() => {
		// Clear any existing timer
		if (questionTimerIntervalRef.current) {
			clearInterval(questionTimerIntervalRef.current);
		}

		setQuestionTimeRemaining(questionTimerDuration);
		setIsQuestionTimerActive(true);
		setNavigationBlocked(true);

		// Create new interval
		const interval = setInterval(() => {
			setQuestionTimeRemaining((prev) => {
				if (prev <= 1) {
					setIsQuestionTimerActive(false);
					setNavigationBlocked(false);
					clearInterval(interval);
					questionTimerIntervalRef.current = null;
					// Auto-save answer when time runs out
					if (selectedOptionId) {
						handleSaveAnswer();
					}
					return 0;
				}
				return prev - 1;
			});
		}, 1000);

		questionTimerIntervalRef.current = interval as unknown as number;
	}, [selectedOptionId, questionTimerDuration, handleSaveAnswer]);

	const stopQuestionTimer = useCallback(() => {
		if (questionTimerIntervalRef.current) {
			clearInterval(questionTimerIntervalRef.current);
			questionTimerIntervalRef.current = null;
		}
		setIsQuestionTimerActive(false);
		setNavigationBlocked(false);
	}, []);

	// Cleanup timer on unmount and when component updates
	useEffect(() => {
		return () => {
			if (questionTimerIntervalRef.current) {
				clearInterval(questionTimerIntervalRef.current);
				questionTimerIntervalRef.current = null;
			}
		};
	}, []);

	// Cleanup timer when component unmounts or when test session changes
	useEffect(() => {
		return () => {
			stopQuestionTimer();
		};
	}, [testSession?.test?._id, stopQuestionTimer]);

	const handleCompleteTest = async () => {
		console.log("Submit Early clicked - starting test completion");

		if (isCompleting || !user || !testSession) {
			console.log("Test completion blocked:", {
				isCompleting,
				user: !!user,
				testSession: !!testSession,
			});
			return; // Prevent double completion
		}

		// Security validation before completion
		if (!validateTestSession(testSession)) {
			console.error("Security validation failed - cannot complete test");
			toast.error("Unable to complete test. Please try refreshing the page.");
			return;
		}

		try {
			// Stop question timer when completing test
			stopQuestionTimer();

			// Additional security check
			if (testSession.test.user.toString() !== user._id) {
				console.error("Unauthorized test completion attempt");
				return;
			}

			// Save current answer if one is selected
			const finalAnswer = selectedOptionId
				? {
						questionId: getCurrentQuestion()?._id || "",
						selectedOptionId: selectedOptionId,
						timeSpent: questionTimerDuration - questionTimeRemaining,
				  }
				: undefined;

			console.log("Calling completeTestAtomically with:", finalAnswer);

			// Show loading state
			toast.loading("Completing test...", { id: "test-completion" });

			// Use only the atomic completion mechanism
			await completeTestAtomically(
				finalAnswer
					? ({
							test_instance_id: testSession.test._id,
							question_id: getCurrentQuestion()?._id || "",
							selected_option_id: selectedOptionId,
							user_id: user._id,
							is_correct: false, // Will be determined by the backend
					  } as {
							test_instance_id: string;
							question_id: string;
							selected_option_id: string;
							user_id: string;
							is_correct: boolean;
					  })
					: undefined
			);
			// Navigation is handled by the atomic completion hook

			console.log("Test completion completed successfully");
			toast.success("Test completed successfully!", { id: "test-completion" });
		} catch (error) {
			console.error("Failed to complete test:", error);
			// Don't expose detailed errors for security
			toast.error("Failed to complete test. Please try again.", {
				id: "test-completion",
			});
		}
	};

	const handleTimeUp = () => {
		// Stop question timer when test time is up
		stopQuestionTimer();
		// Auto-submit current answer and complete test
		handleSaveAnswer();
		handleCompleteTest();
	};

	// Navigation handler that respects question timer
	const handleNavigationWithSave = useCallback(
		async (callback: () => void) => {
			// Block navigation if question timer is active
			if (isQuestionTimerActive) {
				toast.error(
					`Please wait ${questionTimeRemaining} seconds before navigating to another question`
				);
				return;
			}

			if (navigationBlocked) return;

			setNavigationBlocked(true);
			try {
				if (selectedOptionId) {
					await handleSaveAnswer();
				}
				callback();
			} catch (error) {
				console.error("Navigation failed:", error);
			} finally {
				// Always unblock navigation after a short delay
				setTimeout(() => setNavigationBlocked(false), 1000);
			}
		},
		[
			isQuestionTimerActive,
			questionTimeRemaining,
			navigationBlocked,
			selectedOptionId,
			handleSaveAnswer,
		]
	);

	const { timeRemaining, isRunning, start, pause: _pause, formatTime } = useTestTimer(
		testSession?.test?.timeRemaining || 1800, // Default to 30 minutes if not loaded
		handleTimeUp
	);

	useEffect(() => {
		if (testSession && testSession.test && !isRunning) {
			console.log(
				"Starting test timer with time:",
				testSession.test.timeRemaining
			);
			start();
		}
	}, [testSession, start, isRunning]);

	// Security validation and navigation state reset
	useEffect(() => {
		// Validate session ownership and integrity
		if (testSession) {
			const isValidSession = validateTestSession(testSession);
			if (!isValidSession) {
				console.error("Invalid test session detected - redirecting");
				router.push("/test");
				return;
			}
		}

		setNavigationBlocked(false);
		setSelectedOptionId(null); // Reset selected option for new question

		// Start question timer when question changes
		if (testSession) {
			startQuestionTimer();
		}
	}, [testSession, router, startQuestionTimer, validateTestSession]);

	// Validate test session integrity and ownership
	const validateTestSession = useCallback((session: {
		test?: { _id: string };
		questions?: unknown[];
		currentQuestionIndex?: number;
	}): boolean => {
		if (!session || !session.test || !user) {
			return false;
		}

		// Check user ownership
		const testUserId = session.test && 'user' in session.test ? String((session.test as Record<string, unknown>).user) : '';
		if (testUserId !== user._id) {
			console.error(
				"Unauthorized access: Test does not belong to current user"
			);
			return false;
		}

		// Check if test is in valid state
		const testStatus = session.test && 'status' in session.test ? String((session.test as Record<string, unknown>).status) : '';
		if (testStatus !== "in_progress") {
			console.warn("Test is not in progress:", testStatus);

			// If test is completed, redirect to results page instead of treating as invalid
			if (testStatus === "completed") {
				console.log("Test is completed, redirecting to results page");
				setTimeout(() => {
					router.push(`/test/results/${session.test?._id}`);
				}, 100);
				return false;
			}

			return false;
		}

		// Validate test instance has required fields
		const hasUserId = session.test && 'user' in session.test && session.test._id;
		if (!hasUserId) {
			console.warn("Test instance missing required fields");
			return false;
		}

		// Check if current question index is valid
		if (
			(session.currentQuestionIndex ?? -1) < 0 ||
			(session.currentQuestionIndex ?? -1) >= (session.questions?.length ?? 0)
		) {
			console.warn("Invalid current question index");
			return false;
		}

		// Validate questions array integrity
		if (!Array.isArray(session.questions) || session.questions.length === 0) {
			console.warn("Invalid questions array");
			return false;
		}

		// Validate current question exists
		const currentQuestion = session.questions?.[session.currentQuestionIndex ?? -1];
		const hasQuestionId = currentQuestion && ('id' in currentQuestion || '_id' in currentQuestion);
		if (!currentQuestion || !hasQuestionId) {
			console.warn("Current question is invalid");
			return false;
		}

		return true;
	}, [user, router]);

	const handleNext = async () => {
		if (!testSession) return;

		handleNavigationWithSave(() => {
			if (testSession.currentQuestionIndex < testSession.questions.length - 1) {
				navigateToQuestion(testSession.currentQuestionIndex + 1);
			}
		});
	};

	const handlePrevious = () => {
		if (!testSession) return;

		handleNavigationWithSave(() => {
			if (testSession.currentQuestionIndex > 0) {
				navigateToQuestion(testSession.currentQuestionIndex - 1);
			}
		});
	};

	const handleAbandonTest = async () => {
		try {
			await abandonTest();
			router.push("/test");
		} catch (error) {
			console.error("Failed to abandon test:", error);
		}
	};

	const handleBookmark = async () => {
		const currentQuestion = getCurrentQuestion();
		if (!currentQuestion || !testSession) return;

		try {
			await bookmarkQuestion(currentQuestion._id);
		} catch (error) {
			console.error("Failed to bookmark question:", error);
		}
	};

	const getAnsweredCount = useCallback(() => {
		if (!testSession) return 0;
		return testSession.answers.length;
	}, [testSession]);

	const progress = useMemo(() => {
		if (!testSession) return 0;
		return (
			((testSession.currentQuestionIndex + 1) / testSession.questions.length) *
			100
		);
	}, [testSession]);

	if (loading) {
		return <AviationLoading />;
	}

	if (error) {
		return (
			<div className='min-h-screen bg-black flex items-center justify-center'>
				<Card className='bg-red-500/10 border-red-500/20 max-w-md'>
					<CardContent className='p-6 text-center'>
						<AlertTriangle className='w-12 h-12 text-red-500 mx-auto mb-4' />
						<h3 className='text-lg font-semibold text-white mb-2'>
							Test Error
						</h3>
						<p className='text-slate-300 mb-4'>{error}</p>
						<Button
							onClick={() => router.push("/test")}
							className='bg-yellow-400 text-black hover:bg-yellow-500'
						>
							<Home className='w-4 h-4 mr-2' />
							Back to Tests
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	if (!testSession) {
		return (
			<div className='min-h-screen bg-black flex items-center justify-center'>
				<Card className='bg-black/60 border-yellow-400/20 max-w-md'>
					<CardContent className='p-6 text-center'>
						<h3 className='text-lg font-semibold text-white mb-2'>
							Test Not Found
						</h3>
						<p className='text-slate-300 mb-4'>
							The test session could not be found or has expired.
						</p>
						<Button
							onClick={() => router.push("/test")}
							className='bg-yellow-400 text-black hover:bg-yellow-500'
						>
							<Home className='w-4 h-4 mr-2' />
							Back to Tests
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	const currentQuestion = getCurrentQuestion();

	if (!currentQuestion) {
		return null;
	}

	const isLastQuestion =
		testSession.currentQuestionIndex === testSession.questions.length - 1;
	const isFirstQuestion = testSession.currentQuestionIndex === 0;

	return (
		<ErrorBoundary>
			<div className='min-h-screen bg-black flex'>
				{/* Fixed Sidebar */}
				<div className='w-80 bg-black/90 backdrop-blur-md border-r border-yellow-400/20 flex flex-col h-screen sticky top-0'>
					{/* Sidebar Header */}
					<div className='p-6 border-b border-yellow-400/20'>
						<h2 className='text-xl font-bold text-white mb-4'>Test Overview</h2>

						{/* Overall test timer */}
						<div className='flex items-center gap-2 text-yellow-400 mb-4'>
							<Clock className='w-5 h-5' />
							<span className='font-mono text-lg'>
								{formatTime()} ({timeRemaining}s)
							</span>
						</div>

						{/* Per-question timer */}
						<div className='flex items-center gap-2 text-blue-400 mb-4'>
							<Clock className='w-4 h-4' />
							<span className='font-mono text-sm'>
								Q: {questionTimeRemaining}s
								{questionTimeRemaining === 0 && !isQuestionTimerActive && (
									<span className='text-yellow-400 ml-2'>
										(Time&apos;s up!)
									</span>
								)}
							</span>
						</div>

						{/* Test progress indicator */}
						<div className='flex items-center gap-2 text-slate-400 mb-4'>
							<Clock className='w-4 h-4' />
							<span className='font-mono text-sm'>
								Question {testSession.currentQuestionIndex + 1} of{" "}
								{testSession.questions.length}
							</span>
						</div>

						{/* Progress */}
						<div className='mb-4'>
							<div className='flex justify-between text-sm text-slate-300 mb-2'>
								<span>Progress</span>
								<span>{Math.round(progress)}%</span>
							</div>
							<Progress
								value={progress}
								className='h-2 bg-slate-800 [&>div]:bg-yellow-400'
							/>
						</div>

						{/* Stats */}
						<div className='flex gap-4 text-sm'>
							<Badge
								variant='outline'
								className='border-yellow-400/30 text-yellow-400'
							>
								Q {testSession.currentQuestionIndex + 1} of{" "}
								{testSession.questions.length}
							</Badge>
							<Badge
								variant='outline'
								className='border-green-400/30 text-green-400'
							>
								{getAnsweredCount()} Answered
							</Badge>
						</div>
					</div>

					{/* Question Navigation Grid */}
					<div className='flex-1 p-6 overflow-y-auto'>
						<h3 className='text-lg font-semibold text-white mb-4'>Questions</h3>
						<div className='grid grid-cols-5 gap-2'>
							{testSession.questions.map((_, index) => {
								const isAnswered = testSession.answers.some(
									(a) => a.question === testSession.questions[index]._id
								);
								const isCurrent = index === testSession.currentQuestionIndex;

								return (
									<Button
										key={index}
										variant={isCurrent ? "default" : "outline"}
										size='sm'
										onClick={() => {
											handleNavigationWithSave(() => navigateToQuestion(index));
										}}
										disabled={navigationBlocked}
										className={`
										h-8 w-8 p-0 text-xs
										${
											isCurrent
												? "bg-yellow-400 text-black"
												: isAnswered
												? "border-green-400/50 text-green-400"
												: "border-slate-600 text-slate-400"
										}
										${navigationBlocked ? "opacity-50 cursor-not-allowed" : ""}
									`}
									>
										{index + 1}
										{isAnswered && <CheckCircle className='w-3 h-3 ml-1' />}
									</Button>
								);
							})}
						</div>
					</div>

					{/* Sidebar Footer */}
					<div className='p-6 border-t border-yellow-400/20'>
						<Button
							variant='outline'
							onClick={() => setShowAbandonDialog(true)}
							className='w-full border-red-400/30 text-red-400 hover:bg-red-400/10'
						>
							Abandon Test
						</Button>
					</div>
				</div>

				{/* Main Content */}
				<div className='flex-1 flex flex-col'>
					{/* Question Content */}
					<div className='flex-1 p-8'>
						<div className='max-w-4xl mx-auto'>
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
								<CardHeader>
									<div className='flex items-center justify-between'>
										<CardTitle className='text-xl text-white'>
											Question {testSession.currentQuestionIndex + 1}
										</CardTitle>
										<div className='flex items-center gap-2'>
											<Button
												variant='outline'
												size='sm'
												onClick={handleBookmark}
												className={`${
													isBookmarked(getCurrentQuestion()?._id || "")
														? "border-yellow-400 bg-yellow-400/20 text-yellow-400"
														: "border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"
												}`}
											>
												<Flag
													className={`w-4 h-4 ${
														isBookmarked(getCurrentQuestion()?._id || "")
															? "fill-current"
															: ""
													}`}
												/>
											</Button>
											{currentQuestion.explanation && (
												<Button
													variant='outline'
													size='sm'
													onClick={() => setExplanationOpen(!explanationOpen)}
													className='border-blue-400/30 text-blue-400 hover:bg-blue-400/10'
												>
													<BookOpen className='w-4 h-4' />
												</Button>
											)}
										</div>
									</div>
									<p className='text-slate-200 text-lg leading-relaxed mt-4'>
										{currentQuestion.prompt}
									</p>
								</CardHeader>
								<CardContent>
								<RadioGroup
									value={selectedOptionId || ""}
									onValueChange={setSelectedOptionId}
									className='space-y-4'
								>
									{currentQuestion.options
										.sort(
											(a, b) =>
												(a.optionOrder || 0) - (b.optionOrder || 0)
										)
										.map(
											(option) => (
													<div
														key={option._id || option.id}
														className='flex items-start space-x-3 p-4 rounded-lg border border-slate-600 hover:border-yellow-400/50 transition-colors'
													>
														<RadioGroupItem
															value={option._id || option.id}
															id={option._id || option.id}
															className='mt-0.5'
														/>
														<Label
															htmlFor={option._id || option.id}
															className='text-slate-200 cursor-pointer flex-1 leading-relaxed'
														>
															{option.optionText || option.option_text}
														</Label>
													</div>
												)
											)}
									</RadioGroup>

									{explanationOpen && currentQuestion.explanation && (
										<div className='mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg'>
											<h4 className='text-blue-400 font-semibold mb-2'>
												Explanation
											</h4>
											<p className='text-slate-300'>
												{currentQuestion.explanation}
											</p>
										</div>
									)}

									{/* Notes Section */}
									<div className='mt-6'>
										<Label className='text-slate-300 mb-2 block'>
											Notes (Optional)
										</Label>
										<Textarea
											value={notes}
											onChange={(e) => setNotes(e.target.value)}
											placeholder='Add your notes for this question...'
											className='bg-slate-800 border-slate-600 text-white resize-none'
											rows={3}
										/>
									</div>
								</CardContent>
							</Card>

							{/* Navigation */}
							<div className='flex items-center justify-between mt-8'>
								<Button
									variant='outline'
									onClick={handlePrevious}
									disabled={isFirstQuestion || navigationBlocked}
									className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 disabled:opacity-50'
								>
									<ChevronLeft className='w-4 h-4 mr-2' />
									Previous
								</Button>

								<div className='flex items-center gap-4'>
									{/* Submit Early Button - Always visible */}
									<Button
										onClick={() => setShowCompleteDialog(true)}
										disabled={navigationBlocked || isCompleting}
										variant='outline'
										className='border-orange-400/30 text-orange-400 hover:bg-orange-400/10 disabled:opacity-50'
									>
										{isCompleting ? (
											<>
												<Clock className='w-4 h-4 mr-2 animate-spin' />
												Submitting...
											</>
										) : (
											<>
												<CheckCircle className='w-4 h-4 mr-2' />
												Submit Early
											</>
										)}
									</Button>

									{isLastQuestion ? (
										<Button
											onClick={() => setShowCompleteDialog(true)}
											disabled={navigationBlocked || isCompleting}
											className='bg-green-500 hover:bg-green-600 text-white disabled:opacity-50'
										>
											{isCompleting ? (
												<>
													<Clock className='w-4 h-4 mr-2 animate-spin' />
													Completing...
												</>
											) : (
												<>
													<CheckCircle className='w-4 h-4 mr-2' />
													Complete Test
												</>
											)}
										</Button>
									) : (
										<Button
											onClick={handleNext}
											disabled={navigationBlocked}
											className='bg-yellow-400 text-black hover:bg-yellow-500 disabled:opacity-50'
										>
											Next
											<ChevronRight className='w-4 h-4 ml-2' />
										</Button>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Complete Test Dialog */}
				<Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
					<DialogContent className='bg-black border-yellow-400/20'>
						<DialogHeader>
							<DialogTitle className='text-white'>Complete Test</DialogTitle>
							<DialogDescription className='text-slate-300'>
								Are you sure you want to complete this test? You have answered{" "}
								{getAnsweredCount()} out of {testSession.questions.length}{" "}
								questions.
							</DialogDescription>
						</DialogHeader>

						{/* Show completion error if exists */}
						{completionError && (
							<div className='p-3 bg-red-500/10 border border-red-500/20 rounded-lg'>
								<div className='flex items-center gap-2 text-red-400'>
									<AlertTriangle className='w-4 h-4' />
									<span className='text-sm'>{completionError}</span>
								</div>
							</div>
						)}

						<DialogFooter>
							<Button
								variant='outline'
								onClick={() => setShowCompleteDialog(false)}
								disabled={isCompleting}
								className='border-slate-600 text-slate-300 disabled:opacity-50'
							>
								Cancel
							</Button>
							<Button
								onClick={handleCompleteTest}
								disabled={isCompleting}
								className='bg-green-500 hover:bg-green-600 text-white disabled:opacity-50'
							>
								{isCompleting ? (
									<>
										<Clock className='w-4 h-4 mr-2 animate-spin' />
										Completing Test...
									</>
								) : (
									"Complete Test"
								)}
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>

				{/* Abandon Test Dialog */}
				<Dialog open={showAbandonDialog} onOpenChange={setShowAbandonDialog}>
					<DialogContent className='bg-black border-red-500/20'>
						<DialogHeader>
							<DialogTitle className='text-white'>Abandon Test</DialogTitle>
							<DialogDescription className='text-slate-300'>
								Are you sure you want to abandon this test? All progress will be
								lost and cannot be recovered.
							</DialogDescription>
						</DialogHeader>
						<DialogFooter>
							<Button
								variant='outline'
								onClick={() => setShowAbandonDialog(false)}
								className='border-slate-600 text-slate-300'
							>
								Cancel
							</Button>
							<Button
								onClick={handleAbandonTest}
								className='bg-red-500 hover:bg-red-600 text-white'
							>
								Abandon Test
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</div>
		</ErrorBoundary>
	);
});

export default TestInterface;
