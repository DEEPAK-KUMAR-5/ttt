"use client";

import React, { useState, useCallback } from "react";
import {
	useContentManagement,
	useContentList,
	useContentCategories,
} from "@/hooks/use-content";
import { ContentItem, ContentCategory } from "@/lib/content";
import type { ContentAttachment } from "@/lib/api-types";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
	Plus,
	Edit,
	Trash2,
	Upload,
	Search,
	Filter,
	Eye,
	Calendar,
	User,
	Tag,
} from "lucide-react";
import { toast } from "sonner";

interface ContentManagerProps {
	className?: string;
}

type FormData = {
	title: string;
	content: string;
	content_type: ContentItem["content_type"];
	category: string;
	tags: string[];
	status: ContentItem["status"];
	visibility: ContentItem["visibility"];
	meta_description: string;
	seo_keywords: string[];
	priority: number;
	file: File | null;
};

export function ContentManager({ className }: ContentManagerProps) {
	const { user } = useAuth();
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [editingContent, setEditingContent] = useState<ContentItem | null>(
		null
	);
	const [filters, setFilters] = useState({
		content_type: [] as string[],
		category: [] as string[],
		status: [] as string[],
		search: "",
	});
	const [page, setPage] = useState(1);

	const {
		createContent,
		updateContent,
		deleteContent,
		uploadFile,
		loading: managementLoading,
	} = useContentManagement();
	const {
		content,
		total,
		loading: listLoading,
	} = useContentList(
		{
			search: filters.search,
			category: Array.isArray(filters.category) ? filters.category[0] : filters.category,
			status: Array.isArray(filters.status) ? filters.status[0] : filters.status,
		},
		page,
		20
	);
	const { categories, loading: categoriesLoading } = useContentCategories();

	const [formData, setFormData] = useState<FormData>({
		title: "",
		content: "",
		content_type: "announcement" as ContentItem["content_type"],
		category: "",
		tags: [] as string[],
		status: "draft" as ContentItem["status"],
		visibility: "public" as ContentItem["visibility"],
		meta_description: "",
		seo_keywords: [] as string[],
		priority: 1,
		file: null as File | null,
	});

	const handleCreateContent = useCallback(async () => {
		try {
			let fileUrl = "";
			let fileName = "";
			let fileSize = 0;

			if (formData.file) {
				const uploadResult = await uploadFile(formData.file);
				if (uploadResult.success) {
					fileUrl = (uploadResult as { file_url?: string }).file_url || "";
					fileName = (uploadResult as { file_name?: string }).file_name || "";
					fileSize = (uploadResult as { file_size?: number }).file_size || 0;
				}
			}

			await createContent({
				title: formData.title,
				content: formData.content,
				content_type: formData.content_type,
				tags: formData.tags,
				status: formData.status,
				visibility: formData.visibility,
				metadata: {
					category: formData.category,
					priority: formData.priority,
					meta_description: formData.meta_description,
					seo_keywords: formData.seo_keywords,
					file_url: fileUrl || undefined,
					file_name: fileName || undefined,
					file_size: fileSize || undefined,
				},
				author_id: user?.id || "",
				attachments: fileUrl ? [{
					id: "",
					filename: fileName,
					originalName: fileName,
					mimeType: "",
					size: fileSize,
					url: fileUrl,
					uploadedAt: new Date().toISOString(),
				}] : [],
			});

		toast.success("Content created successfully");
		setIsCreateDialogOpen(false);
		resetForm();
	} catch (error) {
		toast.error("Failed to create content");
	}
}, [formData, createContent, uploadFile, user]);

	const handleUpdateContent = useCallback(async () => {
		if (!editingContent) return;

		try {
			let fileUrl = (editingContent as { file_url?: string }).file_url;
			let fileName = (editingContent as { file_name?: string }).file_name;
			let fileSize = (editingContent as { file_size?: number }).file_size;

			if (formData.file) {
				const uploadResult = await uploadFile(formData.file);
				if (uploadResult.success) {
					fileUrl = (uploadResult as { file_url?: string }).file_url || "";
					fileName = (uploadResult as { file_name?: string }).file_name || "";
					fileSize = (uploadResult as { file_size?: number }).file_size || 0;
				}
			}

			await updateContent(editingContent.id, {
				title: formData.title,
				content: formData.content,
				content_type: formData.content_type,
				tags: formData.tags,
				status: formData.status,
				visibility: formData.visibility,
				metadata: {
					...(editingContent.metadata || {}),
					category: formData.category,
					priority: formData.priority,
					meta_description: formData.meta_description,
					seo_keywords: formData.seo_keywords,
					file_url: fileUrl || undefined,
					file_name: fileName || undefined,
					file_size: fileSize || undefined,
				},
			});

			toast.success("Content updated successfully");
			setIsEditDialogOpen(false);
			setEditingContent(null);
			resetForm();
		} catch (error) {
			toast.error("Failed to update content");
		}
	}, [formData, editingContent, updateContent, uploadFile]);

	const handleDeleteContent = useCallback(
		async (id: string) => {
			if (!confirm("Are you sure you want to delete this content?")) return;

			try {
				await deleteContent(id);
				toast.success("Content deleted successfully");
			} catch (error) {
				toast.error("Failed to delete content");
			}
		},
		[deleteContent]
	);

	const handleEditContent = useCallback((content: ContentItem) => {
		setEditingContent(content);
		const metadata = content.metadata || {};
		setFormData({
			title: content.title,
			content: content.content,
			content_type: content.content_type,
			category: (metadata.category as string) || "",
			tags: content.tags,
			status: content.status,
			visibility: content.visibility,
			meta_description: (metadata.meta_description as string) || "",
			seo_keywords: (metadata.seo_keywords as string[]) || [],
			priority: (metadata.priority as number) || 1,
			file: null,
		});
		setIsEditDialogOpen(true);
	}, []);

	const resetForm = () => {
		setFormData({
			title: "",
			content: "",
			content_type: "announcement",
			category: "",
			tags: [],
			status: "draft",
			visibility: "public",
			meta_description: "",
			seo_keywords: [],
			priority: 1,
			file: null,
		});
	};

	const getContentTypeIcon = (type: ContentItem["content_type"]) => {
		switch (type) {
			case "announcement":
				return "📢";
			case "help":
				return "❓";
			case "policy":
				return "📋";
			case "guide":
				return "📖";
			case "faq":
				return "❔";
			case "tutorial":
				return "🎓";
			default:
				return "📄";
		}
	};

	const getStatusColor = (status: ContentItem["status"]) => {
		switch (status) {
			case "published":
				return "bg-green-100 text-green-800";
			case "draft":
				return "bg-yellow-100 text-yellow-800";
			case "archived":
				return "bg-gray-100 text-gray-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex items-center justify-between'>
				<div>
					<h2 className='text-2xl font-bold'>Content Manager</h2>
					<p className='text-muted-foreground'>Manage your content items</p>
				</div>
				<Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
					<DialogTrigger asChild>
						<Button>
							<Plus className='w-4 h-4 mr-2' />
							Create Content
						</Button>
					</DialogTrigger>
					<DialogContent className='max-w-2xl max-h-[80vh] overflow-y-auto'>
						<DialogHeader>
							<DialogTitle>Create New Content</DialogTitle>
							<DialogDescription>
								Add a new content item to your system
							</DialogDescription>
						</DialogHeader>
						<ContentForm
							formData={formData}
							setFormData={setFormData}
							categories={categories}
							onSubmit={handleCreateContent}
							loading={managementLoading}
						/>
					</DialogContent>
				</Dialog>
			</div>

			{/* Filters */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Filter className='w-4 h-4' />
						Filters
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
						<div>
							<Label>Search</Label>
							<Input
								placeholder='Search content...'
								value={filters.search}
								onChange={(e) =>
									setFilters((prev) => ({ ...prev, search: e.target.value }))
								}
							/>
						</div>
						<div>
							<Label>Type</Label>
							<Select
								value={filters.content_type[0] || ""}
								onValueChange={(value) =>
									setFilters((prev) => ({
										...prev,
										content_type: value ? [value] : [],
									}))
								}
							>
								<SelectTrigger>
									<SelectValue placeholder='All types' />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value=''>All types</SelectItem>
									<SelectItem value='announcement'>Announcement</SelectItem>
									<SelectItem value='help'>Help</SelectItem>
									<SelectItem value='policy'>Policy</SelectItem>
									<SelectItem value='guide'>Guide</SelectItem>
									<SelectItem value='faq'>FAQ</SelectItem>
									<SelectItem value='tutorial'>Tutorial</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Category</Label>
							<Select
								value={filters.category[0] || ""}
								onValueChange={(value) =>
									setFilters((prev) => ({
										...prev,
										category: value ? [value] : [],
									}))
								}
							>
								<SelectTrigger>
									<SelectValue placeholder='All categories' />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value=''>All categories</SelectItem>
									{categories.map((category) => (
										<SelectItem key={category.id} value={category.name}>
											{category.name}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Status</Label>
							<Select
								value={filters.status[0] || ""}
								onValueChange={(value) =>
									setFilters((prev) => ({
										...prev,
										status: value ? [value] : [],
									}))
								}
							>
								<SelectTrigger>
									<SelectValue placeholder='All statuses' />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value=''>All statuses</SelectItem>
									<SelectItem value='published'>Published</SelectItem>
									<SelectItem value='draft'>Draft</SelectItem>
									<SelectItem value='archived'>Archived</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Content List */}
			<div className='space-y-4'>
				{listLoading ? (
					<div className='text-center py-8'>Loading content...</div>
				) : content.length === 0 ? (
					<div className='text-center py-8 text-muted-foreground'>
						No content found
					</div>
				) : (
					content.map((item) => (
						<Card key={item.id}>
							<CardContent className='p-6'>
								<div className='flex items-start justify-between'>
									<div className='flex-1'>
										<div className='flex items-center gap-2 mb-2'>
											<span className='text-lg'>
												{getContentTypeIcon(item.content_type)}
											</span>
											<h3 className='text-lg font-semibold'>{item.title}</h3>
											<Badge className={getStatusColor(item.status)}>
												{item.status}
											</Badge>
										</div>
										<p className='text-muted-foreground mb-3 line-clamp-2'>
											{(item as { meta_description?: string }).meta_description ||
												item.content.substring(0, 150)}
											...
										</p>
										<div className='flex items-center gap-4 text-sm text-muted-foreground'>
											<div className='flex items-center gap-1'>
												<Calendar className='w-4 h-4' />
												{new Date(item.created_at).toLocaleDateString()}
											</div>
											<div className='flex items-center gap-1'>
												<Eye className='w-4 h-4' />
												{item.view_count} views
											</div>
											<div className='flex items-center gap-1'>
												<Tag className='w-4 h-4' />
												{item.category}
											</div>
											{(item as { file_name?: string }).file_name && (
												<div className='flex items-center gap-1'>
													<Upload className='w-4 h-4' />
													{(item as { file_name?: string }).file_name}
												</div>
											)}
										</div>
										{item.tags.length > 0 && (
											<div className='flex gap-1 mt-2'>
												{item.tags.map((tag) => (
													<Badge
														key={tag}
														variant='secondary'
														className='text-xs'
													>
														{tag}
													</Badge>
												))}
											</div>
										)}
									</div>
									<div className='flex items-center gap-2 ml-4'>
										<Button
											variant='outline'
											size='sm'
											onClick={() => handleEditContent(item)}
										>
											<Edit className='w-4 h-4' />
										</Button>
										<Button
											variant='outline'
											size='sm'
											onClick={() => handleDeleteContent(item.id)}
										>
											<Trash2 className='w-4 h-4' />
										</Button>
									</div>
								</div>
							</CardContent>
						</Card>
					))
				)}
			</div>

			{/* Pagination */}
			{total > 20 && (
				<div className='flex items-center justify-center gap-2'>
					<Button
						variant='outline'
						onClick={() => setPage((prev) => Math.max(1, prev - 1))}
						disabled={page === 1}
					>
						Previous
					</Button>
					<span className='text-sm'>
						Page {page} of {Math.ceil(total / 20)}
					</span>
					<Button
						variant='outline'
						onClick={() => setPage((prev) => prev + 1)}
						disabled={page >= Math.ceil(total / 20)}
					>
						Next
					</Button>
				</div>
			)}

			{/* Edit Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent className='max-w-2xl max-h-[80vh] overflow-y-auto'>
					<DialogHeader>
						<DialogTitle>Edit Content</DialogTitle>
						<DialogDescription>Update the content item</DialogDescription>
					</DialogHeader>
					<ContentForm
						formData={formData}
						setFormData={setFormData}
						categories={categories}
						onSubmit={handleUpdateContent}
						loading={managementLoading}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}

interface ContentFormProps {
	formData: FormData;
	setFormData: React.Dispatch<React.SetStateAction<FormData>>;
	categories: ContentCategory[];
	onSubmit: () => void;
	loading: boolean;
}

function ContentForm({
	formData,
	setFormData,
	categories,
	onSubmit,
	loading,
}: ContentFormProps) {
	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (file) {
			setFormData((prev: FormData) => ({ ...prev, file }));
		}
	};

	const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const tags = e.target.value
			.split(",")
			.map((tag) => tag.trim())
			.filter((tag) => tag);
		setFormData((prev: FormData) => ({ ...prev, tags }));
	};

	const handleKeywordsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const keywords = e.target.value
			.split(",")
			.map((keyword) => keyword.trim())
			.filter((keyword) => keyword);
		setFormData((prev: FormData) => ({ ...prev, seo_keywords: keywords }));
	};

	return (
		<div className='space-y-4'>
			<div className='grid grid-cols-2 gap-4'>
				<div>
					<Label htmlFor='title'>Title *</Label>
					<Input
						id='title'
						value={formData.title}
						onChange={(e) =>
							setFormData((prev: FormData) => ({
								...prev,
								title: e.target.value,
							}))
						}
						placeholder='Enter content title'
					/>
				</div>
				<div>
					<Label htmlFor='content_type'>Content Type *</Label>
					<Select
						value={formData.content_type}
						onValueChange={(value) =>
							setFormData((prev: FormData) => ({
								...prev,
								content_type: value,
							}))
						}
					>
						<SelectTrigger>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='announcement'>Announcement</SelectItem>
							<SelectItem value='help'>Help</SelectItem>
							<SelectItem value='policy'>Policy</SelectItem>
							<SelectItem value='guide'>Guide</SelectItem>
							<SelectItem value='faq'>FAQ</SelectItem>
							<SelectItem value='tutorial'>Tutorial</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			<div>
				<Label htmlFor='content'>Content *</Label>
				<Textarea
					id='content'
					value={formData.content}
					onChange={(e) =>
						setFormData((prev: FormData) => ({
							...prev,
							content: e.target.value,
						}))
					}
					placeholder='Enter content body'
					rows={6}
				/>
			</div>

			<div className='grid grid-cols-2 gap-4'>
				<div>
					<Label htmlFor='category'>Category</Label>
					<Select
						value={formData.category}
						onValueChange={(value) =>
							setFormData((prev: FormData) => ({ ...prev, category: value }))
						}
					>
						<SelectTrigger>
							<SelectValue placeholder='Select category' />
						</SelectTrigger>
						<SelectContent>
							{categories.map((category) => (
								<SelectItem key={category.id} value={category.name}>
									{category.name}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>
				<div>
					<Label htmlFor='priority'>Priority</Label>
					<Input
						id='priority'
						type='number'
						min='1'
						max='10'
						value={formData.priority}
						onChange={(e) =>
							setFormData((prev: FormData) => ({
								...prev,
								priority: parseInt(e.target.value),
							}))
						}
					/>
				</div>
			</div>

			<div className='grid grid-cols-2 gap-4'>
				<div>
					<Label htmlFor='status'>Status</Label>
					<Select
						value={formData.status}
						onValueChange={(value) =>
							setFormData((prev: FormData) => ({ ...prev, status: value as ContentItem["status"] }))
						}
					>
						<SelectTrigger>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='draft'>Draft</SelectItem>
							<SelectItem value='published'>Published</SelectItem>
							<SelectItem value='archived'>Archived</SelectItem>
						</SelectContent>
					</Select>
				</div>
				<div>
					<Label htmlFor='visibility'>Visibility</Label>
					<Select
						value={formData.visibility}
						onValueChange={(value) =>
							setFormData((prev: FormData) => ({ ...prev, visibility: value as ContentItem["visibility"] }))
						}
					>
						<SelectTrigger>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='public'>Public</SelectItem>
							<SelectItem value='private'>Private</SelectItem>
							<SelectItem value='admin_only'>Admin Only</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			<div>
				<Label htmlFor='tags'>Tags (comma-separated)</Label>
				<Input
					id='tags'
					value={formData.tags.join(", ")}
					onChange={handleTagsChange}
					placeholder='tag1, tag2, tag3'
				/>
			</div>

			<div>
				<Label htmlFor='meta_description'>Meta Description</Label>
				<Textarea
					id='meta_description'
					value={formData.meta_description}
					onChange={(e) =>
						setFormData((prev: FormData) => ({
							...prev,
							meta_description: e.target.value,
						}))
					}
					placeholder='Brief description for SEO'
					rows={2}
				/>
			</div>

			<div>
				<Label htmlFor='seo_keywords'>SEO Keywords (comma-separated)</Label>
				<Input
					id='seo_keywords'
					value={formData.seo_keywords.join(", ")}
					onChange={handleKeywordsChange}
					placeholder='keyword1, keyword2, keyword3'
				/>
			</div>

			<div>
				<Label htmlFor='file'>File Upload</Label>
				<Input
					id='file'
					type='file'
					onChange={handleFileChange}
					accept='.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif'
				/>
			</div>

			<div className='flex justify-end gap-2 pt-4'>
				<Button type='button' variant='outline'>
					Cancel
				</Button>
				<Button onClick={onSubmit} disabled={loading}>
					{loading ? "Saving..." : "Save Content"}
				</Button>
			</div>
		</div>
	);
}
