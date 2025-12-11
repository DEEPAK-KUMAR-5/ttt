"use client";

import React from "react";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Target, TrendingUp, Zap } from "lucide-react";
// Removed Supabase type import - using local types instead

type QuestionDifficulty = "easy" | "medium" | "hard";

interface DifficultySelectorProps {
	selectedDifficulty: QuestionDifficulty | "all";
	onDifficultyChange: (difficulty: QuestionDifficulty | "all") => void;
	showStats?: boolean;
	difficultyStats?: {
		easy: number;
		medium: number;
		hard: number;
		total: number;
	};
	className?: string;
}

const difficultyConfig = {
	easy: {
		label: "Easy",
		description: "Basic concepts and definitions",
		icon: Target,
		color: "bg-green-100 text-green-800 border-green-200",
		hoverColor: "hover:bg-green-50",
		selectedColor: "bg-green-600 text-white border-green-600",
		iconColor: "text-green-600",
	},
	medium: {
		label: "Medium",
		description: "Application and analysis",
		icon: TrendingUp,
		color: "bg-yellow-100 text-yellow-800 border-yellow-200",
		hoverColor: "hover:bg-yellow-50",
		selectedColor: "bg-yellow-600 text-white border-yellow-600",
		iconColor: "text-yellow-600",
	},
	hard: {
		label: "Hard",
		description: "Complex scenarios and synthesis",
		icon: Zap,
		color: "bg-red-100 text-red-800 border-red-200",
		hoverColor: "hover:bg-red-50",
		selectedColor: "bg-red-600 text-white border-red-600",
		iconColor: "text-red-600",
	},
};

export function DifficultySelector({
	selectedDifficulty,
	onDifficultyChange,
	showStats = false,
	difficultyStats,
	className = "",
}: DifficultySelectorProps) {
	const getDifficultyConfig = (difficulty: QuestionDifficulty) => {
		return difficultyConfig[difficulty];
	};

	const getPercentage = (count: number, total: number) => {
		return total > 0 ? Math.round((count / total) * 100) : 0;
	};

	return (
		<Card className={className}>
			<CardHeader>
				<CardTitle className='flex items-center gap-2'>
					<Target className='w-5 h-5' />
					Difficulty Level
				</CardTitle>
			</CardHeader>
			<CardContent>
				<div className='space-y-3'>
					{/* All Difficulties Option */}
					<Button
						variant={selectedDifficulty === "all" ? "default" : "outline"}
						onClick={() => onDifficultyChange("all")}
						className='w-full justify-start h-auto p-4'
					>
						<div className='flex items-center gap-3'>
							<div className='flex gap-1'>
								<Target className='w-4 h-4 text-green-600' />
								<TrendingUp className='w-4 h-4 text-yellow-600' />
								<Zap className='w-4 h-4 text-red-600' />
							</div>
							<div className='text-left'>
								<div className='font-medium'>All Difficulties</div>
								<div className='text-sm text-muted-foreground'>
									Practice with questions of all levels
								</div>
								{showStats && difficultyStats && (
									<div className='text-xs text-muted-foreground mt-1'>
										{difficultyStats.total} questions available
									</div>
								)}
							</div>
						</div>
					</Button>

					{/* Individual Difficulty Options */}
					{(Object.keys(difficultyConfig) as QuestionDifficulty[]).map(
						(difficulty) => {
							const config = getDifficultyConfig(difficulty);
							const Icon = config.icon;
							const isSelected = selectedDifficulty === difficulty;
							const count = difficultyStats?.[difficulty] || 0;
							const percentage = getPercentage(
								count,
								difficultyStats?.total || 0
							);

							return (
								<Button
									key={difficulty}
									variant={isSelected ? "default" : "outline"}
									onClick={() => onDifficultyChange(difficulty)}
									className={`w-full justify-start h-auto p-4 transition-all ${
										isSelected ? config.selectedColor : config.hoverColor
									}`}
								>
									<div className='flex items-center gap-3'>
										<Icon
											className={`w-5 h-5 ${
												isSelected ? "text-white" : config.iconColor
											}`}
										/>
										<div className='text-left flex-1'>
											<div className='font-medium'>{config.label}</div>
											<div className='text-sm text-muted-foreground'>
												{config.description}
											</div>
											{showStats && difficultyStats && (
												<div className='flex items-center gap-2 mt-1'>
													<div className='text-xs text-muted-foreground'>
														{count} questions
													</div>
													<div className='flex-1 bg-gray-200 rounded-full h-1.5'>
														<div
															className={`h-1.5 rounded-full ${
																difficulty === "easy"
																	? "bg-green-500"
																	: difficulty === "medium"
																	? "bg-yellow-500"
																	: "bg-red-500"
															}`}
															style={{ width: `${percentage}%` }}
														/>
													</div>
													<div className='text-xs text-muted-foreground'>
														{percentage}%
													</div>
												</div>
											)}
										</div>
										{isSelected && (
											<Badge variant='secondary' className='ml-auto'>
												Selected
											</Badge>
										)}
									</div>
								</Button>
							);
						}
					)}
				</div>

				{/* Difficulty Legend */}
				<div className='mt-4 pt-4 border-t'>
					<div className='text-sm text-muted-foreground mb-2'>
						Difficulty Guide:
					</div>
					<div className='space-y-1 text-xs'>
						<div className='flex items-center gap-2'>
							<div className='w-3 h-3 bg-green-500 rounded-full'></div>
							<span>
								Easy: Basic concepts, definitions, and simple applications
							</span>
						</div>
						<div className='flex items-center gap-2'>
							<div className='w-3 h-3 bg-yellow-500 rounded-full'></div>
							<span>Medium: Analysis, comparison, and moderate complexity</span>
						</div>
						<div className='flex items-center gap-2'>
							<div className='w-3 h-3 bg-red-500 rounded-full'></div>
							<span>
								Hard: Complex scenarios, synthesis, and advanced concepts
							</span>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}

// Compact version for smaller spaces
export function CompactDifficultySelector({
	selectedDifficulty,
	onDifficultyChange,
	className = "",
}: Omit<DifficultySelectorProps, "showStats" | "difficultyStats">) {
	return (
		<div className={`flex gap-2 ${className}`}>
			<Button
				variant={selectedDifficulty === "all" ? "default" : "outline"}
				size='sm'
				onClick={() => onDifficultyChange("all")}
			>
				All
			</Button>
			{(Object.keys(difficultyConfig) as QuestionDifficulty[]).map(
				(difficulty) => {
					const config = difficultyConfig[difficulty];
					const Icon = config.icon;
					const isSelected = selectedDifficulty === difficulty;

					return (
						<Button
							key={difficulty}
							variant={isSelected ? "default" : "outline"}
							size='sm'
							onClick={() => onDifficultyChange(difficulty)}
							className={`flex items-center gap-1 ${
								isSelected ? config.selectedColor : ""
							}`}
						>
							<Icon
								className={`w-3 h-3 ${
									isSelected ? "text-white" : config.iconColor
								}`}
							/>
							{config.label}
						</Button>
					);
				}
			)}
		</div>
	);
}
