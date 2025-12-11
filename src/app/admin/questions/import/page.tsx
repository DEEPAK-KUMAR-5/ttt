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
import { Badge } from "@/components/ui/badge";
import {
	Upload,
	Download,
	FileText,
	CheckCircle,
	XCircle,
	AlertTriangle,
	Home,
	ArrowLeft,
	Trash2,
	Eye,
	Save,
} from "lucide-react";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useEffect, useState } from "react";
import { AdminService, QuestionService } from "@/lib/api-service";
import { questionService } from "@/lib/questions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface QuestionData {
	id?: string;
	prompt: string;
	subject: string;
	topic: string;
	difficulty: "easy" | "medium" | "hard";
	option_a: string;
	option_b: string;
	option_c: string;
	option_d: string;
	correct_answer: "A" | "B" | "C" | "D";
	explanation?: string;
	status: "valid" | "invalid" | "duplicate";
	errors?: string[];
}

interface ImportStats {
	total: number;
	valid: number;
	invalid: number;
	duplicates: number;
	imported: number;
}

export default function ImportQuestionsPage() {
	const router = useRouter();
	const [questions, setQuestions] = useState<QuestionData[]>([]);
	const [subjects, setSubjects] = useState<{ id: string; name: string }[]>([]);
	const [topics, setTopics] = useState<
		{ id: string; name: string; subject_id: string }[]
	>([]);
	const [loading, setLoading] = useState(false);
	const [importing, setImporting] = useState(false);
	const [stats, setStats] = useState<ImportStats>({
		total: 0,
		valid: 0,
		invalid: 0,
		duplicates: 0,
		imported: 0,
	});

	useEffect(() => {
		loadSubjectsAndTopics();
	}, []);

	const loadSubjectsAndTopics = async () => {
		try {
			// Load subjects
			const subjectsResponse = await QuestionService.getSubjects();
			if (subjectsResponse.success && subjectsResponse.data) {
				setSubjects((subjectsResponse.data as { subjects?: { id: string; name: string }[] }).subjects || []);
			}

			// Load topics
			const topicsResponse = await questionService.getTopics();
			if (topicsResponse) {
				setTopics(topicsResponse as { id: string; name: string; subject_id: string; }[]);
			}
		} catch (error) {
			console.error("Error loading subjects and topics:", error);
			toast.error("Failed to load subjects and topics");
		}
	};

	const handleFileUpload = async (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0];
		if (!file) return;

		if (!file.name.endsWith(".csv")) {
			toast.error("Please upload a CSV file");
			return;
		}

		setLoading(true);
		try {
		const text = await file.text();
		const lines = text.split("\n");
		const headers = lines[0].split(",").map((h: string) => h.trim().toLowerCase());

			// Expected headers
			const expectedHeaders = [
				"prompt",
				"subject",
				"topic",
				"difficulty",
				"option_a",
				"option_b",
				"option_c",
				"option_d",
				"correct_answer",
				"explanation",
			];

			// Validate headers
			const missingHeaders = expectedHeaders.filter(
				(h) => !headers.includes(h)
			);
			if (missingHeaders.length > 0) {
				toast.error(`Missing required columns: ${missingHeaders.join(", ")}`);
				setLoading(false);
				return;
			}

			const parsedQuestions: QuestionData[] = [];

			for (let i = 1; i < lines.length; i++) {
				const line = lines[i].trim();
				if (!line) continue;

				const values = parseCSVLine(line);
				if (values.length < expectedHeaders.length) continue;

				const question: QuestionData = {
					prompt: values[headers.indexOf("prompt")]?.trim() || "",
					subject: values[headers.indexOf("subject")]?.trim() || "",
					topic: values[headers.indexOf("topic")]?.trim() || "",
					difficulty:
						(values[headers.indexOf("difficulty")]?.trim().toLowerCase() as
							| "easy"
							| "medium"
							| "hard") || "medium",
					option_a: values[headers.indexOf("option_a")]?.trim() || "",
					option_b: values[headers.indexOf("option_b")]?.trim() || "",
					option_c: values[headers.indexOf("option_c")]?.trim() || "",
					option_d: values[headers.indexOf("option_d")]?.trim() || "",
					correct_answer:
						(values[headers.indexOf("correct_answer")]?.trim().toUpperCase() as
							| "A"
							| "B"
							| "C"
							| "D") || "A",
					explanation: values[headers.indexOf("explanation")]?.trim() || "",
					status: "valid",
					errors: [],
				};

				// Validate question
				const validation = validateQuestion(question);
				if (!validation.isValid) {
					question.status = "invalid";
					question.errors = validation.errors;
				}

				parsedQuestions.push(question);
			}

			setQuestions(parsedQuestions);
			updateStats(parsedQuestions);
			toast.success(`Parsed ${parsedQuestions.length} questions from CSV`);
		} catch (error) {
			console.error("Error parsing CSV:", error);
			toast.error("Failed to parse CSV file");
		} finally {
			setLoading(false);
		}
	};

	const parseCSVLine = (line: string): string[] => {
		const result: string[] = [];
		let current = "";
		let inQuotes = false;

		for (let i = 0; i < line.length; i++) {
			const char = line[i];

			if (char === '"') {
				inQuotes = !inQuotes;
			} else if (char === "," && !inQuotes) {
				result.push(current);
				current = "";
			} else {
				current += char;
			}
		}

		result.push(current);
		return result.map((s) => s.replace(/^"|"$/g, "").trim());
	};

	const validateQuestion = (question: QuestionData) => {
		const errors: string[] = [];

		if (!question.prompt || question.prompt.length < 10) {
			errors.push("Question prompt must be at least 10 characters");
		}

		if (!question.subject) {
			errors.push("Subject is required");
		}

		if (!question.topic) {
			errors.push("Topic is required");
		}

		if (!["easy", "medium", "hard"].includes(question.difficulty)) {
			errors.push("Difficulty must be easy, medium, or hard");
		}

		if (
			!question.option_a ||
			!question.option_b ||
			!question.option_c ||
			!question.option_d
		) {
			errors.push("All four options are required");
		}

		if (!["A", "B", "C", "D"].includes(question.correct_answer)) {
			errors.push("Correct answer must be A, B, C, or D");
		}

		// Check if subject exists
		const subjectExists = subjects.some(
			(s) => s.name.toLowerCase() === question.subject.toLowerCase()
		);
		if (!subjectExists) {
			errors.push(`Subject "${question.subject}" not found in database`);
		}

		// Check if topic exists for the subject
		if (subjectExists) {
			const subject = subjects.find(
				(s) => s.name.toLowerCase() === question.subject.toLowerCase()
			);
			const topicExists = topics.some(
				(t) =>
					t.subject_id === subject?.id &&
					t.name.toLowerCase() === question.topic.toLowerCase()
			);
			if (!topicExists) {
				errors.push(
					`Topic "${question.topic}" not found for subject "${question.subject}"`
				);
			}
		}

		return {
			isValid: errors.length === 0,
			errors,
		};
	};

	const updateStats = (questions: QuestionData[]) => {
		const stats: ImportStats = {
			total: questions.length,
			valid: questions.filter((q) => q.status === "valid").length,
			invalid: questions.filter((q) => q.status === "invalid").length,
			duplicates: questions.filter((q) => q.status === "duplicate").length,
			imported: 0,
		};
		setStats(stats);
	};

	const downloadTemplate = () => {
		const headers = [
			"prompt",
			"subject",
			"topic",
			"difficulty",
			"option_a",
			"option_b",
			"option_c",
			"option_d",
			"correct_answer",
			"explanation",
		];

		const sampleData = [
			"What is the primary function of an aircraft's elevator?",
			"Aircraft Systems",
			"Flight Controls",
			"medium",
			"Controls pitch",
			"Controls roll",
			"Controls yaw",
			"Controls speed",
			"A",
			"The elevator controls the pitch of the aircraft by moving the nose up or down.",
		];

		const csvContent = [headers.join(","), sampleData.join(",")].join("\n");

		const blob = new Blob([csvContent], { type: "text/csv" });
		const url = URL.createObjectURL(blob);
		const a = document.createElement("a");
		a.href = url;
		a.download = "questions-template.csv";
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	};

	const importQuestions = async () => {
		const validQuestions = questions.filter((q) => q.status === "valid");
		if (validQuestions.length === 0) {
			toast.error("No valid questions to import");
			return;
		}

		setImporting(true);

		try {
			let importedCount = 0;
			const errors: string[] = [];

			for (const question of validQuestions) {
				try {
					// Find subject and topic IDs
					const subject = subjects.find(
						(s) => s.name.toLowerCase() === question.subject.toLowerCase()
					);
					const topic = topics.find(
						(t) =>
							t.subject_id === subject?.id &&
							t.name.toLowerCase() === question.topic.toLowerCase()
					);

					if (!subject || !topic) {
						errors.push(
							`Subject or topic not found for question: ${question.prompt.substring(
								0,
								50
							)}...`
						);
						continue;
					}

					// Create question using API service
					const questionData = {
						prompt: question.prompt,
						subject: subject.id,
						topic: topic.id,
						difficulty: question.difficulty,
						correctAnswer: question.correct_answer,
						explanation: question.explanation || "",
						options: [
							{
								text: question.option_a,
								isCorrect: question.correct_answer === "A",
							},
							{
								text: question.option_b,
								isCorrect: question.correct_answer === "B",
							},
							{
								text: question.option_c,
								isCorrect: question.correct_answer === "C",
							},
							{
								text: question.option_d,
								isCorrect: question.correct_answer === "D",
							},
						],
					};

					const response = await AdminService.createQuestion(questionData);

					if (response.success) {
						importedCount++;
					} else {
						errors.push(
							`Failed to create question: ${question.prompt.substring(
								0,
								50
							)}...`
						);
					}
				} catch {
					errors.push(
						`Error processing question: ${question.prompt.substring(0, 50)}...`
					);
				}
			}

			setStats((prev) => ({ ...prev, imported: importedCount }));

			if (importedCount > 0) {
				toast.success(`Successfully imported ${importedCount} questions`);
			}

			if (errors.length > 0) {
				console.error("Import errors:", errors);
				toast.error(
					`${errors.length} questions failed to import. Check console for details.`
				);
			}

			// Clear the questions list after successful import
			if (importedCount > 0) {
				setQuestions([]);
				setStats({
					total: 0,
					valid: 0,
					invalid: 0,
					duplicates: 0,
					imported: 0,
				});
			}
		} catch (error) {
			console.error("Error importing questions:", error);
			toast.error("Failed to import questions");
		} finally {
			setImporting(false);
		}
	};

	const removeQuestion = (index: number) => {
		setQuestions((prev) => {
			const newQuestions = prev.filter((_, i) => i !== index);
			updateStats(newQuestions);
			return newQuestions;
		});
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "valid":
				return "bg-green-500/20 text-green-400 border-green-500/30";
			case "invalid":
				return "bg-red-500/20 text-red-400 border-red-500/30";
			case "duplicate":
				return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
			default:
				return "bg-slate-500/20 text-slate-400 border-slate-500/30";
		}
	};

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='Import Questions'
				description='Bulk import questions from CSV file'
			>
				{/* Navigation */}
				<div className='flex items-center gap-4 mb-6'>
					<Button
						variant='outline'
						size='sm'
						onClick={() => router.push("/admin/questions")}
						className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
					>
						<ArrowLeft className='w-4 h-4 mr-2' />
						Back to Questions
					</Button>
					<Button
						variant='outline'
						size='sm'
						onClick={() => router.push("/")}
						className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
					>
						<Home className='w-4 h-4 mr-2' />
						Home
					</Button>
				</div>

				{/* Import Statistics */}
				{stats.total > 0 && (
					<div className='grid grid-cols-1 md:grid-cols-5 gap-4 mb-6'>
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardContent className='p-4'>
								<div className='text-center'>
									<p className='text-2xl font-bold text-yellow-400'>
										{stats.total}
									</p>
									<p className='text-sm text-slate-300'>Total</p>
								</div>
							</CardContent>
						</Card>
						<Card className='bg-black/60 backdrop-blur-md border-green-400/20'>
							<CardContent className='p-4'>
								<div className='text-center'>
									<p className='text-2xl font-bold text-green-400'>
										{stats.valid}
									</p>
									<p className='text-sm text-slate-300'>Valid</p>
								</div>
							</CardContent>
						</Card>
						<Card className='bg-black/60 backdrop-blur-md border-red-400/20'>
							<CardContent className='p-4'>
								<div className='text-center'>
									<p className='text-2xl font-bold text-red-400'>
										{stats.invalid}
									</p>
									<p className='text-sm text-slate-300'>Invalid</p>
								</div>
							</CardContent>
						</Card>
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
							<CardContent className='p-4'>
								<div className='text-center'>
									<p className='text-2xl font-bold text-yellow-400'>
										{stats.duplicates}
									</p>
									<p className='text-sm text-slate-300'>Duplicates</p>
								</div>
							</CardContent>
						</Card>
						<Card className='bg-black/60 backdrop-blur-md border-blue-400/20'>
							<CardContent className='p-4'>
								<div className='text-center'>
									<p className='text-2xl font-bold text-blue-400'>
										{stats.imported}
									</p>
									<p className='text-sm text-slate-300'>Imported</p>
								</div>
							</CardContent>
						</Card>
					</div>
				)}

				<div className='grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8'>
					{/* Upload Section */}
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<Upload className='w-5 h-5 text-yellow-400' />
								Upload CSV File
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Upload a CSV file with questions to import
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							<div className='border-2 border-dashed border-yellow-400/30 rounded-lg p-6 text-center'>
								<FileText className='w-12 h-12 text-yellow-400 mx-auto mb-4' />
								<p className='text-white mb-2'>
									Drop your CSV file here or click to browse
								</p>
								<p className='text-slate-400 text-sm mb-4'>
									File should contain: prompt, subject, topic, difficulty,
									options, correct_answer, explanation
								</p>
								<input
									type='file'
									accept='.csv'
									onChange={handleFileUpload}
									className='hidden'
									id='csv-upload'
								/>
								<label htmlFor='csv-upload'>
									<Button
										variant='outline'
										className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 cursor-pointer'
										disabled={loading}
									>
										{loading ? (
											<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-400 mr-2'></div>
										) : (
											<Upload className='w-4 h-4 mr-2' />
										)}
										{loading ? "Processing..." : "Choose File"}
									</Button>
								</label>
							</div>

							<div className='flex gap-2'>
								<Button
									onClick={downloadTemplate}
									variant='outline'
									className='flex-1 border-blue-400/30 text-blue-400 hover:bg-blue-400/10'
								>
									<Download className='w-4 h-4 mr-2' />
									Download Template
								</Button>
								<Button
									onClick={() => router.push("/admin/questions")}
									variant='outline'
									className='flex-1 border-slate-600 text-slate-400'
								>
									<ArrowLeft className='w-4 h-4 mr-2' />
									Back to Questions
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Import Actions */}
					<Card className='bg-black/60 backdrop-blur-md border-green-400/20'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<Save className='w-5 h-5 text-green-400' />
								Import Actions
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Review and import your questions
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							{stats.valid > 0 ? (
								<>
									<div className='bg-green-500/10 border border-green-500/20 rounded-lg p-4'>
										<div className='flex items-center gap-2 mb-2'>
											<CheckCircle className='w-5 h-5 text-green-400' />
											<span className='text-green-400 font-medium'>
												{stats.valid} questions ready to import
											</span>
										</div>
										<p className='text-slate-300 text-sm'>
											All valid questions will be imported with
											&quot;approved&quot; status.
										</p>
									</div>

									<Button
										onClick={importQuestions}
										disabled={importing || stats.valid === 0}
										className='w-full bg-green-500 text-white hover:bg-green-600'
									>
										{importing ? (
											<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></div>
										) : (
											<Save className='w-4 h-4 mr-2' />
										)}
										{importing
											? "Importing..."
											: `Import ${stats.valid} Questions`}
									</Button>
								</>
							) : (
								<div className='bg-slate-500/10 border border-slate-500/20 rounded-lg p-4 text-center'>
									<AlertTriangle className='w-8 h-8 text-slate-400 mx-auto mb-2' />
									<p className='text-slate-300'>
										No valid questions to import. Please upload a CSV file
										first.
									</p>
								</div>
							)}

							{stats.invalid > 0 && (
								<div className='bg-red-500/10 border border-red-500/20 rounded-lg p-4'>
									<div className='flex items-center gap-2 mb-2'>
										<XCircle className='w-5 h-5 text-red-400' />
										<span className='text-red-400 font-medium'>
											{stats.invalid} questions have errors
										</span>
									</div>
									<p className='text-slate-300 text-sm'>
										Please fix the errors before importing.
									</p>
								</div>
							)}
						</CardContent>
					</Card>
				</div>

				{/* Questions Preview */}
				{questions.length > 0 && (
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<Eye className='w-5 h-5 text-yellow-400' />
								Questions Preview ({questions.length})
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Review your questions before importing
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='overflow-x-auto'>
								<Table>
									<TableHeader>
										<TableRow className='border-slate-700'>
											<TableHead className='text-slate-300'>Status</TableHead>
											<TableHead className='text-slate-300'>Question</TableHead>
											<TableHead className='text-slate-300'>Subject</TableHead>
											<TableHead className='text-slate-300'>Topic</TableHead>
											<TableHead className='text-slate-300'>
												Difficulty
											</TableHead>
											<TableHead className='text-slate-300'>Answer</TableHead>
											<TableHead className='text-slate-300'>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{questions.map((question, index) => (
											<TableRow
												key={index}
												className='border-slate-700 hover:bg-slate-700/20'
											>
												<TableCell>
													<Badge
														variant='outline'
														className={getStatusColor(question.status)}
													>
														{question.status === "valid" && (
															<CheckCircle className='w-3 h-3 mr-1' />
														)}
														{question.status === "invalid" && (
															<XCircle className='w-3 h-3 mr-1' />
														)}
														{question.status === "duplicate" && (
															<AlertTriangle className='w-3 h-3 mr-1' />
														)}
														{question.status}
													</Badge>
												</TableCell>
												<TableCell className='max-w-md'>
													<p className='text-white text-sm truncate'>
														{question.prompt}
													</p>
													{question.errors && question.errors.length > 0 && (
														<div className='mt-1'>
															{question.errors.map((error, i) => (
																<p key={i} className='text-red-400 text-xs'>
																	• {error}
																</p>
															))}
														</div>
													)}
												</TableCell>
												<TableCell className='text-slate-300'>
													{question.subject}
												</TableCell>
												<TableCell className='text-slate-300'>
													{question.topic}
												</TableCell>
												<TableCell>
													<Badge
														variant='outline'
														className={
															question.difficulty === "easy"
																? "border-green-400/30 text-green-400"
																: question.difficulty === "medium"
																? "border-yellow-400/30 text-yellow-400"
																: "border-red-400/30 text-red-400"
														}
													>
														{question.difficulty}
													</Badge>
												</TableCell>
												<TableCell>
													<Badge
														variant='outline'
														className='border-green-400/30 text-green-400'
													>
														{question.correct_answer}
													</Badge>
												</TableCell>
												<TableCell>
													<Button
														variant='ghost'
														size='sm'
														onClick={() => removeQuestion(index)}
														className='text-red-400 hover:text-red-300 hover:bg-red-500/10'
													>
														<Trash2 className='w-4 h-4' />
													</Button>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
						</CardContent>
					</Card>
				)}
			</AdminLayout>
		</MainLayout>
	);
}
