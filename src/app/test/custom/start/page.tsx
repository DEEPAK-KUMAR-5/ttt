"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { MainLayout } from "@/components/layout/main-layout";
import { AviationLoading } from "@/components/ui/aviation-loading";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Home, Clock, BookOpen, Target, Zap, Info } from "lucide-react";
import { useTestCreation } from "@/hooks/use-tests";
import { TestTemplateService } from "@/lib/api-service";

interface TestTemplate {
	_id: string;
	name: string;
	description: string;
	type: string;
	subjects: Array<{
		_id: string;
		name: string;
		color: string;
	}>;
	topics: Array<{
		_id: string;
		name: string;
	}>;
	difficulty: string;
	questionCount: number;
	timeLimit: number;
	passingScore: number;
	tags: string[];
	isActive: boolean;
	isPublic: boolean;
	settings: {
		questionTimer: {
			enabled: boolean;
			duration: number;
		};
		randomizeQuestions: boolean;
		randomizeOptions: boolean;
		allowReview: boolean;
		showCorrectAnswers: boolean;
		showExplanations: boolean;
		allowSkip: boolean;
		autoSubmit: boolean;
	};
	stats: {
		totalAttempts: number;
		averageScore: number;
		averageTime: number;
		passRate: number;
		lastUsed: string | null;
	};
	createdBy: {
		_id: string;
		email: string;
		fullName: string;
	};
	createdAt: string;
	updatedAt: string;
}

