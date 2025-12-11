"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense, useCallback } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { AviationLoading } from "@/components/ui/aviation-loading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
	BookOpen,
	ChevronLeft,
	ChevronRight,
	Eye,
	EyeOff,
	Home,
	ArrowLeft,
	CheckCircle,
	XCircle,
	Target,
	Clock,
} from "lucide-react";
// Removed Supabase import - using mock data
import { toast } from "sonner";

interface Question {
	id: string;
	prompt: string;
	correct_answer: "A" | "B" | "C" | "D";
	explanation: string;
	difficulty: "easy" | "medium" | "hard";
	subject: {
		name: string;
	};
	topic: {
		name: string;
	};
	options: {
		option_letter: "A" | "B" | "C" | "D";
		option_text: string;
		is_correct: boolean;
		option_order?: number;
	}[];
}

function PracticePageContent() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const searchParams = useSearchParams();
	const [questions, setQuestions] = useState<Question[]>([]);
	const [currentIndex, setCurrentIndex] = useState(0);
	const [userAnswers, setUserAnswers] = useState<
		Record<string, "A" | "B" | "C" | "D">
	>({});
	const [showAnswers, setShowAnswers] = useState<Record<string, boolean>>({});
	const [loadingData, setLoadingData] = useState(true);

	// Get filter parameters from URL
	const subjectFilter = searchParams.get("subject");
	const topicFilter = searchParams.get("topic");
	const difficultyFilter = searchParams.get("difficulty");

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	const loadPracticeQuestions = useCallback(async () => {
		try {
			// Mock practice questions data
			const mockQuestions = [
				{
					id: "q1",
					prompt: "What is the primary function of the altimeter?",
					explanation: "The altimeter measures altitude above sea level.",
					difficulty: "easy",
					subject: { name: "Flight Instruments" },
					topic: { name: "Altimeter" },
					options: [
						{
							option_letter: "A",
							option_text: "Measures altitude",
							is_correct: true,
						},
						{
							option_letter: "B",
							option_text: "Measures airspeed",
							is_correct: false,
						},
						{
							option_letter: "C",
							option_text: "Measures heading",
							is_correct: false,
						},
						{
							option_letter: "D",
							option_text: "Measures vertical speed",
							is_correct: false,
						},
					],
					correct_answer: "A",
				},
				{
					id: "q2",
					prompt: "Which instrument shows the aircraft's attitude?",
					explanation:
						"The attitude indicator shows the aircraft's pitch and bank attitude.",
					difficulty: "medium",
					subject: { name: "Flight Instruments" },
					topic: { name: "Attitude Indicator" },
					options: [
						{ option_letter: "A", option_text: "Altimeter", is_correct: false },
						{
							option_letter: "B",
							option_text: "Attitude Indicator",
							is_correct: true,
						},
						{
							option_letter: "C",
							option_text: "Airspeed Indicator",
							is_correct: false,
						},
						{
							option_letter: "D",
							option_text: "Turn Coordinator",
							is_correct: false,
						},
					],
					correct_answer: "B",
				},
				{
					id: "q3",
					prompt: "What does VOR stand for?",
					explanation:
						"VOR stands for Very High Frequency Omnidirectional Range.",
					difficulty: "medium",
					subject: { name: "Navigation" },
					topic: { name: "VOR Navigation" },
					options: [
						{
							option_letter: "A",
							option_text: "Visual Omni Range",
							is_correct: false,
						},
						{
							option_letter: "B",
							option_text: "Variable Omni Range",
							is_correct: false,
						},
						{
							option_letter: "C",
							option_text: "Very High Frequency Omnidirectional Range",
							is_correct: true,
						},
						{
							option_letter: "D",
							option_text: "Vertical Omni Range",
							is_correct: false,
						},
					],
					correct_answer: "C",
				},
				{
					id: "q4",
					prompt: "What type of cloud indicates severe weather?",
					explanation:
						"Cumulonimbus clouds are associated with thunderstorms and severe weather.",
					difficulty: "hard",
					subject: { name: "Weather" },
					topic: { name: "Clouds" },
					options: [
						{ option_letter: "A", option_text: "Cumulus", is_correct: false },
						{ option_letter: "B", option_text: "Stratus", is_correct: false },
						{
							option_letter: "C",
							option_text: "Cumulonimbus",
							is_correct: true,
						},
						{ option_letter: "D", option_text: "Cirrus", is_correct: false },
					],
					correct_answer: "C",
				},
			];

			// Apply filters to mock data
			let filteredQuestions = mockQuestions;

			if (subjectFilter && subjectFilter !== "all") {
				filteredQuestions = filteredQuestions.filter((q) =>
					q.subject.name.toLowerCase().includes(subjectFilter.toLowerCase())
				);
			}
			if (topicFilter && topicFilter !== "all") {
				filteredQuestions = filteredQuestions.filter((q) =>
					q.topic.name.toLowerCase().includes(topicFilter.toLowerCase())
				);
			}
			if (difficultyFilter && difficultyFilter !== "all") {
				filteredQuestions = filteredQuestions.filter(
					(q) => q.difficulty === difficultyFilter
				);
			}

			if (filteredQuestions.length === 0) {
				toast.error("No questions found matching your criteria");
				router.push("/questions");
				return;
			}

			setQuestions(filteredQuestions as Question[]);
		} catch (error) {
			console.error("Error loading practice questions:", error);
			toast.error("Failed to load practice questions");
		} finally {
			setLoadingData(false);
		}
	}, [subjectFilter, topicFilter, difficultyFilter, router]);

	useEffect(() => {
		if (user) {
			loadPracticeQuestions();
		}
	}, [
		user,
		subjectFilter,
		topicFilter,
		difficultyFilter,
		loadPracticeQuestions,
	]);

	const selectAnswer = (questionId: string, answer: "A" | "B" | "C" | "D") => {
		setUserAnswers((prev) => ({
			...prev,
			[questionId]: answer,
		}));
	};

	const toggleShowAnswer = (questionId: string) => {
		setShowAnswers((prev) => ({
			...prev,
			[questionId]: !prev[questionId],
		}));
	};

	const navigateToQuestion = (index: number) => {
		if (index >= 0 && index < questions.length) {
			setCurrentIndex(index);
		}
	};

	const getAnswerStatus = (questionId: string) => {
		const userAnswer = userAnswers[questionId];
		const question = questions.find((q) => q.id === questionId);

		if (!userAnswer || !question) return "unanswered";

		return userAnswer === question.correct_answer ? "correct" : "incorrect";
	};

	const getProgress = () => {
		const answered = Object.keys(userAnswers).length;
		return (answered / questions.length) * 100;
	};

	const getScore = () => {
		let correct = 0;
		questions.forEach((question) => {
			if (userAnswers[question.id] === question.correct_answer) {
				correct++;
			}
		});
		return { correct, total: Object.keys(userAnswers).length };
	};

	if (loading || loadingData) {
		return <AviationLoading message='Loading Practice Questions...' />;
	}

	if (!user) {
		return null;
	}

	if (questions.length === 0) {
		return (
			<MainLayout showNavbar={true}>
				<div className='min-h-screen bg-black pt-20 flex items-center justify-center'>
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 max-w-md'>
						<CardHeader>
							<CardTitle className='text-white text-center'>
								No Questions Found
							</CardTitle>
						</CardHeader>
						<CardContent className='text-center'>
							<p className='text-slate-300 mb-4'>
								No questions match your filter criteria. Try adjusting your
								filters.
							</p>
							<Button
								onClick={() => router.push("/questions")}
								className='bg-yellow-400 text-black'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Back to Question Bank
							</Button>
						</CardContent>
					</Card>
				</div>
			</MainLayout>
		);
	}

	const currentQuestion = questions[currentIndex];
	const progress = getProgress();
	const score = getScore();
	const showAnswer = showAnswers[currentQuestion.id];
	const userAnswer = userAnswers[currentQuestion.id];
	const answerStatus = getAnswerStatus(currentQuestion.id);

	return (
		<MainLayout showNavbar={true}>
			<div className='min-h-screen bg-black pt-20'>
				{/* Background Effects */}
				<div className='absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none' />
				<div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,215,0,0.1)_0%,transparent_50%)] pointer-events-none' />

				<div className='container mx-auto px-6 py-8 relative z-10'>
					{/* Header */}
					<div className='mb-6'>
						<div className='flex items-center gap-4 mb-4'>
							<Button
								variant='outline'
								size='sm'
								onClick={() => router.push("/questions")}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Question Bank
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
						<h1 className='text-3xl font-bold text-white mb-2'>
							Practice Mode
						</h1>
						<p className='text-slate-300'>
							Practice questions with instant feedback and explanations
						</p>
					</div>

					{/* Progress and Stats */}
					<div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-6'>
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardContent className='p-4'>
								<div className='flex items-center gap-3'>
									<div className='w-8 h-8 bg-yellow-400/10 rounded-lg flex items-center justify-center'>
										<BookOpen className='w-4 h-4 text-yellow-400' />
									</div>
									<div>
										<p className='text-sm text-slate-300'>Question</p>
										<p className='text-xl font-bold text-yellow-400'>
											{currentIndex + 1}/{questions.length}
										</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardContent className='p-4'>
								<div className='flex items-center gap-3'>
									<div className='w-8 h-8 bg-blue-400/10 rounded-lg flex items-center justify-center'>
										<Target className='w-4 h-4 text-blue-400' />
									</div>
									<div>
										<p className='text-sm text-slate-300'>Progress</p>
										<p className='text-xl font-bold text-blue-400'>
											{Math.round(progress)}%
										</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardContent className='p-4'>
								<div className='flex items-center gap-3'>
									<div className='w-8 h-8 bg-green-400/10 rounded-lg flex items-center justify-center'>
										<CheckCircle className='w-4 h-4 text-green-400' />
									</div>
									<div>
										<p className='text-sm text-slate-300'>Correct</p>
										<p className='text-xl font-bold text-green-400'>
											{score.correct}/{score.total}
										</p>
									</div>
								</div>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardContent className='p-4'>
								<div className='flex items-center gap-3'>
									<div className='w-8 h-8 bg-purple-400/10 rounded-lg flex items-center justify-center'>
										<Clock className='w-4 h-4 text-purple-400' />
									</div>
									<div>
										<p className='text-sm text-slate-300'>Accuracy</p>
										<p className='text-xl font-bold text-purple-400'>
											{score.total > 0
												? Math.round((score.correct / score.total) * 100)
												: 0}
											%
										</p>
									</div>
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Progress Bar */}
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 mb-6'>
						<CardContent className='p-4'>
							<div className='flex items-center justify-between mb-2'>
								<span className='text-sm text-slate-300'>Overall Progress</span>
								<span className='text-sm text-yellow-400'>
									{Math.round(progress)}% Complete
								</span>
							</div>
							<Progress value={progress} className='h-3' />
						</CardContent>
					</Card>

					{/* Question Card */}
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 mb-6'>
						<CardHeader>
							<div className='flex items-center justify-between'>
								<div className='flex items-center gap-3'>
									<Badge
										variant='outline'
										className='border-blue-400/30 text-blue-400'
									>
										{currentQuestion.subject.name}
									</Badge>
									<Badge
										variant='outline'
										className='border-purple-400/30 text-purple-400'
									>
										{currentQuestion.topic.name}
									</Badge>
									<Badge
										variant='outline'
										className={`
											${
												currentQuestion.difficulty === "easy"
													? "border-green-400/30 text-green-400"
													: ""
											}
											${
												currentQuestion.difficulty === "medium"
													? "border-yellow-400/30 text-green-400"
													: ""
											}
											${currentQuestion.difficulty === "hard" ? "border-red-400/30 text-red-400" : ""}
										`}
									>
										{currentQuestion.difficulty}
									</Badge>
								</div>
								<Button
									variant='outline'
									size='sm'
									onClick={() => toggleShowAnswer(currentQuestion.id)}
									className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10'
								>
									{showAnswer ? (
										<EyeOff className='w-4 h-4 mr-1' />
									) : (
										<Eye className='w-4 h-4 mr-1' />
									)}
									{showAnswer ? "Hide Answer" : "Show Answer"}
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<h3 className='text-lg text-white font-medium mb-6 leading-relaxed'>
								{currentQuestion.prompt}
							</h3>

							<div className='space-y-3 mb-6'>
								{currentQuestion.options.map((option) => {
									const isSelected = userAnswer === option.option_letter;
									const isCorrect =
										option.option_letter === currentQuestion.correct_answer;

									let buttonClass = `
										w-full p-4 rounded-lg border-2 transition-all text-left
										${
											isSelected
												? "border-yellow-400 bg-yellow-400/10 text-yellow-400"
												: "border-slate-600 hover:border-yellow-400/50 text-white hover:bg-yellow-400/5"
										}
									`;

									if (showAnswer) {
										if (isCorrect) {
											buttonClass =
												"w-full p-4 rounded-lg border-2 border-green-400 bg-green-400/10 text-green-400 text-left";
										} else if (isSelected && !isCorrect) {
											buttonClass =
												"w-full p-4 rounded-lg border-2 border-red-400 bg-red-400/10 text-red-400 text-left";
										} else {
											buttonClass =
												"w-full p-4 rounded-lg border-2 border-slate-600 text-slate-400 text-left";
										}
									}

									return (
										<button
											key={option.option_letter}
											onClick={() =>
												!showAnswer &&
												selectAnswer(currentQuestion.id, option.option_letter)
											}
											disabled={showAnswer}
											className={buttonClass}
										>
											<div className='flex items-start gap-3'>
												<div
													className={`
													w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5
													${
														showAnswer && isCorrect
															? "border-green-400 bg-green-400"
															: showAnswer && isSelected && !isCorrect
															? "border-red-400 bg-red-400"
															: isSelected
															? "border-yellow-400 bg-yellow-400"
															: "border-slate-500"
													}
												`}
												>
													{showAnswer && isCorrect ? (
														<CheckCircle className='w-4 h-4 text-black' />
													) : showAnswer && isSelected && !isCorrect ? (
														<XCircle className='w-4 h-4 text-black' />
													) : isSelected ? (
														<CheckCircle className='w-4 h-4 text-black' />
													) : (
														<span className='text-slate-400 text-sm font-medium'>
															{option.option_letter}
														</span>
													)}
												</div>
												<span className='flex-1'>{option.option_text}</span>
											</div>
										</button>
									);
								})}
							</div>

							{/* Answer Status */}
							{userAnswer && (
								<div className='mb-4'>
									<Badge
										variant='outline'
										className={`
											${
												answerStatus === "correct"
													? "border-green-400/30 text-green-400"
													: "border-red-400/30 text-red-400"
											}
										`}
									>
										{answerStatus === "correct" ? (
											<CheckCircle className='w-3 h-3 mr-1' />
										) : (
											<XCircle className='w-3 h-3 mr-1' />
										)}
										{answerStatus === "correct" ? "Correct!" : "Incorrect"}
									</Badge>
								</div>
							)}

							{/* Explanation */}
							{showAnswer && currentQuestion.explanation && (
								<div className='bg-blue-500/10 border border-blue-500/20 rounded-lg p-4'>
									<h4 className='text-blue-400 font-medium mb-2'>
										Explanation:
									</h4>
									<p className='text-slate-300 text-sm leading-relaxed'>
										{currentQuestion.explanation}
									</p>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Navigation */}
					<div className='flex items-center justify-between'>
						<Button
							variant='outline'
							onClick={() => navigateToQuestion(currentIndex - 1)}
							disabled={currentIndex === 0}
							className='border-yellow-400/30 text-yellow-400 disabled:opacity-50'
						>
							<ChevronLeft className='w-4 h-4 mr-1' />
							Previous
						</Button>

						<div className='flex items-center gap-2'>
							{questions.map((_, index) => (
								<button
									key={index}
									onClick={() => navigateToQuestion(index)}
									className={`
										w-8 h-8 rounded text-xs font-medium transition-all
										${
											index === currentIndex
												? "bg-yellow-400 text-black ring-2 ring-yellow-400/50"
												: ""
										}
										${
											index !== currentIndex && userAnswers[questions[index].id]
												? "bg-green-500 text-white"
												: ""
										}
										${
											index !== currentIndex &&
											!userAnswers[questions[index].id]
												? "bg-slate-600 text-white hover:bg-slate-500"
												: ""
										}
									`}
								>
									{index + 1}
								</button>
							))}
						</div>

						<Button
							variant='outline'
							onClick={() => navigateToQuestion(currentIndex + 1)}
							disabled={currentIndex === questions.length - 1}
							className='border-yellow-400/30 text-yellow-400 disabled:opacity-50'
						>
							Next
							<ChevronRight className='w-4 h-4 ml-1' />
						</Button>
					</div>
				</div>
			</div>
		</MainLayout>
	);
}

export default function PracticePage() {
	return (
		<Suspense
			fallback={<AviationLoading message='Loading Practice Questions...' />}
		>
			<PracticePageContent />
		</Suspense>
	);
}
