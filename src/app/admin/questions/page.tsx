"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { questionService } from "@/lib/questions";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";

interface Question {
	id: string;
	question: string;
	subject: string;
	topic: string;
	difficulty: "easy" | "medium" | "hard";
	questionType: "multiple_choice" | "true_false" | "fill_blank";
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
	createdBy: string;
}

export default function QuestionsPage() {
	const router = useRouter();
	const [questions, setQuestions] = useState<Question[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [subjectFilter, setSubjectFilter] = useState("");
	const [difficultyFilter, setDifficultyFilter] = useState("");
	const [statusFilter, setStatusFilter] = useState("");

	useEffect(() => {
		loadQuestions();
	}, []);

	const loadQuestions = async () => {
		try {
			setLoading(true);

			const result = await questionService.getQuestions({}, 1, 100);
			setQuestions(result.questions);
		} catch (error) {
			console.error("Error loading questions:", error);
			toast.error("Failed to load questions");
		} finally {
			setLoading(false);
		}
	};

	const handleDeleteQuestion = async (questionId: string) => {
		if (!confirm("Are you sure you want to delete this question?")) {
			return;
		}

		try {
			await questionService.deleteQuestion(questionId);
			toast.success("Question deleted successfully");
			loadQuestions();
		} catch (error) {
			console.error("Error deleting question:", error);
			toast.error("Failed to delete question");
		}
	};

	const filteredQuestions = questions.filter((question) => {
		const matchesSearch = question.question
			.toLowerCase()
			.includes(searchTerm.toLowerCase());
		const matchesSubject = !subjectFilter || question.subject === subjectFilter;
		const matchesDifficulty = !difficultyFilter || question.difficulty === difficultyFilter;
		const matchesStatus = !statusFilter || 
			(statusFilter === "active" && question.isActive) ||
			(statusFilter === "inactive" && !question.isActive);

		return matchesSearch && matchesSubject && matchesDifficulty && matchesStatus;
	});

	const getDifficultyColor = (difficulty: string) => {
		switch (difficulty) {
			case "easy":
				return "bg-green-100 text-green-800";
			case "medium":
				return "bg-yellow-100 text-yellow-800";
			case "hard":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getTypeColor = (type: string) => {
		switch (type) {
			case "multiple_choice":
				return "bg-blue-100 text-blue-800";
			case "true_false":
				return "bg-purple-100 text-purple-800";
			case "fill_blank":
				return "bg-orange-100 text-orange-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center">
					<div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
					<p className="mt-4 text-lg text-gray-600">Loading questions...</p>
				</div>
			</div>
		);
	}

	return (
		<div className="container mx-auto p-6 space-y-6">
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-3xl font-bold">Questions Management</h1>
					<p className="text-gray-600">Manage practice test questions</p>
				</div>
				<div className="flex gap-2">
					<Button asChild>
						<Link href="/admin/questions/import">
							<Plus className="h-4 w-4 mr-2" />
							Import Questions
						</Link>
					</Button>
					<Button asChild>
						<Link href="/admin/questions/create">
							<Plus className="h-4 w-4 mr-2" />
							Add Question
						</Link>
					</Button>
				</div>
			</div>

			{/* Filters */}
			<Card>
				<CardHeader>
					<CardTitle>Filters</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
						<div>
							<Label htmlFor="search">Search</Label>
							<div className="relative">
								<Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
								<Input
									id="search"
									placeholder="Search questions..."
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="pl-10"
								/>
							</div>
						</div>
						<div>
							<Label htmlFor="subject">Subject</Label>
							<Select value={subjectFilter} onValueChange={setSubjectFilter}>
								<SelectTrigger>
									<SelectValue placeholder="All subjects" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="">All subjects</SelectItem>
									<SelectItem value="Private Pilot">Private Pilot</SelectItem>
									<SelectItem value="Commercial Pilot">Commercial Pilot</SelectItem>
									<SelectItem value="Instrument Rating">Instrument Rating</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="difficulty">Difficulty</Label>
							<Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
								<SelectTrigger>
									<SelectValue placeholder="All difficulties" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="">All difficulties</SelectItem>
									<SelectItem value="easy">Easy</SelectItem>
									<SelectItem value="medium">Medium</SelectItem>
									<SelectItem value="hard">Hard</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label htmlFor="status">Status</Label>
							<Select value={statusFilter} onValueChange={setStatusFilter}>
								<SelectTrigger>
									<SelectValue placeholder="All statuses" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="">All statuses</SelectItem>
									<SelectItem value="active">Active</SelectItem>
									<SelectItem value="inactive">Inactive</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Questions Table */}
			<Card>
				<CardHeader>
					<CardTitle>
						Questions ({filteredQuestions.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="overflow-x-auto">
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Question</TableHead>
									<TableHead>Subject</TableHead>
									<TableHead>Topic</TableHead>
									<TableHead>Difficulty</TableHead>
									<TableHead>Type</TableHead>
									<TableHead>Status</TableHead>
									<TableHead>Created</TableHead>
									<TableHead>Actions</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{filteredQuestions.map((question) => (
									<TableRow key={question.id}>
										<TableCell className="max-w-md">
											<div className="truncate" title={question.question}>
												{question.question}
											</div>
										</TableCell>
										<TableCell>{question.subject}</TableCell>
										<TableCell>{question.topic}</TableCell>
										<TableCell>
											<Badge className={getDifficultyColor(question.difficulty)}>
												{question.difficulty}
											</Badge>
										</TableCell>
										<TableCell>
											<Badge className={getTypeColor(question.questionType)}>
												{question.questionType.replace("_", " ")}
											</Badge>
										</TableCell>
										<TableCell>
											<Badge variant={question.isActive ? "default" : "secondary"}>
												{question.isActive ? "Active" : "Inactive"}
											</Badge>
										</TableCell>
										<TableCell>
											{new Date(question.createdAt).toLocaleDateString()}
										</TableCell>
										<TableCell>
											<div className="flex gap-2">
												<Button
													variant="ghost"
													size="sm"
													onClick={() => router.push(`/admin/questions/${question.id}`)}
												>
													<Eye className="h-4 w-4" />
												</Button>
												<Button
													variant="ghost"
													size="sm"
													onClick={() => router.push(`/admin/questions/${question.id}/edit`)}
												>
													<Edit className="h-4 w-4" />
												</Button>
												<Button
													variant="ghost"
													size="sm"
													onClick={() => handleDeleteQuestion(question.id)}
													className="text-red-600 hover:text-red-700"
												>
													<Trash2 className="h-4 w-4" />
												</Button>
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
					{filteredQuestions.length === 0 && (
						<div className="text-center py-8">
							<p className="text-gray-500">No questions found</p>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}