export default function CustomTestStartPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const [templates, setTemplates] = useState<TestTemplate[]>([]);
	const [selectedTemplate, setSelectedTemplate] = useState<string>("");
	const [loadingData, setLoadingData] = useState(true);
	const [creatingTest, setCreatingTest] = useState(false);
	const [testCreated, setTestCreated] = useState(false);

	const { createTest, error: testCreationError } = useTestCreation();

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	useEffect(() => {
		if (user) {
			loadTemplates();
		}
	}, [user]);

	const startTest = useCallback(async () => {
		if (!selectedTemplate) return;

		try {
			setCreatingTest(true);

			const config = {
				templateId: selectedTemplate,
			};

			const testSession = await createTest(config);
			setTestCreated(true);

			// Navigate to the test interface
			router.push(`/test/session/${testSession.test._id}`);
		} catch (error) {
			console.error("Failed to start test:", error);
			toast.error("Failed to start test. Please try again.");
		} finally {
			setCreatingTest(false);
		}
	}, [selectedTemplate, createTest, router]);

	const loadTemplates = async () => {
		try {
			const response = await TestTemplateService.getTemplates();
			if (response.success) {
				const data = response.data as { templates: TestTemplate[] };
				setTemplates(data.templates);
				// Auto-select the first template
				if (data.templates.length > 0) {
					setSelectedTemplate(data.templates[0]._id);
				}
			}
		} catch (error) {
			console.error("Error loading templates:", error);
			toast.error("Failed to load test templates");
		} finally {
			setLoadingData(false);
		}
	};

	useEffect(() => {
		if (selectedTemplate && !testCreated) {
			startTest();
		}
	}, [selectedTemplate, testCreated, startTest]);

	if (loading || loadingData) {
		return (
			<MainLayout showNavbar={true}>
				<div className='min-h-screen bg-black pt-20 flex items-center justify-center'>
					<AviationLoading />
				</div>
			</MainLayout>
		);
	}

	if (!user) {
		return null;
	}

	const selectedTemplateData = templates.find(
		(t) => t._id === selectedTemplate
	);

	return (
		<MainLayout showNavbar={true}>
			<div className='min-h-screen bg-black pt-20'>
				{/* Background Effects */}
				<div className='absolute inset-0 bg-gradient-to-br from-green-400/5 via-transparent to-green-400/5 pointer-events-none' />
				<div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,197,94,0.1)_0%,transparent_50%)] pointer-events-none' />

				<div className='container mx-auto px-6 py-8 relative z-10'>
					{/* Header */}
					<div className='mb-8 text-center'>
						<h1 className='text-4xl font-bold text-white mb-3 tracking-tight'>
							Starting Your Test
						</h1>
						<p className='text-slate-300 text-lg'>
							Preparing your custom test session
						</p>
					</div>

					{/* Test Template Info */}
					{selectedTemplateData && (
						<div className='mb-8 max-w-4xl mx-auto'>
							<Card className='bg-black/60 backdrop-blur-md border-green-400/20'>
								<CardHeader>
									<CardTitle className='text-white flex items-center gap-2'>
										<Target className='w-5 h-5 text-green-400' />
										{selectedTemplateData.name}
									</CardTitle>
									<CardDescription className='text-slate-400'>
										{selectedTemplateData.description}
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
										<div className='text-center'>
											<div className='text-3xl font-bold text-green-400 mb-1'>
												{selectedTemplateData.questionCount}
											</div>
											<div className='text-slate-400 text-sm'>Questions</div>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-green-400 mb-1'>
												{selectedTemplateData.timeLimit}
											</div>
											<div className='text-slate-400 text-sm'>Minutes</div>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-green-400 mb-1'>
												{selectedTemplateData.passingScore}%
											</div>
											<div className='text-slate-400 text-sm'>
												Passing Score
											</div>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-green-400 mb-1'>
												{selectedTemplateData.stats.totalAttempts}
											</div>
											<div className='text-slate-400 text-sm'>
												Total Attempts
											</div>
										</div>
									</div>

									<div className='mt-6'>
										<h4 className='text-white font-semibold mb-3'>
											Test Settings
										</h4>
										<div className='grid grid-cols-2 md:grid-cols-4 gap-4 text-sm'>
											<div className='flex items-center gap-2'>
												<Zap className='w-4 h-4 text-green-400' />
												<span className='text-slate-300'>
													{selectedTemplateData.settings.randomizeQuestions
														? "Randomized"
														: "Sequential"}
												</span>
											</div>
											<div className='flex items-center gap-2'>
												<BookOpen className='w-4 h-4 text-green-400' />
												<span className='text-slate-300'>
													{selectedTemplateData.settings.allowReview
														? "Review Allowed"
														: "No Review"}
												</span>
											</div>
											<div className='flex items-center gap-2'>
												<Clock className='w-4 h-4 text-green-400' />
												<span className='text-slate-300'>
													{selectedTemplateData.settings.questionTimer.enabled
														? "Timer On"
														: "Timer Off"}
												</span>
											</div>
											<div className='flex items-center gap-2'>
												<Info className='w-4 h-4 text-green-400' />
												<span className='text-slate-300'>
													{selectedTemplateData.settings.showExplanations
														? "Explanations"
														: "No Explanations"}
												</span>
											</div>
										</div>
									</div>

									<div className='mt-6'>
										<h4 className='text-white font-semibold mb-3'>
											Subjects Covered
										</h4>
										<div className='flex flex-wrap gap-2'>
											{selectedTemplateData.subjects.map((subject) => (
												<Badge
													key={subject._id}
													variant='outline'
													className='border-green-400/30 text-green-400'
												>
													{subject.name}
												</Badge>
											))}
										</div>
									</div>
								</CardContent>
							</Card>
						</div>
					)}

					{/* Loading State */}
					{creatingTest && (
						<div className='text-center'>
							<Card className='bg-black/60 backdrop-blur-md border-green-400/20 max-w-md mx-auto'>
								<CardContent className='pt-6'>
									<AviationLoading />
									<p className='text-white mt-4'>
										Creating your test session...
									</p>
									<p className='text-slate-400 text-sm mt-2'>
										This may take a few moments
									</p>
								</CardContent>
							</Card>
						</div>
					)}

					{/* Error State */}
					{testCreationError && (
						<div className='text-center max-w-md mx-auto'>
							<Card className='bg-red-500/10 border-red-500/20'>
								<CardContent className='pt-6'>
									<p className='text-red-400 mb-4'>
										Failed to create test session
									</p>
									<p className='text-slate-400 text-sm mb-4'>
										{testCreationError}
									</p>
									<Button
										onClick={() => router.push("/test")}
										variant='outline'
										className='border-red-400/30 text-red-400 hover:bg-red-400/10'
									>
										<Home className='w-4 h-4 mr-2' />
										Back to Tests
									</Button>
								</CardContent>
							</Card>
						</div>
					)}
				</div>
			</div>
		</MainLayout>
	);
}
