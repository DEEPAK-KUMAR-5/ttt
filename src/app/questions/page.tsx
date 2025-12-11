"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { AviationLoading } from "@/components/ui/aviation-loading";
import { QuestionService } from "@/lib/api-service";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
	Bookmark,
	BookmarkCheck,
	Eye,
	EyeOff,
	Home,
	Search,
} from "lucide-react";
import { toast } from "sonner";
import type { PaginatedResponse, QuestionWithOptions } from "@/lib/api-types";

interface Question {
	id: string;
	prompt: string;
	difficulty: "easy" | "medium" | "hard";
	explanation: string;
	correct_answer: string;
	subject: { id: string; name: string };
	topic: { id: string; name: string };
	options: Array<{
		option_letter: string;
		option_text: string;
		is_correct: boolean;
	}>;
	is_bookmarked: boolean;
}

interface Subject {
	id: string;
	name: string;
	question_count: number;
}

interface Topic {
	id: string;
	name: string;
	subject_id: string;
}

interface Filters {
	subject: string;
	topic: string;
	difficulty: string;
	search: string;
}

export default function QuestionsPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const [questions, setQuestions] = useState<Question[]>([]);
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const [topics, setTopics] = useState<Topic[]>([]);
	const [loadingData, setLoadingData] = useState(true);
	const [currentPage, setCurrentPage] = useState(1);
	const [totalQuestions, setTotalQuestions] = useState(0);
	const [totalPages, setTotalPages] = useState(0);
	const [showAnswer, setShowAnswer] = useState<Record<string, boolean>>({});
	const [bookmarkedQuestions, setBookmarkedQuestions] = useState<Set<string>>(
		new Set()
	);
	const [completionPercentage, setCompletionPercentage] = useState(0);

	const [filters, setFilters] = useState<Filters>({
		subject: "all",
		topic: "all",
		difficulty: "all",
		search: "",
	});

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	const loadQuestions = useCallback(async () => {
		try {
			setLoadingData(true);

			// Load questions from API
			const questionsResponse = await QuestionService.searchQuestions({
				page: currentPage,
				limit: 10,
				...filters,
			});

		if (questionsResponse.success && questionsResponse.data) {
			const questionsData = questionsResponse.data as { questions: QuestionWithOptions[] };
			// Transform QuestionWithOptions to local Question format
			const transformedQuestions: Question[] = (questionsData.questions || []).map((q) => ({
				id: q._id,
				prompt: q.prompt,
				difficulty: q.difficulty,
				explanation: q.explanation || "",
				correct_answer: q.options.find((opt) => opt.isCorrect)?.optionText || "",
				subject: {
					id: typeof q.subject === "string" ? q.subject : q.subject._id || q.subject.id,
					name: typeof q.subject === "string" ? "" : q.subject.name,
				},
				topic: {
					id: typeof q.topic === "string" ? q.topic : q.topic._id || q.topic.id,
					name: typeof q.topic === "string" ? "" : q.topic.name,
				},
				options: q.options.map((opt) => ({
					option_letter: opt.optionLetter,
					option_text: opt.optionText,
					is_correct: opt.isCorrect,
				})),
				is_bookmarked: false, // Default value, will be updated if bookmark data is available
			}));
			setQuestions(transformedQuestions);
			setTotalQuestions(transformedQuestions.length);
			setTotalPages(questionsResponse.pagination?.pages || 1);
		}
		} catch (error) {
			console.error("Error loading questions:", error);
			toast.error("Failed to load questions");
		} finally {
			setLoadingData(false);
		}
	}, [currentPage, filters]);

	useEffect(() => {
		let isSubscribed = true;

		if (user) {
			loadInitialData().then(() => {
				if (isSubscribed) {
					// Only load questions after initial data is loaded
					loadQuestions();
				}
			});
		}

		return () => {
			isSubscribed = false;
		};
	}, [user, loadQuestions]);

	useEffect(() => {
		let isSubscribed = true;

		if (user && subjects.length > 0) {
			// Debounce the questions loading
			const timeoutId = setTimeout(() => {
				if (isSubscribed) {
					loadQuestions();
				}
			}, 300);

			return () => {
				clearTimeout(timeoutId);
				isSubscribed = false;
			};
		}
	}, [user, currentPage, filters, subjects.length, loadQuestions]);

	const loadInitialData = async () => {
		try {
			setLoadingData(true);

			// Load subjects from API
			const subjectsResponse = await QuestionService.getSubjects();
			if (subjectsResponse.success && subjectsResponse.data) {
				setSubjects((subjectsResponse.data.subjects as Subject[]) || []);
			}

			// Load topics from API (if available)
			// For now, we'll use a simple mapping since topics might not be a separate endpoint
			const mockTopics = [
				{ id: "topic1", name: "Altimeter", subject_id: "subj1" },
				{ id: "topic2", name: "Airspeed Indicator", subject_id: "subj1" },
				{ id: "topic3", name: "Attitude Indicator", subject_id: "subj1" },
				{ id: "topic4", name: "VOR Navigation", subject_id: "subj2" },
				{ id: "topic5", name: "GPS Navigation", subject_id: "subj2" },
				{ id: "topic6", name: "Dead Reckoning", subject_id: "subj2" },
				{ id: "topic7", name: "Weather Systems", subject_id: "subj3" },
				{ id: "topic8", name: "Clouds", subject_id: "subj3" },
				{ id: "topic9", name: "Icing", subject_id: "subj3" },
			];

			setTopics(mockTopics);

			// Mock bookmarked questions
			setBookmarkedQuestions(new Set(["q1", "q3", "q5"]));

			// Mock completion percentage
			setCompletionPercentage(45);
		} catch (error) {
			console.error("Error loading initial data:", error);
		}
	};

	const toggleBookmark = async (questionId: string) => {
		if (!user) return;

		try {
			const isCurrentlyBookmarked = bookmarkedQuestions.has(questionId);
			const newBookmarkedQuestions = new Set(bookmarkedQuestions);

			if (isCurrentlyBookmarked) {
				newBookmarkedQuestions.delete(questionId);
			} else {
				newBookmarkedQuestions.add(questionId);
			}

			setBookmarkedQuestions(newBookmarkedQuestions);

			// Update the question's bookmark status
			setQuestions((prev) =>
				prev.map((q) =>
					q.id === questionId
						? { ...q, is_bookmarked: !isCurrentlyBookmarked }
						: q
				)
			);

			toast.success(
				isCurrentlyBookmarked ? "Removed from bookmarks" : "Added to bookmarks"
			);
		} catch (error) {
			console.error("Error toggling bookmark:", error);
			toast.error("Failed to update bookmark");
		}
	};

	const toggleAnswer = (questionId: string) => {
		setShowAnswer((prev) => ({
			...prev,
			[questionId]: !prev[questionId],
		}));
	};

	const handleFilterChange = (key: keyof Filters, value: string) => {
		setFilters((prev) => ({ ...prev, [key]: value }));
		setCurrentPage(1); // Reset to first page when filters change
	};

	const getFilteredTopics = () => {
		if (filters.subject === "all") return topics;
		return topics.filter((topic) => topic.subject_id === filters.subject);
	};

	const startPracticeMode = () => {
		const params = new URLSearchParams();
		if (filters.subject !== "all") params.set("subject", filters.subject);
		if (filters.topic !== "all") params.set("topic", filters.topic);
		if (filters.difficulty !== "all")
			params.set("difficulty", filters.difficulty);

		router.push(`/practice?${params.toString()}`);
	};

	if (loading || loadingData) {
		return <AviationLoading message='Loading Questions...' />;
	}

	if (!user) {
		return null;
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
								onClick={() => router.push("/dashboard")}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
							>
								<Home className='w-4 h-4 mr-2' />
								Dashboard
							</Button>
						</div>
						<h1 className='text-4xl font-bold text-white mb-3 tracking-tight'>
							Question Bank
						</h1>
						<p className='text-slate-300 text-lg'>
							Browse and practice with our comprehensive collection of DGCA
							questions
						</p>
					</div>

					{/* Stats Cards */}
					<div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
								<CardTitle className='text-sm font-medium text-white'>
									Total Questions
								</CardTitle>
								<Bookmark className='h-4 w-4 text-yellow-400' />
							</CardHeader>
							<CardContent>
								<div className='text-3xl font-bold text-yellow-400 mb-1'>
									{totalQuestions}
								</div>
								<p className='text-xs text-slate-300'>Available for practice</p>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
								<CardTitle className='text-sm font-medium text-white'>
									Bookmarked
								</CardTitle>
								<BookmarkCheck className='h-4 w-4 text-yellow-400' />
							</CardHeader>
							<CardContent>
								<div className='text-3xl font-bold text-yellow-400 mb-1'>
									{bookmarkedQuestions.size}
								</div>
								<p className='text-xs text-slate-300'>Saved for later</p>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
								<CardTitle className='text-sm font-medium text-white'>
									Progress
								</CardTitle>
								<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
									<div className='w-4 h-4 border-2 border-yellow-400 rounded-full'></div>
								</div>
							</CardHeader>
							<CardContent>
								<div className='text-3xl font-bold text-yellow-400 mb-1'>
									{completionPercentage}%
								</div>
								<p className='text-xs text-slate-300'>Overall completion</p>
							</CardContent>
						</Card>
					</div>

					{/* Filters */}
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 mb-8'>
						<CardHeader>
							<CardTitle className='text-white'>Filters</CardTitle>
							<CardDescription className='text-slate-300'>
								Filter questions by subject, topic, difficulty, or search term
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
								<div>
									<label className='text-sm font-medium text-white mb-2 block'>
										Subject
									</label>
									<Select
										value={filters.subject}
										onValueChange={(value) =>
											handleFilterChange("subject", value)
										}
									>
										<SelectTrigger className='bg-black/40 border-yellow-400/30 text-white'>
											<SelectValue placeholder='Select subject' />
										</SelectTrigger>
										<SelectContent className='bg-black border-yellow-400/30'>
											<SelectItem
												value='all'
												className='text-white hover:bg-yellow-400/10'
											>
												All Subjects
											</SelectItem>
											{subjects.map((subject) => (
												<SelectItem
													key={subject._id || subject.id}
													value={subject._id || subject.id}
													className='text-white hover:bg-yellow-400/10'
												>
													{subject.name} ({subject.stats?.totalQuestions || 0})
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>

								<div>
									<label className='text-sm font-medium text-white mb-2 block'>
										Topic
									</label>
									<Select
										value={filters.topic}
										onValueChange={(value) =>
											handleFilterChange("topic", value)
										}
									>
										<SelectTrigger className='bg-black/40 border-yellow-400/30 text-white'>
											<SelectValue placeholder='Select topic' />
										</SelectTrigger>
										<SelectContent className='bg-black border-yellow-400/30'>
											<SelectItem
												value='all'
												className='text-white hover:bg-yellow-400/10'
											>
												All Topics
											</SelectItem>
											{getFilteredTopics().map((topic) => (
												<SelectItem
													key={topic.id}
													value={topic.id}
													className='text-white hover:bg-yellow-400/10'
												>
													{topic.name}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>

								<div>
									<label className='text-sm font-medium text-white mb-2 block'>
										Difficulty
									</label>
									<Select
										value={filters.difficulty}
										onValueChange={(value) =>
											handleFilterChange("difficulty", value)
										}
									>
										<SelectTrigger className='bg-black/40 border-yellow-400/30 text-white'>
											<SelectValue placeholder='Select difficulty' />
										</SelectTrigger>
										<SelectContent className='bg-black border-yellow-400/30'>
											<SelectItem
												value='all'
												className='text-white hover:bg-yellow-400/10'
											>
												All Difficulties
											</SelectItem>
											<SelectItem
												value='easy'
												className='text-white hover:bg-yellow-400/10'
											>
												Easy
											</SelectItem>
											<SelectItem
												value='medium'
												className='text-white hover:bg-yellow-400/10'
											>
												Medium
											</SelectItem>
											<SelectItem
												value='hard'
												className='text-white hover:bg-yellow-400/10'
											>
												Hard
											</SelectItem>
										</SelectContent>
									</Select>
								</div>

								<div>
									<label className='text-sm font-medium text-white mb-2 block'>
										Search
									</label>
									<div className='relative'>
										<Search className='absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400' />
										<Input
											placeholder='Search questions...'
											value={filters.search}
											onChange={(e) =>
												handleFilterChange("search", e.target.value)
											}
											className='pl-10 bg-black/40 border-yellow-400/30 text-white placeholder-slate-400'
										/>
									</div>
								</div>
							</div>

							<div className='flex justify-end mt-6'>
								<Button
									onClick={startPracticeMode}
									className='bg-yellow-400 text-black hover:bg-yellow-300 font-medium'
								>
									Start Practice Mode
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Questions List */}
					<div className='space-y-6'>
						{questions.length === 0 ? (
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
								<CardContent className='text-center py-12'>
									<Bookmark className='h-12 w-12 text-slate-400 mx-auto mb-4' />
									<h3 className='text-xl font-semibold text-white mb-2'>
										No questions found
									</h3>
									<p className='text-slate-300 mb-4'>
										Try adjusting your filters or search terms
									</p>
									<Button
										variant='outline'
										onClick={() => {
											setFilters({
												subject: "all",
												topic: "all",
												difficulty: "all",
												search: "",
											});
										}}
										className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10'
									>
										Clear Filters
									</Button>
								</CardContent>
							</Card>
						) : (
							questions.map((question) => (
								<Card
									key={question.id}
									className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'
								>
									<CardHeader>
										<div className='flex items-start justify-between'>
											<div className='flex-1'>
												<div className='flex items-center gap-2 mb-2'>
													<Badge
														variant={
															question.difficulty === "easy"
																? "default"
																: question.difficulty === "medium"
																? "secondary"
																: "destructive"
														}
														className='text-xs'
													>
														{question.difficulty}
													</Badge>
													<Badge
														variant='outline'
														className='text-xs border-yellow-400/30 text-yellow-400'
													>
														{question.subject.name}
													</Badge>
													<Badge
														variant='outline'
														className='text-xs border-slate-400/30 text-slate-400'
													>
														{question.topic.name}
													</Badge>
												</div>
												<CardTitle className='text-white text-lg mb-2'>
													{question.prompt}
												</CardTitle>
											</div>
											<Button
												variant='ghost'
												size='sm'
												onClick={() => toggleBookmark(question.id)}
												className='text-yellow-400 hover:text-yellow-300 hover:bg-yellow-400/10'
											>
												{question.is_bookmarked ? (
													<BookmarkCheck className='h-4 w-4' />
												) : (
													<Bookmark className='h-4 w-4' />
												)}
											</Button>
										</div>
									</CardHeader>
									<CardContent>
										<div className='space-y-4'>
											<div className='grid grid-cols-1 md:grid-cols-2 gap-2'>
												{question.options.map((option) => (
													<div
														key={option.option_letter}
														className={`p-3 rounded-lg border ${
															showAnswer[question.id]
																? option.is_correct
																	? "border-green-400 bg-green-400/10 text-green-400"
																	: "border-red-400/30 bg-red-400/5 text-red-400"
																: "border-yellow-400/30 bg-yellow-400/5 text-white"
														}`}
													>
														<span className='font-medium mr-2'>
															{option.option_letter}.
														</span>
														{option.option_text}
													</div>
												))}
											</div>

											{showAnswer[question.id] && (
												<div className='mt-4 p-4 bg-yellow-400/10 border border-yellow-400/30 rounded-lg'>
													<h4 className='font-semibold text-yellow-400 mb-2'>
														Explanation:
													</h4>
													<p className='text-slate-300'>
														{question.explanation}
													</p>
												</div>
											)}

											<div className='flex justify-between items-center pt-4'>
												<Button
													variant='outline'
													size='sm'
													onClick={() => toggleAnswer(question.id)}
													className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10'
												>
													{showAnswer[question.id] ? (
														<>
															<EyeOff className='h-4 w-4 mr-2' />
															Hide Answer
														</>
													) : (
														<>
															<Eye className='h-4 w-4 mr-2' />
															Show Answer
														</>
													)}
												</Button>
											</div>
										</div>
									</CardContent>
								</Card>
							))
						)}
					</div>

					{/* Pagination */}
					{totalPages > 1 && (
						<div className='flex justify-center items-center gap-2 mt-8'>
							<Button
								variant='outline'
								size='sm'
								onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
								disabled={currentPage === 1}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 disabled:opacity-50'
							>
								Previous
							</Button>

							<div className='flex items-center gap-1'>
								{Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
									const page = i + 1;
									return (
										<Button
											key={page}
											variant={currentPage === page ? "default" : "outline"}
											size='sm'
											onClick={() => setCurrentPage(page)}
											className={
												currentPage === page
													? "bg-yellow-400 text-black hover:bg-yellow-300"
													: "border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10"
											}
										>
											{page}
										</Button>
									);
								})}
							</div>

							<Button
								variant='outline'
								size='sm'
								onClick={() =>
									setCurrentPage((prev) => Math.min(totalPages, prev + 1))
								}
								disabled={currentPage === totalPages}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 disabled:opacity-50'
							>
								Next
							</Button>
						</div>
					)}
				</div>
			</div>
		</MainLayout>
	);
}
