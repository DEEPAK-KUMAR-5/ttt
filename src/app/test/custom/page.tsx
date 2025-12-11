"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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
import {
	Settings,
	BookOpen,
	Clock,
	Play,
	Home,
	Zap,
	Info,
} from "lucide-react";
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

export default function CustomTestPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const [templates, setTemplates] = useState<TestTemplate[]>([]);
	const [selectedTemplate, setSelectedTemplate] = useState<string>("");
	const [loadingData, setLoadingData] = useState(true);
	const [creatingTest, setCreatingTest] = useState(false);

	const {
		createTest,
		loading: testCreationLoading,
		error: testCreationError,
	} = useTestCreation();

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

	const canStartTest = () => {
		return selectedTemplate !== "";
	};

	const startCustomTest = async () => {
		if (!canStartTest()) return;

		try {
			setCreatingTest(true);

			// Create test configuration using template-based approach
			const config = {
				templateId: selectedTemplate,
			};

			// Create test instance
			const testSession = await createTest(config);

			// Redirect to test session
			router.push(`/test/session/${testSession.test._id}`);
		} catch (error) {
			console.error("Failed to start custom test:", error);
			toast.error("Failed to start test. Please try again.");
		} finally {
			setCreatingTest(false);
		}
	};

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
				<div className='absolute inset-0 bg-gradient-to-br from-blue-400/5 via-transparent to-blue-400/5 pointer-events-none' />
				<div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1)_0%,transparent_50%)] pointer-events-none' />

				<div className='container mx-auto px-6 py-8 relative z-10'>
					{/* Header with Navigation */}
					<div className='mb-8'>
						<div className='flex items-center gap-4 mb-6'>
							<Button
								variant='outline'
								size='sm'
								onClick={() => router.push("/test")}
								className='border-blue-400/30 text-blue-400 hover:bg-blue-400/10 hover:text-blue-300'
							>
								<Home className='w-4 h-4 mr-2' />
								Back to Tests
							</Button>
						</div>
						<h1 className='text-4xl font-bold text-white mb-3 tracking-tight'>
							Custom Test Configuration
						</h1>
						<p className='text-slate-300 text-lg'>
							Choose a test template and customize your practice test
						</p>
					</div>

					{/* Test Template Selection */}
					<div className='mb-8'>
						<Card className='bg-black/60 backdrop-blur-md border-blue-400/20'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<Settings className='w-5 h-5 text-blue-400' />
									Select Test Template
								</CardTitle>
								<CardDescription className='text-slate-400'>
									Choose a test template to customize your practice test
								</CardDescription>
							</CardHeader>
							<CardContent>
								<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
									{templates.map((template) => (
										<div
											key={template._id}
											className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
												selectedTemplate === template._id
													? "border-blue-400 bg-blue-400/10"
													: "border-slate-700 hover:border-blue-400/50 bg-slate-800/50"
											}`}
											onClick={() => setSelectedTemplate(template._id)}
										>
											<div className='flex items-start justify-between mb-3'>
												<h3 className='text-white font-semibold text-lg'>
													{template.name}
												</h3>
												<Badge
													variant='secondary'
													className={`${
														template.type === "exam"
															? "bg-red-500/20 text-red-400"
															: "bg-blue-500/20 text-blue-400"
													}`}
												>
													{template.type}
												</Badge>
											</div>

											<p className='text-slate-300 text-sm mb-3'>
												{template.description}
											</p>

											<div className='space-y-2 text-sm'>
												<div className='flex justify-between'>
													<span className='text-slate-400'>Questions:</span>
													<span className='text-white'>
														{template.questionCount}
													</span>
												</div>
												<div className='flex justify-between'>
													<span className='text-slate-400'>Duration:</span>
													<span className='text-white'>
														{template.timeLimit} min
													</span>
												</div>
												<div className='flex justify-between'>
													<span className='text-slate-400'>Difficulty:</span>
													<span className='text-white capitalize'>
														{template.difficulty}
													</span>
												</div>
												<div className='flex justify-between'>
													<span className='text-slate-400'>Passing Score:</span>
													<span className='text-white'>
														{template.passingScore}%
													</span>
												</div>
											</div>

											<div className='mt-3 flex flex-wrap gap-1'>
												{template.subjects.map((subject) => (
													<Badge
														key={subject._id}
														variant='outline'
														className='text-xs border-slate-600 text-slate-300'
													>
														{subject.name}
													</Badge>
												))}
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					</div>

					{/* Selected Template Details */}
					{selectedTemplateData && (
						<div className='mb-8'>
							<Card className='bg-black/60 backdrop-blur-md border-blue-400/20'>
								<CardHeader>
									<CardTitle className='text-white flex items-center gap-2'>
										<BookOpen className='w-5 h-5 text-blue-400' />
										Template Configuration
									</CardTitle>
									<CardDescription className='text-slate-400'>
										This template will be used to create your custom test
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
										<div className='text-center'>
											<div className='text-3xl font-bold text-blue-400 mb-1'>
												{selectedTemplateData.questionCount}
											</div>
											<div className='text-slate-400 text-sm'>Questions</div>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-blue-400 mb-1'>
												{selectedTemplateData.timeLimit}
											</div>
											<div className='text-slate-400 text-sm'>Minutes</div>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-blue-400 mb-1'>
												{selectedTemplateData.passingScore}%
											</div>
											<div className='text-slate-400 text-sm'>
												Passing Score
											</div>
										</div>
										<div className='text-center'>
											<div className='text-3xl font-bold text-blue-400 mb-1'>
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
												<Zap className='w-4 h-4 text-blue-400' />
												<span className='text-slate-300'>
													{selectedTemplateData.settings.randomizeQuestions
														? "Randomized"
														: "Sequential"}
												</span>
											</div>
											<div className='flex items-center gap-2'>
												<BookOpen className='w-4 h-4 text-blue-400' />
												<span className='text-slate-300'>
													{selectedTemplateData.settings.allowReview
														? "Review Allowed"
														: "No Review"}
												</span>
											</div>
											<div className='flex items-center gap-2'>
												<Clock className='w-4 h-4 text-blue-400' />
												<span className='text-slate-300'>
													{selectedTemplateData.settings.questionTimer.enabled
														? "Timer On"
														: "Timer Off"}
												</span>
											</div>
											<div className='flex items-center gap-2'>
												<Info className='w-4 h-4 text-blue-400' />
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
													className='border-blue-400/30 text-blue-400'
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

					{/* Start Test Button */}
					<div className='flex justify-center'>
						<Button
							onClick={startCustomTest}
							disabled={!canStartTest() || creatingTest || testCreationLoading}
							className='bg-blue-400 hover:bg-blue-500 text-black font-semibold px-8 py-3 text-lg rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none'
						>
							{creatingTest || testCreationLoading ? (
								<>
									<AviationLoading />
									<span className='ml-2'>Creating Test...</span>
								</>
							) : (
								<>
									<Play className='w-5 h-5 mr-2' />
									Start Custom Test
								</>
							)}
						</Button>
					</div>

					{/* Error Display */}
					{testCreationError && (
						<div className='mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg'>
							<p className='text-red-400 text-center'>{testCreationError}</p>
						</div>
					)}
				</div>
			</div>
		</MainLayout>
	);
}
