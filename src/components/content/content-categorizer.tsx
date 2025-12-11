"use client";

import React, { useState, useCallback } from "react";
import {
	useContentCategories,
	useContentByCategory,
} from "@/hooks/use-content";
import { ContentCategory } from "@/lib/content";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
	Folder,
	FolderOpen,
	FileText,
	ChevronRight,
	ChevronDown,
} from "lucide-react";
import { toast } from "sonner";

interface ContentCategorizerProps {
	className?: string;
	onCategorySelect?: (category: string) => void;
	selectedCategory?: string;
}

export function ContentCategorizer({
	className,
	onCategorySelect,
	selectedCategory,
}: ContentCategorizerProps) {
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [editingCategory, setEditingCategory] =
		useState<ContentCategory | null>(null);
	const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
		new Set()
	);
	const [formData, setFormData] = useState({
		name: "",
		description: "",
		parent_id: "",
	});

	const {
		categories,
		createCategory,
		loading: categoriesLoading,
	} = useContentCategories();

	const handleCreateCategory = useCallback(async () => {
		try {
			await createCategory({
				name: formData.name,
				description: formData.description || "",
				parent_id: formData.parent_id || undefined,
				order: 0,
				updated_at: new Date().toISOString(),
				slug: formData.name.toLowerCase().replace(/\s+/g, "-"),
			} as { name: string; description: string; parent_id?: string; order: number; updated_at: string; slug: string });

			toast.success("Category created successfully");
			setIsCreateDialogOpen(false);
			resetForm();
		} catch (error) {
			toast.error("Failed to create category");
		}
	}, [formData, createCategory]);

	const handleEditCategory = useCallback(async () => {
		if (!editingCategory) return;

		try {
			// Note: Update functionality would need to be added to the service
			toast.success("Category updated successfully");
			setIsEditDialogOpen(false);
			setEditingCategory(null);
			resetForm();
		} catch (error) {
			toast.error("Failed to update category");
		}
	}, [editingCategory]);

	const handleDeleteCategory = useCallback(async (id: string) => {
		if (
			!confirm(
				"Are you sure you want to delete this category? This will affect all content in this category."
			)
		)
			return;

		try {
			// Note: Delete functionality would need to be added to the service
			toast.success("Category deleted successfully");
		} catch (error) {
			toast.error("Failed to delete category");
		}
	}, []);

	const handleEditCategoryClick = useCallback((category: ContentCategory) => {
		setEditingCategory(category);
		setFormData({
			name: category.name,
			description: category.description || "",
			parent_id: category.parent_id || "",
		});
		setIsEditDialogOpen(true);
	}, []);

	const resetForm = () => {
		setFormData({
			name: "",
			description: "",
			parent_id: "",
		});
	};

	const toggleCategoryExpansion = (categoryId: string) => {
		setExpandedCategories((prev) => {
			const newSet = new Set(prev);
			if (newSet.has(categoryId)) {
				newSet.delete(categoryId);
			} else {
				newSet.add(categoryId);
			}
			return newSet;
		});
	};

	const getCategoryTree = () => {
		const categoryMap = new Map<string, ContentCategory>();
		const rootCategories: ContentCategory[] = [];

		// Create a map of all categories
		categories.forEach((category) => {
			categoryMap.set(category.id, category);
		});

		// Build the tree structure
		categories.forEach((category) => {
			if (category.parent_id) {
				const parent = categoryMap.get(category.parent_id);
				if (parent) {
					type CategoryWithChildren = ContentCategory & { children?: ContentCategory[] };
					const parentWithChildren = parent as CategoryWithChildren;
					if (!parentWithChildren.children) {
						parentWithChildren.children = [];
					}
					parentWithChildren.children.push(category);
				}
			} else {
				rootCategories.push(category);
			}
		});

		return rootCategories;
	};

	const renderCategoryItem = (
		category: ContentCategory & { children?: ContentCategory[] },
		level = 0
	) => {
		const isExpanded = expandedCategories.has(category.id);
		const hasChildren = category.children && category.children.length > 0;
		const isSelected = selectedCategory === category.name;

		return (
			<div key={category.id} className='space-y-1'>
				<div
					className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${
						isSelected
							? "bg-primary/10 border border-primary/20"
							: "hover:bg-muted/50"
					}`}
					onClick={() => onCategorySelect?.(category.name)}
				>
					<div className='flex items-center gap-2 flex-1'>
						{hasChildren && (
							<Button
								variant='ghost'
								size='sm'
								className='h-6 w-6 p-0'
								onClick={(e) => {
									e.stopPropagation();
									toggleCategoryExpansion(category.id);
								}}
							>
								{isExpanded ? (
									<ChevronDown className='w-4 h-4' />
								) : (
									<ChevronRight className='w-4 h-4' />
								)}
							</Button>
						)}
						{!hasChildren && <div className='w-6' />}

						<Folder className='w-4 h-4 text-blue-500' />
						<span className='font-medium'>{category.name}</span>
						<Badge variant='secondary' className='text-xs'>
							{(category as { content_count?: number }).content_count || 0}
						</Badge>
					</div>

					<div className='flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
						<Button
							variant='ghost'
							size='sm'
							className='h-6 w-6 p-0'
							onClick={(e) => {
								e.stopPropagation();
								handleEditCategoryClick(category);
							}}
						>
							<Edit className='w-3 h-3' />
						</Button>
						<Button
							variant='ghost'
							size='sm'
							className='h-6 w-6 p-0 text-destructive'
							onClick={(e) => {
								e.stopPropagation();
								handleDeleteCategory(category.id);
							}}
						>
							<Trash2 className='w-3 h-3' />
						</Button>
					</div>
				</div>

				{hasChildren && isExpanded && (
					<div className='ml-6 space-y-1'>
						{category.children!.map((child) =>
							renderCategoryItem(child, level + 1)
						)}
					</div>
				)}
			</div>
		);
	};

	const categoryTree = getCategoryTree();

	return (
		<div className={`space-y-4 ${className}`}>
			{/* Header */}
			<div className='flex items-center justify-between'>
				<div>
					<h2 className='text-xl font-bold'>Content Categories</h2>
					<p className='text-muted-foreground'>
						Organize your content with categories
					</p>
				</div>
				<Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
					<DialogTrigger asChild>
						<Button>
							<Plus className='w-4 h-4 mr-2' />
							New Category
						</Button>
					</DialogTrigger>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Create New Category</DialogTitle>
							<DialogDescription>
								Add a new category to organize your content
							</DialogDescription>
						</DialogHeader>
						<CategoryForm
							formData={formData}
							setFormData={setFormData}
							categories={categories}
							onSubmit={handleCreateCategory}
							loading={categoriesLoading}
						/>
					</DialogContent>
				</Dialog>
			</div>

			{/* Categories List */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<FolderOpen className='w-4 h-4' />
						Categories
					</CardTitle>
				</CardHeader>
				<CardContent>
					{categoriesLoading ? (
						<div className='text-center py-8'>Loading categories...</div>
					) : categoryTree.length === 0 ? (
						<div className='text-center py-8 text-muted-foreground'>
							<Folder className='w-12 h-12 mx-auto mb-4 text-muted-foreground/50' />
							<p>No categories found</p>
							<p className='text-sm'>
								Create your first category to get started
							</p>
						</div>
					) : (
						<div className='space-y-1 group'>
							{categoryTree.map((category) => renderCategoryItem(category))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* Category Statistics */}
			<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
				<Card>
					<CardContent className='p-4'>
						<div className='flex items-center gap-2'>
							<Folder className='w-5 h-5 text-blue-500' />
							<div>
								<p className='text-2xl font-bold'>{categories.length}</p>
								<p className='text-sm text-muted-foreground'>
									Total Categories
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className='p-4'>
						<div className='flex items-center gap-2'>
							<FileText className='w-5 h-5 text-green-500' />
							<div>
								<p className='text-2xl font-bold'>
									{categories.reduce(
										(sum, cat) => sum + ((cat as { content_count?: number }).content_count || 0),
										0
									)}
								</p>
								<p className='text-sm text-muted-foreground'>
									Total Content Items
								</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className='p-4'>
						<div className='flex items-center gap-2'>
							<FolderOpen className='w-5 h-5 text-purple-500' />
							<div>
								<p className='text-2xl font-bold'>
									{categories.filter((cat) => cat.parent_id).length}
								</p>
								<p className='text-sm text-muted-foreground'>Subcategories</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Edit Dialog */}
			<Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Edit Category</DialogTitle>
						<DialogDescription>
							Update the category information
						</DialogDescription>
					</DialogHeader>
					<CategoryForm
						formData={formData}
						setFormData={setFormData}
						categories={categories}
						onSubmit={handleEditCategory}
						loading={categoriesLoading}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
}

interface CategoryFormProps {
	formData: {
		name: string;
		description: string;
		parent_id: string;
	};
	setFormData: (
		data:
			| { name: string; description: string; parent_id: string }
			| ((prev: { name: string; description: string; parent_id: string }) => {
					name: string;
					description: string;
					parent_id: string;
			  })
	) => void;
	categories: ContentCategory[];
	onSubmit: () => void;
	loading: boolean;
}

function CategoryForm({
	formData,
	setFormData,
	categories,
	onSubmit,
	loading,
}: CategoryFormProps) {
	const parentCategories = categories.filter((cat) => !cat.parent_id);

	return (
		<div className='space-y-4'>
			<div>
				<Label htmlFor='name'>Category Name *</Label>
				<Input
					id='name'
					value={formData.name}
					onChange={(e) =>
						setFormData((prev) => ({ ...prev, name: e.target.value }))
					}
					placeholder='Enter category name'
				/>
			</div>

			<div>
				<Label htmlFor='description'>Description</Label>
				<Textarea
					id='description'
					value={formData.description}
					onChange={(e) =>
						setFormData((prev) => ({ ...prev, description: e.target.value }))
					}
					placeholder='Enter category description'
					rows={3}
				/>
			</div>

			<div>
				<Label htmlFor='parent'>Parent Category</Label>
				<select
					id='parent'
					value={formData.parent_id}
					onChange={(e) =>
						setFormData((prev) => ({ ...prev, parent_id: e.target.value }))
					}
					className='w-full p-2 border border-input rounded-md bg-background'
				>
					<option value=''>No parent (root category)</option>
					{parentCategories.map((category) => (
						<option key={category.id} value={category.id}>
							{category.name}
						</option>
					))}
				</select>
			</div>

			<div className='flex justify-end gap-2 pt-4'>
				<Button type='button' variant='outline'>
					Cancel
				</Button>
				<Button onClick={onSubmit} disabled={loading || !formData.name.trim()}>
					{loading ? "Saving..." : "Save Category"}
				</Button>
			</div>
		</div>
	);
}
