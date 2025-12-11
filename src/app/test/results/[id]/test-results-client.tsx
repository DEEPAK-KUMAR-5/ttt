"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useTestResults } from "@/hooks/use-tests";
import { MainLayout } from "@/components/layout/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
	Trophy,
	Target,
	Clock,
	CheckCircle,
	XCircle,
	BookOpen,
	Home,
	TrendingUp,
	AlertTriangle,
} from "lucide-react";

interface TestResultsClientProps {
	testId: string;
}

export function TestResultsClient({ testId }: TestResultsClientProps) {
	const { user, loading } = useAuth();
	const router = useRouter();
	const { results, loading: loadingResults, error } = useTestResults(testId);

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	const getPerformanceLevel = (percentage: number) => {
		if (percentage >= 90) return { level: "Excellent", icon: Trophy };
		if (percentage >= 80) return { level: "Good", icon: CheckCircle };
		if (percentage >= 60) return { level: "Average", icon: Target };
		return { level: "Needs Improvement", icon: AlertTriangle };
	};

	if (loading || loadingResults) {
		return null;
	}

	if (!user) {
		return null;
	}

	if (error || !results) {
		return (
			<MainLayout showNavbar={true}>
				<div className='min-h-screen bg-black pt-20 flex items-center justify-center'>
					<Card className='bg-red-500/10 border-red-500/20 max-w-md'>
						<CardContent className='p-6 text-center'>
							<AlertTriangle className='w-12 h-12 text-red-500 mx-auto mb-4' />
							<h3 className='text-lg font-semibold text-white mb-2'>
								Results Not Found
							</h3>
							<p className='text-slate-300 mb-4'>
								{error ||
									"The test results could not be found or are still being processed."}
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
			</MainLayout>
		);
	}

	const accuracy = results.accuracy || 0;
	const totalScore = results.correctAnswers || 0;
	const performance = getPerformanceLevel(accuracy);
	const PerformanceIcon = performance.icon;
	const totalQuestions = results.answers?.length || 0;
	const incorrectAnswers = totalQuestions - totalScore;

	return (
		<MainLayout showNavbar={true}>
			<div className='min-h-screen bg-black pt-20'>
				<div className='container mx-auto px-4 py-8'>
					{/* Header */}
					<div className='text-center mb-8'>
						<h1 className='text-4xl font-bold text-white mb-4'>Test Results</h1>
						<div className='flex items-center justify-center gap-4 text-slate-300'>
							<Clock className='w-5 h-5' />
							<span>
								Completed on{" "}
								{new Date(results.completedAt || "").toLocaleDateString()}
							</span>
						</div>
					</div>

					{/* Performance Overview */}
					<Card className='bg-gradient-to-br from-yellow-400/10 to-orange-400/10 border-yellow-400/20 mb-8'>
						<CardHeader className='text-center'>
							<div className='flex items-center justify-center mb-4'>
								<PerformanceIcon className='w-8 h-8 text-yellow-400 mr-3' />
								<CardTitle className='text-2xl text-white'>
									{performance.level}
								</CardTitle>
							</div>
							<div className='text-center'>
								<div className='text-4xl font-bold text-yellow-400 mb-2'>
									{accuracy}%
								</div>
								<Progress
									value={accuracy}
									className='w-full h-3 bg-slate-700'
								/>
							</div>
						</CardHeader>
					</Card>

					{/* Stats Grid */}
					<div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-8'>
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardContent className='p-6 text-center'>
								<div className='text-3xl font-bold text-green-400 mb-2'>
									{totalScore}
								</div>
								<div className='text-slate-300'>Correct Answers</div>
							</CardContent>
						</Card>

						<Card className='bg-slate-800/50 border-slate-700'>
							<CardContent className='p-6 text-center'>
								<div className='text-3xl font-bold text-red-400 mb-2'>
									{incorrectAnswers}
								</div>
								<div className='text-slate-300'>Incorrect Answers</div>
							</CardContent>
						</Card>

						<Card className='bg-slate-800/50 border-slate-700'>
							<CardContent className='p-6 text-center'>
								<div className='text-3xl font-bold text-blue-400 mb-2'>
									{totalQuestions}
								</div>
								<div className='text-slate-300'>Total Questions</div>
							</CardContent>
						</Card>
					</div>

					{/* Detailed Results */}
					<Card className='bg-slate-800/50 border-slate-700 mb-8'>
						<CardHeader>
							<CardTitle className='text-white flex items-center'>
								<BookOpen className='w-5 h-5 mr-2' />
								Question Details
							</CardTitle>
						</CardHeader>
						<CardContent>
					<div className='space-y-4'>
						{results.answers?.map((answer, index) => (
							<div
								key={index}
								className='flex items-center justify-between p-4 bg-slate-700/50 rounded-lg'
							>
										<div className='flex items-center'>
											<span className='text-slate-300 mr-4'>
												Question {index + 1}
											</span>
											{answer.isCorrect ? (
												<CheckCircle className='w-5 h-5 text-green-400' />
											) : (
												<XCircle className='w-5 h-5 text-red-400' />
											)}
										</div>
										<div className='flex items-center gap-2'>
											<Badge
												variant={answer.isCorrect ? "default" : "destructive"}
												className={
													answer.isCorrect ? "bg-green-500" : "bg-red-500"
												}
											>
												{answer.isCorrect ? "Correct" : "Incorrect"}
											</Badge>
											{answer.timeSpent && (
												<span className='text-slate-400 text-sm'>
													{Math.round(answer.timeSpent)}s
												</span>
											)}
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>

					{/* Action Buttons */}
					<div className='flex flex-col sm:flex-row gap-4 justify-center'>
						<Button
							onClick={() => router.push("/test")}
							className='bg-yellow-400 text-black hover:bg-yellow-500'
						>
							<Home className='w-4 h-4 mr-2' />
							Back to Tests
						</Button>
						<Button
							onClick={() => router.push("/progress")}
							variant='outline'
							className='border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black'
						>
							<TrendingUp className='w-4 h-4 mr-2' />
							View Progress
						</Button>
						<Button
							onClick={() => router.push("/questions")}
							variant='outline'
							className='border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-black'
						>
							<BookOpen className='w-4 h-4 mr-2' />
							Practice More
						</Button>
					</div>
				</div>
			</div>
		</MainLayout>
	);
}
