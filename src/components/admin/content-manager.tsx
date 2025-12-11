"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { useAdminCheck } from "../../hooks/use-admin";
import {
	useContentManagement,
	useContentList,
	useContentCategories,
} from "../../hooks/use-content";
import { ContentItem } from "../../lib/content";
import { AdminService } from "../../lib/api-service";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Switch } from "../ui/switch";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../ui/table";
import {
	FileText,
	Plus,
	Edit,
	Trash2,
	Eye,
	Save,
	RefreshCw,
	Loader2,
	AlertCircle,
	CheckCircle,
	XCircle,
	Calendar,
	User,
	Globe,
	Lock,
	Bell,
	Info,
	HelpCircle,
	Shield,
} from "lucide-react";

interface ContentManagerProps {
	className?: string;
	refreshInterval?: number;
}

export function ContentManager({
	className = "",
	refreshInterval = 30000,
}: ContentManagerProps) {
	const { user } = useAuth();
	const { isAdmin, hasPermission, loading: adminLoading } = useAdminCheck();
	const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
	const [showForm, setShowForm] = useState(false);
	const [selectedType, setSelectedType] = useState<string>("all");
	const [selectedStatus, setSelectedStatus] = useState<string>("all");
	const [success, setSuccess] = useState<string | null>(null);

	const {
		createContent,
		updateContent,
		deleteContent,
		loading: managementLoading,
		error: managementError,
	} = useContentManagement();
	const {
		content: contentItems,
		loading: listLoading,
		error: listError,
	} = useContentList({
		content_type: selectedType !== "all" ? selectedType : undefined,
		status: selectedStatus !== "all" ? selectedStatus : undefined,
	});
	const { categories } = useContentCategories();

	if (!hasPermission("manage_content")) {
		return (
			<Alert variant='destructive' className={className}>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>
					You don&apos;t have permission to manage content.
				</AlertDescription>
			</Alert>
		);
	}

	const error = managementError || listError;

	const handleCreateNew = () => {
		setEditingItem({
			id: "",
			title: "",
			content: "",
			content_type: "announcement",
			category: "",
			tags: [],
			status: "draft",
			visibility: "public",
			author_id: user?.id || "",
			created_at: new Date().toISOString(),
			updated_at: new Date().toISOString(),
			view_count: 0,
			priority: 1,
			like_count: 0,
			comment_count: 0,
			featured: false,
			attachments: [],
			metadata: {},
		} as ContentItem);
		setShowForm(true);
	};

	const handleEdit = (item: ContentItem) => {
		setEditingItem(item);
		setShowForm(true);
	};

	const handleDelete = async (id: string) => {
		if (!confirm("Are you sure you want to delete this content item?")) {
			return;
		}

		try {
			await deleteContent(id);
			setSuccess("Content item deleted successfully");
		} catch (err) {
			// Error is handled by the hook
		}
	};

	const handleSave = async () => {
		if (!editingItem) return;

		try {
			if (editingItem.id) {
				await updateContent(editingItem.id, editingItem);
			} else {
				await createContent(editingItem);
			}

			setSuccess("Content saved successfully");
			setShowForm(false);
			setEditingItem(null);
		} catch (err) {
			// Error is handled by the hook
		}
	};

	const getContentTypeIcon = (type: string) => {
		switch (type) {
			case "announcement":
				return <Bell className='h-4 w-4' />;
			case "help":
				return <HelpCircle className='h-4 w-4' />;
			case "policy":
				return <Shield className='h-4 w-4' />;
			case "faq":
				return <Info className='h-4 w-4' />;
			case "news":
				return <FileText className='h-4 w-4' />;
			default:
				return <FileText className='h-4 w-4' />;
		}
	};

	const getPriorityBadgeVariant = (priority: number) => {
		if (priority >= 8) return "destructive";
		if (priority >= 6) return "default";
		if (priority >= 4) return "secondary";
		return "outline";
	};

	const getStatusBadgeVariant = (status: string) => {
		switch (status) {
			case "published":
				return "default";
			case "draft":
				return "secondary";
			case "archived":
				return "outline";
			default:
				return "outline";
		}
	};

	if (adminLoading || listLoading) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-12'>
					<Loader2 className='h-8 w-8 animate-spin' />
					<span className='ml-3'>Loading...</span>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Content Manager</h1>
					<p className='text-muted-foreground'>
						Manage announcements, help content, and policies
					</p>
				</div>
				<div className='flex items-center gap-2'>
					<Button variant='outline' size='sm' disabled={listLoading}>
						{listLoading ? (
							<Loader2 className='h-4 w-4 animate-spin' />
						) : (
							<RefreshCw className='h-4 w-4' />
						)}
					</Button>
					<Button onClick={handleCreateNew}>
						<Plus className='h-4 w-4 mr-2' />
						New Content
					</Button>
				</div>
			</div>

			{/* Alerts */}
			{error && (
				<Alert variant='destructive'>
					<XCircle className='h-4 w-4' />
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			)}

			{success && (
				<Alert>
					<CheckCircle className='h-4 w-4' />
					<AlertDescription>{success}</AlertDescription>
				</Alert>
			)}

			{/* Filters */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<FileText className='h-5 w-5' />
						Filters
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
						<div>
							<Label>Content Type</Label>
							<Select value={selectedType} onValueChange={setSelectedType}>
								<SelectTrigger>
									<SelectValue placeholder='All Types' />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value='all'>All Types</SelectItem>
									<SelectItem value='announcement'>Announcements</SelectItem>
									<SelectItem value='help'>Help Content</SelectItem>
									<SelectItem value='policy'>Policies</SelectItem>
									<SelectItem value='faq'>FAQ</SelectItem>
									<SelectItem value='news'>News</SelectItem>
								</SelectContent>
							</Select>
						</div>
						<div>
							<Label>Status</Label>
							<Select value={selectedStatus} onValueChange={setSelectedStatus}>
								<SelectTrigger>
									<SelectValue placeholder='All Statuses' />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value='all'>All Statuses</SelectItem>
									<SelectItem value='draft'>Draft</SelectItem>
									<SelectItem value='published'>Published</SelectItem>
									<SelectItem value='archived'>Archived</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Content Form */}
			{showForm && editingItem && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Edit className='h-5 w-5' />
							{editingItem.id ? "Edit Content" : "New Content"}
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='space-y-4'>
							<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
								<div>
									<Label htmlFor='title'>Title</Label>
									<Input
										id='title'
										value={editingItem.title}
										onChange={(e) =>
											setEditingItem({
												...editingItem,
												title: e.target.value,
											})
										}
										placeholder='Enter content title'
									/>
								</div>
								<div>
									<Label htmlFor='content_type'>Content Type</Label>
									<Select
										value={editingItem.content_type}
										onValueChange={(value) =>
											setEditingItem({
												...editingItem,
												content_type: value as
													| "announcement"
													| "help"
													| "policy"
													| "guide"
													| "faq"
													| "tutorial",
											})
										}
									>
										<SelectTrigger>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value='announcement'>Announcement</SelectItem>
											<SelectItem value='help'>Help Content</SelectItem>
											<SelectItem value='policy'>Policy</SelectItem>
											<SelectItem value='guide'>Guide</SelectItem>
											<SelectItem value='faq'>FAQ</SelectItem>
											<SelectItem value='tutorial'>Tutorial</SelectItem>
										</SelectContent>
									</Select>
								</div>
							</div>
							<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
								<div>
									<Label htmlFor='category'>Category</Label>
									<Select
										value={editingItem.category}
										onValueChange={(value) =>
											setEditingItem({
												...editingItem,
												category: value,
											})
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
									<Label htmlFor='tags'>Tags (comma-separated)</Label>
									<Input
										id='tags'
										value={editingItem.tags.join(", ")}
										onChange={(e) => {
											const tags = e.target.value
												.split(",")
												.map((tag) => tag.trim())
												.filter((tag) => tag);
											setEditingItem({
												...editingItem,
												tags,
											});
										}}
										placeholder='tag1, tag2, tag3'
									/>
								</div>
							</div>
							<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
								<div>
									<Label htmlFor='status'>Status</Label>
									<Select
										value={editingItem.status}
										onValueChange={(value) =>
											setEditingItem({
												...editingItem,
												status: value as "draft" | "published" | "archived",
											})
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
									<Label htmlFor='priority'>Priority</Label>
									<Input
										id='priority'
										type='number'
										min='1'
										max='10'
										value={editingItem.priority}
										onChange={(e) =>
											setEditingItem({
												...editingItem,
												priority: parseInt(e.target.value) || 1,
											})
										}
									/>
								</div>
								<div>
									<Label htmlFor='visibility'>Visibility</Label>
									<Select
										value={editingItem.visibility}
										onValueChange={(value) =>
											setEditingItem({
												...editingItem,
												visibility: value as
													| "public"
													| "private"
													| "admin_only",
											})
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
								<Label htmlFor='content'>Content</Label>
								<Textarea
									id='content'
									value={editingItem.content}
									onChange={(e) =>
										setEditingItem({
											...editingItem,
											content: e.target.value,
										})
									}
									placeholder='Enter content...'
									rows={6}
								/>
							</div>
							<div className='flex justify-end gap-2'>
								<Button
									variant='outline'
									onClick={() => {
										setShowForm(false);
										setEditingItem(null);
									}}
								>
									Cancel
								</Button>
								<Button onClick={handleSave} disabled={managementLoading}>
									{managementLoading ? (
										<>
											<Loader2 className='h-4 w-4 animate-spin mr-2' />
											Saving...
										</>
									) : (
										<>
											<Save className='h-4 w-4 mr-2' />
											Save
										</>
									)}
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Content Table */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<FileText className='h-5 w-5' />
						Content Items ({contentItems.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					{listLoading ? (
						<div className='flex items-center justify-center p-12'>
							<Loader2 className='h-8 w-8 animate-spin' />
							<span className='ml-3'>Loading content...</span>
						</div>
					) : contentItems.length === 0 ? (
						<div className='text-center py-12'>
							<FileText className='h-12 w-12 text-gray-400 mx-auto mb-4' />
							<p className='text-gray-600'>No content found</p>
							<p className='text-sm text-muted-foreground'>
								Try adjusting your filters or create new content
							</p>
						</div>
					) : (
						<div className='overflow-x-auto'>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Title</TableHead>
										<TableHead>Type</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Priority</TableHead>
										<TableHead>Author</TableHead>
										<TableHead>Created</TableHead>
										<TableHead>Actions</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{contentItems.map((item) => (
										<TableRow key={item.id}>
											<TableCell>
												<div className='flex items-center gap-2'>
													{getContentTypeIcon(item.content_type)}
													<div>
														<div className='font-medium'>{item.title}</div>
														<div className='text-sm text-muted-foreground'>
															{item.content.substring(0, 50)}...
														</div>
													</div>
												</div>
											</TableCell>
											<TableCell>
												<Badge variant='outline'>{item.content_type}</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={getStatusBadgeVariant(item.status)}>
													{item.status}
												</Badge>
											</TableCell>
											<TableCell>
												<Badge variant={getPriorityBadgeVariant(item.priority)}>
													{item.priority}
												</Badge>
											</TableCell>
											<TableCell>
												<div className='flex items-center gap-2'>
													<User className='h-4 w-4 text-muted-foreground' />
													<span className='text-sm'>
														{item.author_id || "Unknown"}
													</span>
												</div>
											</TableCell>
											<TableCell>
												<div className='flex items-center gap-2'>
													<Calendar className='h-4 w-4 text-muted-foreground' />
													<span className='text-sm'>
														{new Date(item.created_at).toLocaleDateString()}
													</span>
												</div>
											</TableCell>
											<TableCell>
												<div className='flex items-center gap-2'>
													<Button
														variant='outline'
														size='sm'
														onClick={() => handleEdit(item)}
													>
														<Edit className='h-4 w-4' />
													</Button>
													<Button
														variant='outline'
														size='sm'
														onClick={() => handleDelete(item.id)}
													>
														<Trash2 className='h-4 w-4' />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

// Compact version for smaller spaces
export function CompactContentManager({
	className = "",
}: Omit<ContentManagerProps, "refreshInterval">) {
	const { user } = useAuth();
	const { isAdmin, hasPermission, loading: adminLoading } = useAdminCheck();
	const [recentContent, setRecentContent] = useState<ContentItem[]>([]);
	const [loading, setLoading] = useState(true);

	const getContentTypeIcon = (type: string) => {
		switch (type) {
			case "announcement":
				return <Bell className='h-4 w-4' />;
			case "help":
				return <HelpCircle className='h-4 w-4' />;
			case "policy":
				return <Shield className='h-4 w-4' />;
			case "faq":
				return <Info className='h-4 w-4' />;
			case "news":
				return <FileText className='h-4 w-4' />;
			default:
				return <FileText className='h-4 w-4' />;
		}
	};

	useEffect(() => {
		const fetchRecentContent = async () => {
			try {
				// For now, we'll use a mock response since content management isn't fully implemented
				// This would be replaced with actual API calls when content management is implemented
				setRecentContent([]);
			} catch (err) {
				console.error("Failed to fetch recent content:", err);
			} finally {
				setLoading(false);
			}
		};

		if (hasPermission("manage_content")) {
			fetchRecentContent();
		}
	}, [hasPermission]);

	if (adminLoading || loading) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	if (!hasPermission("manage_content")) {
		return (
			<div className={`text-center p-4 ${className}`}>
				<AlertCircle className='h-8 w-8 text-gray-400 mx-auto mb-2' />
				<p className='text-sm text-gray-500'>No permission</p>
			</div>
		);
	}

	return (
		<div className={`space-y-3 ${className}`}>
			<div className='flex items-center justify-between'>
				<h3 className='font-semibold'>Recent Content</h3>
				<FileText className='h-4 w-4 text-muted-foreground' />
			</div>
			{recentContent.length === 0 ? (
				<div className='text-center py-4 text-gray-500'>
					<p className='text-sm'>No published content</p>
				</div>
			) : (
				<div className='space-y-2'>
					{recentContent.map((item) => (
						<div
							key={item.id}
							className='flex items-center justify-between p-2 bg-muted rounded-lg'
						>
							<div className='flex items-center gap-2'>
								{getContentTypeIcon(item.content_type)}
								<span className='text-sm font-medium'>{item.title}</span>
								<Badge variant='outline' className='text-xs'>
									{item.content_type}
								</Badge>
							</div>
							<span className='text-xs text-muted-foreground'>
								{new Date(item.created_at).toLocaleDateString()}
							</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
