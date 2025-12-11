"use client";
import React, { useState, useEffect } from "react";
import { testsService } from "../../lib/tests";
import type { TestTemplate } from "../../lib/api-types";
import { useAuth } from "../../contexts/auth-context";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import {
	Plus,
	Edit,
	Trash2,
	Copy,
	Settings,
	Clock,
	Target,
	BookOpen,
	Loader2,
	AlertCircle,
} from "lucide-react";

interface TestTemplateManagerProps {
	onTemplateSelect?: (template: TestTemplate) => void;
	className?: string;
}

export function TestTemplateManager({
	onTemplateSelect,
	className = "",
}: TestTemplateManagerProps) {
	const { user } = useAuth();
	const [templates, setTemplates] = useState<TestTemplate[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (user) {
			loadTemplates();
		}
	}, [user]);

	const loadTemplates = async () => {
		try {
			setLoading(true);
			setError(null);
			const templatesData = await testsService.getTestTemplates();
			setTemplates(
				templatesData as {
					id: string;
					name: string;
					description: string;
					question_count: number;
					duration: number;
					difficulty: string;
					subjects: string[];
				}[]
			);
		} catch (err) {
			setError("Failed to load test templates");
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteTemplate = async (templateId: string) => {
		if (!user) return;

		try {
			setLoading(true);
			await testsService.deleteTestTemplate(templateId);
			setTemplates((prev) => prev.filter((t) => t._id !== templateId));
		} catch (err) {
			setError("Failed to delete template");
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	if (loading && templates.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-6'>
					<Loader2 className='h-6 w-6 animate-spin' />
					<span className='ml-2'>Loading templates...</span>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className={className}>
			{error && (
				<Alert className='mb-4'>
					<AlertCircle className='h-4 w-4' />
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			)}

			<div className='flex justify-between items-center mb-4'>
				<h2 className='text-2xl font-bold'>Test Templates</h2>
				<Button disabled={loading}>
					<Plus className='h-4 w-4 mr-2' />
					Create Template
				</Button>
			</div>

			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
				{templates.map((template) => (
					<Card
						key={template._id}
						className='hover:shadow-md transition-shadow'
					>
						<CardHeader className='pb-3'>
							<div className='flex justify-between items-start'>
								<CardTitle className='text-lg'>{template.name}</CardTitle>
								<div className='flex space-x-1'>
									<Button
										size='sm'
										variant='ghost'
										onClick={() => onTemplateSelect?.(template)}
									>
										<Copy className='h-4 w-4' />
									</Button>
									<Button
										size='sm'
										variant='ghost'
										onClick={() => handleDeleteTemplate(template._id)}
									>
										<Trash2 className='h-4 w-4' />
									</Button>
								</div>
							</div>
							{template.description && (
								<p className='text-sm text-gray-600'>{template.description}</p>
							)}
						</CardHeader>
						<CardContent className='pt-0'>
							<div className='space-y-2'>
								<div className='flex items-center text-sm'>
									<Clock className='h-4 w-4 mr-2 text-gray-500' />
									<span>{template.timeLimit} minutes</span>
								</div>
								<div className='flex items-center text-sm'>
									<Target className='h-4 w-4 mr-2 text-gray-500' />
									<span>{template.questionCount} questions</span>
								</div>
								<div className='flex items-center text-sm'>
									<BookOpen className='h-4 w-4 mr-2 text-gray-500' />
									<span>70% passing score</span>
								</div>
								<div className='flex items-center justify-between'>
									<Badge variant={template.isActive ? "default" : "secondary"}>
										{template.isActive ? "Active" : "Inactive"}
									</Badge>
									<Badge variant='outline'>
										{template.createdAt ? "Created" : "Shared"}
									</Badge>
								</div>
							</div>
						</CardContent>
					</Card>
				))}
			</div>

			{templates.length === 0 && !loading && (
				<Card>
					<CardContent className='flex flex-col items-center justify-center p-8 text-center'>
						<Settings className='h-12 w-12 text-gray-400 mb-4' />
						<h3 className='text-lg font-medium mb-2'>No templates found</h3>
						<p className='text-gray-600 mb-4'>
							Create your first test template to get started
						</p>
						<Button>
							<Plus className='h-4 w-4 mr-2' />
							Create Template
						</Button>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
