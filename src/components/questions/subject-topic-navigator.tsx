"use client";

import React, { useState, useEffect, useCallback } from "react";
import { questionService } from "../../lib/questions";
import type { SubjectHierarchy } from "../../lib/api-types";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Alert, AlertDescription } from "../ui/alert";
import {
	BookOpen,
	FolderOpen,
	ChevronRight,
	ChevronDown,
	Search,
	Loader2,
	AlertCircle,
	Target,
	TrendingUp,
	Zap,
} from "lucide-react";

interface SubjectTopicNavigatorProps {
	selectedSubjectId?: string;
	selectedTopicId?: string;
	onSubjectSelect?: (subjectId: string) => void;
	onTopicSelect?: (topicId: string) => void;
	onClearSelection?: () => void;
	showQuestionCounts?: boolean;
	className?: string;
}

interface ExpandedState {
	[subjectId: string]: boolean;
}

export function SubjectTopicNavigator({
	selectedSubjectId,
	selectedTopicId,
	onSubjectSelect,
	onTopicSelect,
	onClearSelection,
	showQuestionCounts = true,
	className = "",
}: SubjectTopicNavigatorProps) {
	const [subjects, setSubjects] = useState<SubjectHierarchy[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [expandedSubjects, setExpandedSubjects] = useState<ExpandedState>({});

	const loadSubjects = useCallback(async () => {
		try {
			setLoading(true);
			const subjectsData = await questionService.getSubjectsWithTopics();
			setSubjects(subjectsData as SubjectHierarchy[]);

			// Auto-expand selected subject
			if (selectedSubjectId) {
				setExpandedSubjects((prev) => ({
					...prev,
					[selectedSubjectId]: true,
				}));
			}
		} catch (err) {
			setError("Failed to load subjects and topics");
			console.error(err);
		} finally {
			setLoading(false);
		}
	}, [selectedSubjectId]);

	useEffect(() => {
		loadSubjects();
	}, [loadSubjects]);

	const toggleSubjectExpansion = (subjectId: string) => {
		setExpandedSubjects((prev) => ({
			...prev,
			[subjectId]: !prev[subjectId],
		}));
	};

	const handleSubjectClick = (subjectId: string) => {
		onSubjectSelect?.(subjectId);
		// Auto-expand when selected
		if (!expandedSubjects[subjectId]) {
			setExpandedSubjects((prev) => ({
				...prev,
				[subjectId]: true,
			}));
		}
	};

	const handleTopicClick = (topicId: string) => {
		onTopicSelect?.(topicId);
	};

	const getDifficultyColor = (difficulty: string) => {
		switch (difficulty) {
			case "easy":
				return "text-green-600";
			case "medium":
				return "text-yellow-600";
			case "hard":
				return "text-red-600";
			default:
				return "text-gray-600";
		}
	};

	const getDifficultyIcon = (difficulty: string) => {
		switch (difficulty) {
			case "easy":
				return <Target className='w-3 h-3' />;
			case "medium":
				return <TrendingUp className='w-3 h-3' />;
			case "hard":
				return <Zap className='w-3 h-3' />;
			default:
				return null;
		}
	};

	const filteredSubjects = subjects.filter((subject) => {
		if (!searchTerm) return true;

		const subjectMatches =
			subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			subject.description?.toLowerCase().includes(searchTerm.toLowerCase());

		const topicMatches = subject.topics?.some(
			(topic: { name: string; description?: string }) =>
				topic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
				topic.description?.toLowerCase().includes(searchTerm.toLowerCase())
		);

		return subjectMatches || topicMatches;
	});

	if (loading) {
		return (
			<Card className={className}>
				<CardContent className='p-8 text-center'>
					<Loader2 className='h-8 w-8 animate-spin mx-auto mb-4' />
					<p className='text-muted-foreground'>
						Loading subjects and topics...
					</p>
				</CardContent>
			</Card>
		);
	}

	if (error) {
		return (
			<Alert variant='destructive' className={className}>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>{error}</AlertDescription>
			</Alert>
		);
	}

	return (
		<Card className={className}>
			<CardHeader>
				<CardTitle className='flex items-center gap-2'>
					<BookOpen className='w-5 h-5' />
					Subjects & Topics
				</CardTitle>

				{/* Search Input */}
				<div className='relative'>
					<Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4' />
					<Input
						placeholder='Search subjects and topics...'
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className='pl-10'
					/>
				</div>

				{/* Clear Selection Button */}
				{(selectedSubjectId || selectedTopicId) && (
					<Button
						variant='outline'
						size='sm'
						onClick={onClearSelection}
						className='w-full'
					>
						Clear Selection
					</Button>
				)}
			</CardHeader>

			<CardContent className='p-0'>
				{filteredSubjects.length === 0 ? (
					<div className='p-6 text-center text-muted-foreground'>
						{searchTerm
							? "No subjects or topics found matching your search."
							: "No subjects available."}
					</div>
				) : (
					<div className='space-y-1'>
						{filteredSubjects.map((subject) => {
							const isExpanded = expandedSubjects[subject.id];
							const isSelected = selectedSubjectId === subject.id;
							const hasSelectedTopic = subject.topics?.some(
								(topic: { id: string }) => topic.id === selectedTopicId
							);

							return (
								<div
									key={subject.id}
									className='border-b border-gray-100 last:border-b-0'
								>
									{/* Subject Row */}
									<Button
										variant='ghost'
										onClick={() => handleSubjectClick(subject.id)}
										className={`w-full justify-start h-auto p-3 rounded-none ${
											isSelected ? "bg-blue-50 border-r-2 border-blue-500" : ""
										} ${hasSelectedTopic ? "bg-green-50" : ""}`}
									>
										<div className='flex items-center gap-2 flex-1'>
											<BookOpen className='w-4 h-4 text-blue-600' />
											<div className='text-left flex-1'>
												<div className='font-medium'>{subject.name}</div>
												{subject.description && (
													<div className='text-sm text-muted-foreground'>
														{subject.description}
													</div>
												)}
												{showQuestionCounts &&
													subject.question_count !== undefined && (
														<div className='text-xs text-muted-foreground'>
															{subject.question_count} questions
														</div>
													)}
											</div>
											{subject.topics && subject.topics.length > 0 && (
												<Button
													variant='ghost'
													size='sm'
													onClick={(e) => {
														e.stopPropagation();
														toggleSubjectExpansion(subject.id);
													}}
													className='p-1'
												>
													{isExpanded ? (
														<ChevronDown className='w-4 h-4' />
													) : (
														<ChevronRight className='w-4 h-4' />
													)}
												</Button>
											)}
										</div>
									</Button>

									{/* Topics */}
									{isExpanded &&
										subject.topics &&
										subject.topics.length > 0 && (
											<div className='bg-gray-50'>
												{subject.topics.map((topic) => {
													const isTopicSelected = selectedTopicId === topic.id;

													return (
														<Button
															key={topic.id}
															variant='ghost'
															onClick={() => handleTopicClick(topic.id)}
															className={`w-full justify-start h-auto p-3 pl-8 rounded-none ${
																isTopicSelected
																	? "bg-green-100 border-r-2 border-green-500"
																	: ""
															}`}
														>
															<div className='flex items-center gap-2 flex-1'>
																<FolderOpen className='w-4 h-4 text-green-600' />
																<div className='text-left flex-1'>
																	<div className='font-medium'>
																		{topic.name}
																	</div>
																	{topic.description && (
																		<div className='text-sm text-muted-foreground'>
																			{topic.description}
																		</div>
																	)}
																	{showQuestionCounts && (
																		<div className='text-xs text-muted-foreground'>
																			{/* Question count would be loaded separately */}
																		</div>
																	)}
																</div>
																{isTopicSelected && (
																	<Badge
																		variant='secondary'
																		className='ml-auto'
																	>
																		Selected
																	</Badge>
																)}
															</div>
														</Button>
													);
												})}
											</div>
										)}
								</div>
							);
						})}
					</div>
				)}
			</CardContent>
		</Card>
	);
}

// Compact version for smaller spaces
export function CompactSubjectTopicNavigator({
	selectedSubjectId,
	selectedTopicId,
	onSubjectSelect,
	onTopicSelect,
	onClearSelection,
	className = "",
}: Omit<SubjectTopicNavigatorProps, "showQuestionCounts">) {
	const [subjects, setSubjects] = useState<SubjectHierarchy[]>([]);
	const [loading, setLoading] = useState(true);

	const loadSubjects = useCallback(async () => {
		try {
			setLoading(true);
			const subjectsData = await questionService.getSubjectsWithTopics();
			setSubjects(subjectsData as SubjectHierarchy[]);
		} catch (err) {
			console.error(err);
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		loadSubjects();
	}, [loadSubjects]);

	if (loading) {
		return (
			<div className={`flex items-center gap-2 ${className}`}>
				<Loader2 className='w-4 h-4 animate-spin' />
				<span className='text-sm text-muted-foreground'>Loading...</span>
			</div>
		);
	}

	const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
	const selectedTopic = selectedSubject?.topics?.find(
		(t: { id: string }) => t.id === selectedTopicId
	);

	return (
		<div className={`flex flex-wrap gap-2 ${className}`}>
			{/* Subject Selector */}
			<select
				value={selectedSubjectId || ""}
				onChange={(e) => onSubjectSelect?.(e.target.value)}
				className='px-3 py-1 border rounded-md text-sm'
			>
				<option value=''>All Subjects</option>
				{subjects.map((subject) => (
					<option key={subject.id} value={subject.id}>
						{subject.name}
					</option>
				))}
			</select>

			{/* Topic Selector */}
			{selectedSubject &&
				selectedSubject.topics &&
				selectedSubject.topics.length > 0 && (
					<select
						value={selectedTopicId || ""}
						onChange={(e) => onTopicSelect?.(e.target.value)}
						className='px-3 py-1 border rounded-md text-sm'
					>
						<option value=''>All Topics</option>
						{selectedSubject.topics.map(
							(topic: { id?: string; _id?: string; name?: string; topic_name?: string }) => (
								<option key={topic.id || topic._id} value={topic.id || topic._id}>
									{topic.name || topic.topic_name}
								</option>
							)
						)}
					</select>
				)}

			{/* Clear Button */}
			{(selectedSubjectId || selectedTopicId) && (
				<Button variant='outline' size='sm' onClick={onClearSelection}>
					Clear
				</Button>
			)}
		</div>
	);
}
