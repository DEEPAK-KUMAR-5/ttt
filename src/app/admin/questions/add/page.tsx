"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { MainLayout } from "@/components/layout/main-layout";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ArrowLeft, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuestions, useSubjects, useTopics } from "@/hooks/use-questions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

// interface Subject {
// 	id: string;
// 	name: string;
// 	code: string;
// }

// interface Topic {
// 	id: string;
// 	name: string;
// 	subject_id: string;
// }

interface QuestionOption {
	letter: "A" | "B" | "C" | "D";
	text: string;
}

export default function AddQuestionPage() {
	const router = useRouter();
	const { subjects } = useSubjects();
	const [selectedSubjectId, setSelectedSubjectId] = useState("");
	const { topics } = useTopics(selectedSubjectId);
	const { createQuestion } = useQuestions({}, false);
	const [loading, setLoading] = useState(false);

	const [formData, setFormData] = useState({
		prompt: "",
		subject_id: "",
		topic_id: "",
		difficulty: "medium" as "easy" | "medium" | "hard",
		explanation: "",
	});

	const [options, setOptions] = useState<QuestionOption[]>([
		{ letter: "A", text: "" },
		{ letter: "B", text: "" },
		{ letter: "C", text: "" },
		{ letter: "D", text: "" },
	]);

	useEffect(() => {
		if (formData.subject_id !== selectedSubjectId) {
			setSelectedSubjectId(formData.subject_id);
			setFormData((prev) => ({ ...prev, topic_id: "" }));
		}
	}, [formData.subject_id, selectedSubjectId]);

	const handleOptionChange = (letter: "A" | "B" | "C" | "D", text: string) => {
		setOptions((prev) =>
			prev.map((option) =>
				option.letter === letter ? { ...option, text } : option
			)
		);
	};

	const [correctAnswer, setCorrectAnswer] = useState<"A" | "B" | "C" | "D">(
		"A"
	);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!formData.prompt.trim()) {
			toast.error("Please enter a question");
			return;
		}

		if (formData.prompt.trim().length < 10) {
			toast.error("Question text must be at least 10 characters long");
			return;
		}

		if (!formData.subject_id) {
			toast.error("Please select a subject");
			return;
		}

		if (!formData.topic_id) {
			toast.error("Please select a topic");
			return;
		}

		if (options.some((option) => !option.text.trim())) {
			toast.error("Please fill in all answer options");
			return;
		}

		if (!correctAnswer) {
			toast.error("Please select the correct answer");
			return;
		}

		setLoading(true);

		try {
			const questionData = {
				prompt: formData.prompt.trim(),
				subject_id: formData.subject_id,
				topic_id: formData.topic_id,
				difficulty: formData.difficulty,
				explanation: formData.explanation.trim() || undefined,
				options: options.map((option, index) => ({
					option_text: option.text.trim(),
					is_correct: option.letter === correctAnswer,
					option_order: index + 1,
					option_letter: option.letter,
				})),
			};

			await createQuestion(questionData);
			toast.success("Question created successfully!");
			router.push("/admin/questions");
		} catch (error) {
			console.error("Error creating question:", error);
			toast.error("Failed to create question");
		} finally {
			setLoading(false);
		}
	};

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='Add New Question'
				description='Create a new question for the question bank'
			>
				<div className='max-w-4xl'>
					{/* Header */}
					<div className='flex items-center gap-4 mb-6'>
						<Link href='/admin/questions'>
							<Button
								variant='outline'
								size='sm'
								className='border-slate-600 text-slate-200 hover:bg-slate-700'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Back to Questions
							</Button>
						</Link>
					</div>

					<form onSubmit={handleSubmit} className='space-y-6'>
						{/* Question Details */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white'>Question Details</CardTitle>
								<CardDescription className='text-slate-400'>
									Enter the basic information for your question
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div>
									<Label
										htmlFor='question'
										className='text-slate-200 flex items-center justify-between'
									>
										Question Text
										<span
											className={`text-xs ${
												formData.prompt.trim().length < 10
													? "text-red-400"
													: "text-green-400"
											}`}
										>
											{formData.prompt.trim().length}/10 min
										</span>
									</Label>
									<Textarea
										id='question'
										placeholder='Enter the question text... (minimum 10 characters)'
										value={formData.prompt}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												prompt: e.target.value,
											}))
										}
										className={`mt-2 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400 min-h-[100px] ${
											formData.prompt.trim().length < 10 &&
											formData.prompt.length > 0
												? "border-red-400/50"
												: formData.prompt.trim().length >= 10
												? "border-green-400/50"
												: ""
										}`}
										required
									/>
									{formData.prompt.trim().length > 0 &&
										formData.prompt.trim().length < 10 && (
											<p className='text-red-400 text-xs mt-1'>
												Question must be at least 10 characters long
											</p>
										)}
								</div>

								<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
									<div>
										<Label htmlFor='subject' className='text-slate-200'>
											Subject
										</Label>
										<Select
											value={formData.subject_id}
											onValueChange={(value) =>
												setFormData((prev) => ({ ...prev, subject_id: value }))
											}
										>
											<SelectTrigger className='mt-2 bg-slate-700/50 border-slate-600 text-white'>
												<SelectValue placeholder='Select subject' />
											</SelectTrigger>
											<SelectContent className='bg-slate-800 border-slate-700'>
												{subjects.map((subject) => (
													<SelectItem
														key={subject.id}
														value={subject.id}
														className='text-white hover:bg-slate-700'
													>
														{subject.name} (
														{(subject as { code?: string }).code || subject.id})
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>

									<div>
										<Label htmlFor='topic' className='text-slate-200'>
											Topic
										</Label>
										<Select
											value={formData.topic_id}
											onValueChange={(value) =>
												setFormData((prev) => ({ ...prev, topic_id: value }))
											}
											disabled={!formData.subject_id}
										>
											<SelectTrigger className='mt-2 bg-slate-700/50 border-slate-600 text-white'>
												<SelectValue placeholder='Select topic' />
											</SelectTrigger>
											<SelectContent className='bg-slate-800 border-slate-700'>
												{topics.map((topic) => (
													<SelectItem
														key={topic.id}
														value={topic.id}
														className='text-white hover:bg-slate-700'
													>
														{topic.name}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>
								</div>

								<div>
									<Label className='text-slate-200'>Difficulty Level</Label>
									<RadioGroup
										value={formData.difficulty}
										onValueChange={(value: "easy" | "medium" | "hard") =>
											setFormData((prev) => ({
												...prev,
												difficulty: value,
											}))
										}
										className='flex gap-6 mt-2'
									>
										<div className='flex items-center space-x-2'>
											<RadioGroupItem
												value='easy'
												id='easy'
												className='border-green-400 text-green-400'
											/>
											<Label htmlFor='easy' className='text-green-400'>
												Easy
											</Label>
										</div>
										<div className='flex items-center space-x-2'>
											<RadioGroupItem
												value='medium'
												id='medium'
												className='border-yellow-400 text-yellow-400'
											/>
											<Label htmlFor='medium' className='text-yellow-400'>
												Medium
											</Label>
										</div>
										<div className='flex items-center space-x-2'>
											<RadioGroupItem
												value='hard'
												id='hard'
												className='border-red-400 text-red-400'
											/>
											<Label htmlFor='hard' className='text-red-400'>
												Hard
											</Label>
										</div>
									</RadioGroup>
								</div>
							</CardContent>
						</Card>

						{/* Answer Options */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white'>Answer Options</CardTitle>
								<CardDescription className='text-slate-400'>
									Provide four multiple choice options and select the correct
									answer
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<RadioGroup
									value={correctAnswer}
									onValueChange={(value) =>
										setCorrectAnswer(value as "A" | "B" | "C" | "D")
									}
									className='space-y-4'
								>
									{options.map((option) => (
										<div key={option.letter} className='flex items-start gap-4'>
											<div className='flex items-center space-x-2 mt-2'>
												<RadioGroupItem
													value={option.letter}
													id={option.letter}
													className='border-green-400 text-green-400'
												/>
												<Label
													htmlFor={option.letter}
													className='text-white font-medium'
												>
													{option.letter}
												</Label>
											</div>
											<div className='flex-1'>
												<Input
													placeholder={`Option ${option.letter} text...`}
													value={option.text}
													onChange={(e) =>
														handleOptionChange(option.letter, e.target.value)
													}
													className='bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400'
													required
												/>
											</div>
										</div>
									))}
								</RadioGroup>
								<p className='text-sm text-slate-400'>
									Select the radio button next to the correct answer
								</p>
							</CardContent>
						</Card>

						{/* Explanation */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white'>Explanation</CardTitle>
								<CardDescription className='text-slate-400'>
									Provide an explanation for the correct answer (optional)
								</CardDescription>
							</CardHeader>
							<CardContent>
								<Textarea
									placeholder='Explain why this is the correct answer...'
									value={formData.explanation}
									onChange={(e) =>
										setFormData((prev) => ({
											...prev,
											explanation: e.target.value,
										}))
									}
									className='bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400 min-h-[80px]'
								/>
							</CardContent>
						</Card>

						{/* Submit Button */}
						<div className='flex justify-end gap-4'>
							<Link href='/admin/questions'>
								<Button
									variant='outline'
									className='border-slate-600 text-slate-200 hover:bg-slate-700'
								>
									Cancel
								</Button>
							</Link>
							<Button
								type='submit'
								disabled={loading}
								className='bg-yellow-400 text-black hover:bg-yellow-500'
							>
								{loading ? (
									<>
										<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2'></div>
										Creating...
									</>
								) : (
									<>
										<Save className='w-4 h-4 mr-2' />
										Create Question
									</>
								)}
							</Button>
						</div>
					</form>
				</div>
			</AdminLayout>
		</MainLayout>
	);
}
