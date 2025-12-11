"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function TestSimplePage() {
	const [testData] = useState({
		question: "What is the primary purpose of an aircraft's altimeter?",
		difficulty: "medium" as "easy" | "medium" | "hard",
		correctAnswer: "A" as "A" | "B" | "C" | "D",
		options: [
			{
				letter: "A",
				text: "To measure altitude above sea level",
				isCorrect: true,
			},
			{ letter: "B", text: "To measure airspeed", isCorrect: false },
			{ letter: "C", text: "To measure fuel level", isCorrect: false },
			{ letter: "D", text: "To measure engine temperature", isCorrect: false },
		],
		explanation:
			"An altimeter measures the aircraft's altitude above sea level using atmospheric pressure.",
	});

	const [userAnswer, setUserAnswer] = useState<"A" | "B" | "C" | "D" | null>(
		null
	);
	const [showResult, setShowResult] = useState(false);

	const handleSubmit = () => {
		if (userAnswer) {
			setShowResult(true);
		}
	};

	const isCorrect = userAnswer === testData.correctAnswer;

	return (
		<div className='min-h-screen bg-black text-white p-8'>
			<div className='max-w-4xl mx-auto'>
				<h1 className='text-4xl font-bold mb-8 text-yellow-400 text-center'>
					Simple Functionality Test
				</h1>

				<div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
					{/* Question Display */}
					<Card className='bg-gray-900/50 border-yellow-400/20'>
						<CardHeader>
							<CardTitle className='text-yellow-400'>Question</CardTitle>
						</CardHeader>
						<CardContent className='space-y-4'>
							<div>
								<Label className='text-sm text-gray-300'>Question Text</Label>
								<p className='text-white mt-1'>{testData.question}</p>
							</div>

							<div>
								<Label className='text-sm text-gray-300'>Difficulty</Label>
								<Badge
									variant='outline'
									className={`
										mt-1
										${testData.difficulty === "easy" ? "border-green-400/30 text-green-400" : ""}
										${
											testData.difficulty === "medium"
												? "border-yellow-400/30 text-yellow-400"
												: ""
										}
										${testData.difficulty === "hard" ? "border-red-400/30 text-red-400" : ""}
									`}
								>
									{testData.difficulty}
								</Badge>
							</div>

							<div>
								<Label className='text-sm text-gray-300'>Options</Label>
								<div className='space-y-2 mt-2'>
									{testData.options.map((option) => (
										<div
											key={option.letter}
											className='flex items-center gap-3'
										>
											<span className='w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-sm font-semibold'>
												{option.letter}
											</span>
											<span className='text-white'>{option.text}</span>
											{option.isCorrect && (
												<Badge
													variant='secondary'
													className='bg-green-600 text-white'
												>
													Correct
												</Badge>
											)}
										</div>
									))}
								</div>
							</div>

							<div>
								<Label className='text-sm text-gray-300'>Explanation</Label>
								<p className='text-gray-300 mt-1'>{testData.explanation}</p>
							</div>
						</CardContent>
					</Card>

					{/* Answer Interface */}
					<Card className='bg-gray-900/50 border-blue-400/20'>
						<CardHeader>
							<CardTitle className='text-blue-400'>Answer Interface</CardTitle>
						</CardHeader>
						<CardContent className='space-y-6'>
							<div>
								<Label className='text-sm text-gray-300 mb-3 block'>
									Select your answer:
								</Label>
								<div className='grid grid-cols-2 gap-3'>
									{(["A", "B", "C", "D"] as const).map((letter) => (
										<Button
											key={letter}
											variant={userAnswer === letter ? "default" : "outline"}
											className={`
												w-full h-12 text-lg font-semibold
												${
													userAnswer === letter
														? "bg-blue-600 hover:bg-blue-700"
														: "border-gray-600 text-gray-300 hover:bg-gray-800"
												}
											`}
											onClick={() => setUserAnswer(letter)}
										>
											{letter}
										</Button>
									))}
								</div>
							</div>

							{userAnswer && (
								<Button
									onClick={handleSubmit}
									className='w-full bg-yellow-500 hover:bg-yellow-600 text-black font-semibold'
								>
									Submit Answer
								</Button>
							)}

							{showResult && (
								<div
									className={`p-4 rounded-lg border ${
										isCorrect
											? "bg-green-900/20 border-green-500/50"
											: "bg-red-900/20 border-red-500/50"
									}`}
								>
									<h3
										className={`font-semibold mb-2 ${
											isCorrect ? "text-green-400" : "text-red-400"
										}`}
									>
										{isCorrect ? "Correct!" : "Incorrect!"}
									</h3>
									<p className='text-gray-300 text-sm'>
										{isCorrect
											? "Great job! You answered correctly."
											: `The correct answer is ${testData.correctAnswer}.`}
									</p>
									{!isCorrect && (
										<p className='text-gray-400 text-sm mt-2'>
											{testData.explanation}
										</p>
									)}
								</div>
							)}
						</CardContent>
					</Card>
				</div>

				{/* Test Results */}
				<div className='mt-8 text-center'>
					<Card className='bg-gray-900/50 border-purple-400/20 max-w-2xl mx-auto'>
						<CardHeader>
							<CardTitle className='text-purple-400'>Test Summary</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-3 gap-4 text-center'>
								<div>
									<p className='text-2xl font-bold text-yellow-400'>1</p>
									<p className='text-sm text-gray-300'>Total Questions</p>
								</div>
								<div>
									<p className='text-2xl font-bold text-green-400'>
										{showResult && isCorrect ? "1" : "0"}
									</p>
									<p className='text-sm text-gray-300'>Correct</p>
								</div>
								<div>
									<p className='text-2xl font-bold text-blue-400'>
										{showResult ? "100%" : "0%"}
									</p>
									<p className='text-sm text-gray-300'>Accuracy</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
