"use client";

import React from "react";
import { useContentViewer, useContentAnalytics } from "@/hooks/use-content";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
	Calendar,
	User,
	Eye,
	Tag,
	Download,
	ExternalLink,
	Clock,
	TrendingUp,
	FileText,
	ArrowLeft,
} from "lucide-react";
import Link from "next/link";

interface ContentViewerProps {
	contentId: string;
	showBackButton?: boolean;
	onBack?: () => void;
	className?: string;
}

export function ContentViewer({
	contentId,
	showBackButton = false,
	onBack,
	className,
}: ContentViewerProps) {
	const { content, loading, error } = useContentViewer(contentId);
	const { analytics } = useContentAnalytics(contentId);

	if (loading) {
		return (
			<div className={`flex items-center justify-center py-12 ${className}`}>
				<div className='text-center'>
					<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4'></div>
					<p className='text-muted-foreground'>Loading content...</p>
				</div>
			</div>
		);
	}

	if (error) {
		return (
			<div className={`text-center py-12 ${className}`}>
				<div className='text-red-500 mb-4'>
					<FileText className='w-12 h-12 mx-auto mb-2' />
					<p className='text-lg font-semibold'>Error Loading Content</p>
				</div>
				<p className='text-muted-foreground mb-4'>{error}</p>
				{showBackButton && onBack && (
					<Button onClick={onBack} variant='outline'>
						<ArrowLeft className='w-4 h-4 mr-2' />
						Go Back
					</Button>
				)}
			</div>
		);
	}

	if (!content) {
		return (
			<div className={`text-center py-12 ${className}`}>
				<div className='text-muted-foreground mb-4'>
					<FileText className='w-12 h-12 mx-auto mb-2' />
					<p className='text-lg font-semibold'>Content Not Found</p>
				</div>
				<p className='text-muted-foreground mb-4'>
					The requested content could not be found.
				</p>
				{showBackButton && onBack && (
					<Button onClick={onBack} variant='outline'>
						<ArrowLeft className='w-4 h-4 mr-2' />
						Go Back
					</Button>
				)}
			</div>
		);
	}

	const getContentTypeIcon = (type: string) => {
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

	const getStatusColor = (status: string) => {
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

	const formatFileSize = (bytes?: number) => {
		if (!bytes) return "";
		const sizes = ["Bytes", "KB", "MB", "GB"];
		const i = Math.floor(Math.log(bytes) / Math.log(1024));
		return Math.round((bytes / Math.pow(1024, i)) * 100) / 100 + " " + sizes[i];
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-US", {
			year: "numeric",
			month: "long",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	};

	return (
		<div className={`max-w-4xl mx-auto ${className}`}>
			{/* Header */}
			<div className='mb-6'>
				{showBackButton && onBack && (
					<Button onClick={onBack} variant='ghost' className='mb-4'>
						<ArrowLeft className='w-4 h-4 mr-2' />
						Back
					</Button>
				)}

				<div className='flex items-start gap-3 mb-4'>
					<span className='text-3xl'>
						{getContentTypeIcon(content.content_type)}
					</span>
					<div className='flex-1'>
						<h1 className='text-3xl font-bold mb-2'>{content.title}</h1>
						<div className='flex items-center gap-2 mb-3'>
							<Badge className={getStatusColor(content.status)}>
								{content.status}
							</Badge>
							<Badge variant='outline'>{content.content_type}</Badge>
							{content.visibility !== "public" && (
								<Badge variant='secondary'>{content.visibility}</Badge>
							)}
						</div>
					</div>
				</div>

				{/* Meta Information */}
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-muted-foreground'>
					<div className='flex items-center gap-2'>
						<Calendar className='w-4 h-4' />
						<span>Created: {formatDate(content.created_at)}</span>
					</div>
					{content.updated_at !== content.created_at && (
						<div className='flex items-center gap-2'>
							<Clock className='w-4 h-4' />
							<span>Updated: {formatDate(content.updated_at)}</span>
						</div>
					)}
					<div className='flex items-center gap-2'>
						<Eye className='w-4 h-4' />
						<span>{content.view_count} views</span>
					</div>
					{analytics &&
					(analytics as { views?: number }).views !== undefined ? (
						<div className='flex items-center gap-2'>
							<TrendingUp className='w-4 h-4' />
							<span>
								Engagement:{" "}
								{(analytics as { engagement_score?: number })
									.engagement_score || 0}
							</span>
						</div>
					) : null}
				</div>
			</div>

			{/* Content Body */}
			<Card className='mb-6'>
				<CardContent className='p-6'>
					<div className='prose prose-lg max-w-none'>
						<div
							className='whitespace-pre-wrap'
							dangerouslySetInnerHTML={{
								__html: content.content.replace(/\n/g, "<br>"),
							}}
						/>
					</div>
				</CardContent>
			</Card>

			{/* File Attachment */}
			{(content as { file_url?: string; file_name?: string }).file_url &&
				(content as { file_url?: string; file_name?: string }).file_name && (
					<Card className='mb-6'>
						<CardHeader>
							<CardTitle className='flex items-center gap-2'>
								<Download className='w-4 h-4' />
								Attached File
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className='flex items-center justify-between p-4 border rounded-lg'>
								<div className='flex items-center gap-3'>
									<div className='p-2 bg-primary/10 rounded'>
										<FileText className='w-6 h-6 text-primary' />
									</div>
									<div>
										<p className='font-medium'>
											{(content as { file_name?: string }).file_name}
										</p>
										{(content as { file_size?: number }).file_size && (
											<p className='text-sm text-muted-foreground'>
												{formatFileSize(
													(content as { file_size?: number }).file_size
												)}
											</p>
										)}
									</div>
								</div>
								<div className='flex gap-2'>
									<Button asChild variant='outline' size='sm'>
										<a
											href={(content as { file_url?: string }).file_url}
											target='_blank'
											rel='noopener noreferrer'
										>
											<ExternalLink className='w-4 h-4 mr-2' />
											View
										</a>
									</Button>
									<Button asChild size='sm'>
										<a
											href={(content as { file_url?: string }).file_url}
											download={(content as { file_name?: string }).file_name}
										>
											<Download className='w-4 h-4 mr-2' />
											Download
										</a>
									</Button>
								</div>
							</div>
						</CardContent>
					</Card>
				)}

			{/* Tags */}
			{content.tags.length > 0 && (
				<Card className='mb-6'>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Tag className='w-4 h-4' />
							Tags
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='flex flex-wrap gap-2'>
							{content.tags.map((tag) => (
								<Badge key={tag} variant='secondary'>
									{tag}
								</Badge>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* SEO Information */}
			{((content as { meta_description?: string }).meta_description ||
				(content as { seo_keywords?: string[] }).seo_keywords?.length) && (
				<Card className='mb-6'>
					<CardHeader>
						<CardTitle>SEO Information</CardTitle>
					</CardHeader>
					<CardContent className='space-y-4'>
						{(content as { meta_description?: string }).meta_description && (
							<div>
								<h4 className='font-medium mb-2'>Meta Description</h4>
								<p className='text-muted-foreground'>
									{(content as { meta_description?: string }).meta_description}
								</p>
							</div>
						)}
						{(content as { seo_keywords?: string[] }).seo_keywords &&
							(content as { seo_keywords?: string[] }).seo_keywords.length >
								0 && (
								<div>
									<h4 className='font-medium mb-2'>SEO Keywords</h4>
									<div className='flex flex-wrap gap-1'>
										{(content as { seo_keywords?: string[] }).seo_keywords!.map(
											(keyword: string) => (
												<Badge
													key={keyword}
													variant='outline'
													className='text-xs'
												>
													{keyword}
												</Badge>
											)
										)}
									</div>
								</div>
							)}
					</CardContent>
				</Card>
			)}

			{/* Analytics */}
			{analytics && (
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<TrendingUp className='w-4 h-4' />
							Analytics
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
							<div className='text-center'>
								<p className='text-2xl font-bold'>
									{(analytics as { views?: number }).views || 0}
								</p>
								<p className='text-sm text-muted-foreground'>Total Views</p>
							</div>
							<div className='text-center'>
								<p className='text-2xl font-bold'>
									{(analytics as { unique_views?: number }).unique_views || 0}
								</p>
								<p className='text-sm text-muted-foreground'>Unique Views</p>
							</div>
							<div className='text-center'>
								<p className='text-2xl font-bold'>
									{Math.round(((analytics as { time_spent?: number }).time_spent || 0) / 60)}m
								</p>
								<p className='text-sm text-muted-foreground'>Time Spent</p>
							</div>
							<div className='text-center'>
								<p className='text-2xl font-bold'>
									{(analytics as { engagement_score?: number }).engagement_score || 0}
								</p>
								<p className='text-sm text-muted-foreground'>Engagement</p>
							</div>
						</div>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
