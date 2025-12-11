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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	ArrowLeft,
	Plus,
	Search,
	MoreVertical,
	Trash2,
	ToggleLeft,
	ToggleRight,
	Clock,
	BookOpen,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { AdminService } from "@/lib/api-service";

interface TestTemplate {
	id: string;
	name: string;
	description: string | null;
	duration_minutes: number;
	total_questions: number;
	test_type: "complete" | "subject_wise" | "micro";
	subject_filters: string[] | null;
	topic_filters: string[] | null;
	difficulty_filter: string | null;
	is_active: boolean;
	created_at: string;
	updated_at: string;
}

interface Subject {
	id: string;
	name: string;
}

export default function ManageTestTemplatesPage() {
	const [templates, setTemplates] = useState<TestTemplate[]>([]);
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);

	useEffect(() => {
		loadData();
	}, []);

	const loadData = async () => {
		try {
			setLoading(true);

			// Load test templates
			const templatesResponse = await AdminService.getTests();
			if (templatesResponse.success && templatesResponse.data) {
				setTemplates(
					(templatesResponse.data as { tests?: TestTemplate[] }).tests || []
				);
			}

		// Load subjects for display
		const subjectsResponse = await AdminService.getQuestions({ limit: 1 });
		if (subjectsResponse.success && subjectsResponse.data) {
			// Extract unique subjects from questions
			const subjects = new Map();
			const questions = subjectsResponse.data.questions as QuestionWithOptions[];
			questions.forEach((question) => {
				if (question.subject && typeof question.subject !== 'string') {
					subjects.set(question.subject._id, question.subject);
				}
			});
			setSubjects(Array.from(subjects.values()));
		}
		} catch (error) {
			console.error("Error loading data:", error);
			toast.error("Failed to load test templates");
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteTemplate = async (templateId: string) => {
		try {
			const response = await AdminService.deleteTestTemplate(templateId);

			if (response.success) {
				toast.success("Test template deleted successfully");
				setTemplates((prev) => prev.filter((t) => t.id !== templateId));
				setDeleteDialogOpen(false);
				setTemplateToDelete(null);
			} else {
				toast.error("Failed to delete test template");
			}
		} catch (error) {
			console.error("Error deleting template:", error);
			toast.error("Failed to delete test template");
		}
	};

	const handleToggleActive = async (
		templateId: string,
		currentStatus: boolean
	) => {
		try {
			const response = await AdminService.updateTestTemplate(templateId, {
				isActive: !currentStatus,
			});

			if (response.success) {
				toast.success(
					`Template ${
						!currentStatus ? "activated" : "deactivated"
					} successfully`
				);
				setTemplates((prev) =>
					prev.map((t) =>
						t.id === templateId ? { ...t, is_active: !currentStatus } : t
					)
				);
			} else {
				toast.error("Failed to update template status");
			}
		} catch (error) {
			console.error("Error toggling template status:", error);
			toast.error("Failed to update template status");
		}
	};

	const getSubjectNames = (subjectIds: string[] | null) => {
		if (!subjectIds || subjectIds.length === 0) return "All Subjects";
		return subjectIds
			.map((id) => subjects.find((s) => s.id === id)?.name)
			.filter(Boolean)
			.join(", ");
	};

	const getTestTypeLabel = (type: string) => {
		switch (type) {
			case "complete":
				return "Complete Test";
			case "subject_wise":
				return "Subject-wise";
			case "micro":
				return "Micro Test";
			default:
				return type;
		}
	};

	const filteredTemplates = templates.filter(
		(template) =>
			template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
			template.description?.toLowerCase().includes(searchTerm.toLowerCase())
	);

	if (loading) {
		return (
			<MainLayout showNavbar={true}>
				<AdminLayout
					title='Manage Test Templates'
					description='View and manage test templates'
				>
					<div className='flex items-center justify-center min-h-[400px]'>
						<div className='text-slate-400'>Loading templates...</div>
					</div>
				</AdminLayout>
			</MainLayout>
		);
	}

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='Manage Test Templates'
				description='View and manage test templates'
			>
				<div className='max-w-7xl'>
					{/* Header */}
					<div className='flex items-center justify-between mb-6'>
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
						<Link href='/admin/tests/create'>
							<Button className='bg-yellow-400 text-black hover:bg-yellow-500'>
								<Plus className='w-4 h-4 mr-2' />
								Create Template
							</Button>
						</Link>
					</div>

					{/* Search and Stats */}
					<Card className='bg-slate-800/50 border-slate-700 mb-6'>
						<CardContent className='p-6'>
							<div className='flex items-center justify-between mb-4'>
								<div className='flex items-center gap-4'>
									<div className='relative'>
										<Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4' />
										<Input
											placeholder='Search templates...'
											value={searchTerm}
											onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
											className='pl-10 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400'
										/>
									</div>
								</div>
								<div className='flex items-center gap-6 text-sm text-slate-300'>
									<div className='flex items-center gap-2'>
										<BookOpen className='w-4 h-4' />
										<span>{templates.length} Templates</span>
									</div>
									<div className='flex items-center gap-2'>
										<ToggleRight className='w-4 h-4' />
										<span>
											{templates.filter((t) => t.is_active).length} Active
										</span>
									</div>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Templates Table */}
					<Card className='bg-slate-800/50 border-slate-700'>
						<CardHeader>
							<CardTitle className='text-white'>Test Templates</CardTitle>
							<CardDescription className='text-slate-400'>
								Manage your test templates and their settings
							</CardDescription>
						</CardHeader>
						<CardContent>
							{filteredTemplates.length === 0 ? (
								<div className='text-center py-8 text-slate-400'>
									{searchTerm
										? "No templates found matching your search."
										: "No test templates created yet."}
								</div>
							) : (
								<Table>
									<TableHeader>
										<TableRow className='border-slate-700'>
											<TableHead className='text-slate-300'>Name</TableHead>
											<TableHead className='text-slate-300'>Type</TableHead>
											<TableHead className='text-slate-300'>Subjects</TableHead>
											<TableHead className='text-slate-300'>
												Questions
											</TableHead>
											<TableHead className='text-slate-300'>Duration</TableHead>
											<TableHead className='text-slate-300'>Status</TableHead>
											<TableHead className='text-slate-300'>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredTemplates.map((template) => (
											<TableRow key={template.id} className='border-slate-700'>
												<TableCell className='text-white'>
													<div>
														<div className='font-medium'>{template.name}</div>
														{template.description && (
															<div className='text-sm text-slate-400 mt-1'>
																{template.description}
															</div>
														)}
													</div>
												</TableCell>
												<TableCell>
													<Badge
														variant='outline'
														className='border-slate-600 text-slate-300'
													>
														{getTestTypeLabel(template.test_type)}
													</Badge>
												</TableCell>
												<TableCell className='text-slate-300'>
													{getSubjectNames(template.subject_filters)}
												</TableCell>
												<TableCell className='text-slate-300'>
													{template.total_questions}
												</TableCell>
												<TableCell className='text-slate-300'>
													<div className='flex items-center gap-1'>
														<Clock className='w-4 h-4' />
														{template.duration_minutes}m
													</div>
												</TableCell>
												<TableCell>
													<Badge
														variant={
															template.is_active ? "default" : "secondary"
														}
														className={
															template.is_active
																? "bg-green-500/20 text-green-400 border-green-500/30"
																: "bg-slate-500/20 text-slate-400 border-slate-500/30"
														}
													>
														{template.is_active ? "Active" : "Inactive"}
													</Badge>
												</TableCell>
												<TableCell>
													<DropdownMenu>
														<DropdownMenuTrigger asChild>
															<Button variant='ghost' size='sm'>
																<MoreVertical className='w-4 h-4' />
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent className='bg-slate-700 border-slate-600'>
															<DropdownMenuItem
																onClick={() =>
																	handleToggleActive(
																		template.id,
																		template.is_active
																	)
																}
																className='text-slate-300 hover:bg-slate-600'
															>
																{template.is_active ? (
																	<>
																		<ToggleLeft className='w-4 h-4 mr-2' />
																		Deactivate
																	</>
																) : (
																	<>
																		<ToggleRight className='w-4 h-4 mr-2' />
																		Activate
																	</>
																)}
															</DropdownMenuItem>
															<DropdownMenuItem
																onClick={() => {
																	setTemplateToDelete(template.id);
																	setDeleteDialogOpen(true);
																}}
																className='text-red-400 hover:bg-red-500/20'
															>
																<Trash2 className='w-4 h-4 mr-2' />
																Delete
															</DropdownMenuItem>
														</DropdownMenuContent>
													</DropdownMenu>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							)}
						</CardContent>
					</Card>
				</div>

				{/* Delete Confirmation Dialog */}
				<Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
					<DialogContent className='bg-slate-800 border-slate-700'>
						<DialogHeader>
							<DialogTitle className='text-white'>
								Delete Test Template
							</DialogTitle>
							<DialogDescription className='text-slate-300'>
								Are you sure you want to delete this test template? This action
								cannot be undone.
							</DialogDescription>
						</DialogHeader>
						<DialogFooter>
							<Button
								variant='outline'
								onClick={() => setDeleteDialogOpen(false)}
								className='border-slate-600 text-slate-300'
							>
								Cancel
							</Button>
							<Button
								onClick={() =>
									templateToDelete && handleDeleteTemplate(templateToDelete)
								}
								className='bg-red-500 hover:bg-red-600 text-white'
							>
								Delete
							</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</AdminLayout>
		</MainLayout>
	);
}
