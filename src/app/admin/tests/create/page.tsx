"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { MainLayout } from "@/components/layout/main-layout";
import type { QuestionWithOptions } from "@/lib/api-types";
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
import { ArrowLeft, Save, CheckCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AdminService } from "@/lib/api-service";

interface Subject {
	id: string;
	name: string;
	description: string;
}

export default function CreateTestTemplatePage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const [loadingSubjects, setLoadingSubjects] = useState(true);

	const [formData, setFormData] = useState({
		name: "",
		description: "",
		duration_minutes: 60,
		total_questions: 50,
		test_type: "complete" as "complete" | "subject_wise" | "micro",
		subject_filters: [] as string[],
	});

	useEffect(() => {
		loadSubjects();
	}, []);

	const loadSubjects = async () => {
		try {
			setLoadingSubjects(true);
			const response = await AdminService.getQuestions({ limit: 1 });

			if (response.success && response.data) {
			// Extract unique subjects from questions
			const subjects = new Map();
			const questions = (response.data as { questions?: QuestionWithOptions[] }).questions || [];
			questions.forEach((question) => {
				if (question.subject && typeof question.subject !== 'string') {
					const subjectId = question.subject._id || question.subject.id;
					subjects.set(subjectId, {
						id: subjectId,
						name: question.subject.name,
						description: question.subject.description || "",
					});
				}
			});
			setSubjects(Array.from(subjects.values()));
		}
		} catch (error) {
			console.error("Error loading subjects:", error);
			toast.error("Failed to load subjects");
		} finally {
			setLoadingSubjects(false);
		}
	};

	const handleSubjectToggle = (subjectId: string) => {
		setFormData((prev) => ({
			...prev,
			subject_filters: prev.subject_filters.includes(subjectId)
				? prev.subject_filters.filter((id) => id !== subjectId)
				: [...prev.subject_filters, subjectId],
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!formData.name.trim()) {
			toast.error("Please enter a test name");
			return;
		}

		if (formData.duration_minutes < 1) {
			toast.error("Duration must be at least 1 minute");
			return;
		}

		if (formData.total_questions < 1) {
			toast.error("Total questions must be at least 1");
			return;
		}

		// Sanitize inputs - comprehensive XSS prevention
		const sanitizedName = formData.name
			.trim()
			.replace(/[<>'&quot;&]/g, "")
			.replace(/javascript:/gi, "")
			.replace(/data:/gi, "")
			.slice(0, 255); // Limit length
		const sanitizedDescription = formData.description
			.trim()
			.replace(/[<>'"&]/g, "")
			.replace(/javascript:/gi, "")
			.replace(/data:/gi, "")
			.slice(0, 1000); // Limit length

		setLoading(true);

		try {
			// Create test template using API service
			const templateData = {
				name: sanitizedName,
				description: sanitizedDescription || "",
				durationMinutes: formData.duration_minutes,
				totalQuestions: formData.total_questions,
				type: formData.test_type,
				subjectFilters:
					formData.subject_filters.length > 0 ? formData.subject_filters : [],
				isActive: true,
			};

			const response = await AdminService.createTestTemplate(templateData);

			if (response.success) {
				toast.success("Test template created successfully!");
				router.push("/admin/tests/manage");
			} else {
				toast.error("Failed to create test template");
			}
		} catch (error) {
			console.error("Error creating test template:", error);
			toast.error("Failed to create test template");
		} finally {
			setLoading(false);
		}
	};

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='Create Test Template'
				description='Design a new test template for the platform'
			>
				<div className='max-w-4xl'>
					{/* Header */}
					<div className='flex items-center gap-4 mb-6'>
						<Link href='/admin'>
							<Button
								variant='outline'
								size='sm'
								className='border-slate-600 text-slate-200 hover:bg-slate-700'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Back to Admin
							</Button>
						</Link>
					</div>

					<form onSubmit={handleSubmit} className='space-y-6'>
						{/* Test Details */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white'>
									Test Template Details
								</CardTitle>
								<CardDescription className='text-slate-400'>
									Configure the basic information for your test template
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div>
									<Label htmlFor='name' className='text-slate-200'>
										Test Name
									</Label>
									<Input
										id='name'
										placeholder='Enter test template name...'
										value={formData.name}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												name: e.target.value,
											}))
										}
										className='mt-2 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400'
										required
									/>
								</div>

								<div>
									<Label htmlFor='description' className='text-slate-200'>
										Description
									</Label>
									<Textarea
										id='description'
										placeholder='Enter test description...'
										value={formData.description}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												description: e.target.value,
											}))
										}
										className='mt-2 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400 min-h-[100px]'
									/>
								</div>

								<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
									<div>
										<Label htmlFor='duration' className='text-slate-200'>
											Duration (minutes)
										</Label>
										<Input
											id='duration'
											type='number'
											min='1'
											value={formData.duration_minutes}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													duration_minutes: parseInt(e.target.value) || 0,
												}))
											}
											className='mt-2 bg-slate-700/50 border-slate-600 text-white'
											required
										/>
									</div>

									<div>
										<Label htmlFor='questions' className='text-slate-200'>
											Total Questions
										</Label>
										<Input
											id='questions'
											type='number'
											min='1'
											value={formData.total_questions}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													total_questions: parseInt(e.target.value) || 0,
												}))
											}
											className='mt-2 bg-slate-700/50 border-slate-600 text-white'
											required
										/>
									</div>

									<div>
										<Label htmlFor='type' className='text-slate-200'>
											Test Type
										</Label>
										<Select
											value={formData.test_type}
											onValueChange={(
												value: "complete" | "subject_wise" | "micro"
											) =>
												setFormData((prev) => ({ ...prev, test_type: value }))
											}
										>
											<SelectTrigger className='mt-2 bg-slate-700/50 border-slate-600 text-white'>
												<SelectValue />
											</SelectTrigger>
											<SelectContent className='bg-slate-700 border-slate-600'>
												<SelectItem value='complete'>Complete Test</SelectItem>
												<SelectItem value='subject_wise'>
													Subject-wise
												</SelectItem>
												<SelectItem value='micro'>Micro Test</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>

								{/* Subject Selection */}
								<div className='mt-6'>
									<Label className='text-slate-200 mb-3 block'>
										Subject Filters
									</Label>
									<p className='text-slate-400 text-sm mb-4'>
										Select subjects to include in this test template. Leave
										empty for all subjects.
									</p>
									{loadingSubjects ? (
										<div className='text-slate-400'>Loading subjects...</div>
									) : (
										<div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
											{subjects.map((subject) => (
												<div
													key={subject.id}
													className={`p-3 rounded-lg border cursor-pointer transition-colors ${
														formData.subject_filters.includes(subject.id)
															? "bg-yellow-400/20 border-yellow-400/50 text-yellow-400"
															: "bg-slate-700/50 border-slate-600 text-slate-300 hover:border-slate-500"
													}`}
													onClick={() => handleSubjectToggle(subject.id)}
												>
													<div className='flex items-center justify-between'>
														<div>
															<h4 className='font-medium'>{subject.name}</h4>
															<p className='text-sm opacity-75 mt-1'>
																{subject.description}
															</p>
														</div>
														{formData.subject_filters.includes(subject.id) && (
															<div className='w-5 h-5 rounded-full bg-yellow-400 flex items-center justify-center'>
																<CheckCircle className='w-3 h-3 text-black' />
															</div>
														)}
													</div>
												</div>
											))}
										</div>
									)}
								</div>
							</CardContent>
						</Card>

						{/* Actions */}
						<div className='flex justify-end gap-4'>
							<Link href='/admin/tests/manage'>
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
								className='bg-blue-600 hover:bg-blue-700 text-white'
							>
								{loading ? (
									<>Creating...</>
								) : (
									<>
										<Save className='w-4 h-4 mr-2' />
										Create Test Template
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
