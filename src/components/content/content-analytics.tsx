"use client";

import React, { useState } from "react";
import {
	useContentStats,
	usePopularContent,
	useContentByType,
} from "@/hooks/use-content";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	TrendingUp,
	Eye,
	FileText,
	Calendar,
	BarChart3,
	Users,
	Clock,
	Target,
	Award,
	Activity,
} from "lucide-react";

interface ContentAnalyticsProps {
	className?: string;
}

export function ContentAnalytics({ className }: ContentAnalyticsProps) {
	const [selectedPeriod, setSelectedPeriod] = useState("7d");
	const [selectedType, setSelectedType] = useState("all");

	const { stats, loading: statsLoading } = useContentStats();
	const { content: popularContent, loading: popularLoading } =
		usePopularContent(5);
	const { content: typeContent, loading: typeLoading } = useContentByType(
		selectedType as
			| "announcement"
			| "help"
			| "policy"
			| "guide"
			| "faq"
			| "tutorial",
		10
	);

	const getPeriodLabel = (period: string) => {
		switch (period) {
			case "1d":
				return "Last 24 hours";
			case "7d":
				return "Last 7 days";
			case "30d":
				return "Last 30 days";
			case "90d":
				return "Last 90 days";
			default:
				return "Last 7 days";
		}
	};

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

	const formatNumber = (num: number) => {
		if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
		if (num >= 1000) return (num / 1000).toFixed(1) + "K";
		return num.toString();
	};

	const getEngagementColor = (score: number) => {
		if (score >= 80) return "text-green-600";
		if (score >= 60) return "text-yellow-600";
		if (score >= 40) return "text-orange-600";
		return "text-red-600";
	};

	if (statsLoading) {
		return (
			<div className={`space-y-6 ${className}`}>
				<div className='text-center py-12'>
					<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4'></div>
					<p className='text-muted-foreground'>Loading analytics...</p>
				</div>
			</div>
		);
	}

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex items-center justify-between'>
				<div>
					<h2 className='text-2xl font-bold'>Content Analytics</h2>
					<p className='text-muted-foreground'>
						Track content performance and engagement
					</p>
				</div>
				<div className='flex items-center gap-2'>
					<Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
						<SelectTrigger className='w-32'>
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value='1d'>24h</SelectItem>
							<SelectItem value='7d'>7d</SelectItem>
							<SelectItem value='30d'>30d</SelectItem>
							<SelectItem value='90d'>90d</SelectItem>
						</SelectContent>
					</Select>
				</div>
			</div>

			{/* Overview Stats */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
				<Card>
					<CardContent className='p-4'>
						<div className='flex items-center gap-2'>
							<FileText className='w-5 h-5 text-blue-500' />
							<div>
								<p className='text-2xl font-bold'>
									{(stats as { total?: number })?.total || 0}
								</p>
								<p className='text-sm text-muted-foreground'>Total Content</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className='p-4'>
						<div className='flex items-center gap-2'>
							<Eye className='w-5 h-5 text-green-500' />
							<div>
								<p className='text-2xl font-bold'>
									{(stats as { published?: number })?.published || 0}
								</p>
								<p className='text-sm text-muted-foreground'>Published</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className='p-4'>
						<div className='flex items-center gap-2'>
							<Clock className='w-5 h-5 text-yellow-500' />
							<div>
								<p className='text-2xl font-bold'>
									{(stats as { draft?: number })?.draft || 0}
								</p>
								<p className='text-sm text-muted-foreground'>Drafts</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className='p-4'>
						<div className='flex items-center gap-2'>
							<Activity className='w-5 h-5 text-purple-500' />
							<div>
								<p className='text-2xl font-bold'>
									{(stats as { archived?: number })?.archived || 0}
								</p>
								<p className='text-sm text-muted-foreground'>Archived</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Content Type Distribution */}
			<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<BarChart3 className='w-4 h-4' />
							Content by Type
						</CardTitle>
					</CardHeader>
					<CardContent>
						{(stats as { byType?: Record<string, number> })?.byType &&
						Object.keys(
							(stats as { byType?: Record<string, number> }).byType || {}
						).length > 0 ? (
							<div className='space-y-3'>
								{Object.entries(
									(stats as { byType?: Record<string, number> }).byType || {}
								).map(([type, count]) => (
									<div key={type} className='flex items-center justify-between'>
										<div className='flex items-center gap-2'>
											<span className='text-lg'>
												{getContentTypeIcon(type)}
											</span>
											<span className='capitalize'>{type}</span>
										</div>
										<div className='flex items-center gap-2'>
											<div className='w-20 bg-gray-200 rounded-full h-2'>
												<div
													className='bg-blue-500 h-2 rounded-full'
													style={{
														width: `${
															((count as number) /
																((stats as { total?: number }).total || 1)) *
															100
														}%`,
													}}
												/>
											</div>
											<span className='text-sm font-medium w-8 text-right'>
												{count as number}
											</span>
										</div>
									</div>
								))}
							</div>
						) : (
							<div className='text-center py-8 text-muted-foreground'>
								No content data available
							</div>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Target className='w-4 h-4' />
							Content by Category
						</CardTitle>
					</CardHeader>
					<CardContent>
						{(stats as { byCategory?: Record<string, number> })?.byCategory &&
						Object.keys(
							(stats as { byCategory?: Record<string, number> }).byCategory ||
								{}
						).length > 0 ? (
							<div className='space-y-3'>
								{Object.entries(
									(stats as { byCategory?: Record<string, number> })
										.byCategory || {}
								).map(([category, count]) => (
									<div
										key={category}
										className='flex items-center justify-between'
									>
										<span className='capitalize'>{category}</span>
										<div className='flex items-center gap-2'>
											<div className='w-20 bg-gray-200 rounded-full h-2'>
												<div
													className='bg-green-500 h-2 rounded-full'
													style={{
														width: `${
															((count as number) /
																((stats as { total?: number }).total || 1)) *
															100
														}%`,
													}}
												/>
											</div>
											<span className='text-sm font-medium w-8 text-right'>
												{count as number}
											</span>
										</div>
									</div>
								))}
							</div>
						) : (
							<div className='text-center py-8 text-muted-foreground'>
								No category data available
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Popular Content */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<TrendingUp className='w-4 h-4' />
						Most Popular Content
						<Badge variant='secondary'>{getPeriodLabel(selectedPeriod)}</Badge>
					</CardTitle>
				</CardHeader>
				<CardContent>
					{popularLoading ? (
						<div className='text-center py-8'>Loading popular content...</div>
					) : popularContent.length === 0 ? (
						<div className='text-center py-8 text-muted-foreground'>
							No popular content found
						</div>
					) : (
						<div className='space-y-4'>
							{popularContent.map((item, index) => (
								<div
									key={item.id}
									className='flex items-center gap-4 p-3 border rounded-lg'
								>
									<div className='flex items-center gap-3 flex-1'>
										<div className='w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-sm font-bold'>
											{index + 1}
										</div>
										<div className='flex items-center gap-2'>
											<span className='text-lg'>
												{getContentTypeIcon(item.content_type)}
											</span>
											<div>
												<p className='font-medium'>{item.title}</p>
												<p className='text-sm text-muted-foreground'>
													{item.category} •{" "}
													{new Date(item.created_at).toLocaleDateString()}
												</p>
											</div>
										</div>
									</div>
									<div className='flex items-center gap-4 text-sm'>
										<div className='flex items-center gap-1'>
											<Eye className='w-4 h-4' />
											<span>{formatNumber(item.view_count)}</span>
										</div>
										<Badge variant='outline' className='capitalize'>
											{item.status}
										</Badge>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* Content Type Performance */}
			<Card>
				<CardHeader>
					<div className='flex items-center justify-between'>
						<CardTitle className='flex items-center gap-2'>
							<Award className='w-4 h-4' />
							Content Type Performance
						</CardTitle>
						<Select value={selectedType} onValueChange={setSelectedType}>
							<SelectTrigger className='w-40'>
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value='all'>All Types</SelectItem>
								<SelectItem value='announcement'>Announcements</SelectItem>
								<SelectItem value='help'>Help</SelectItem>
								<SelectItem value='policy'>Policies</SelectItem>
								<SelectItem value='guide'>Guides</SelectItem>
								<SelectItem value='faq'>FAQs</SelectItem>
								<SelectItem value='tutorial'>Tutorials</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</CardHeader>
				<CardContent>
					{typeLoading ? (
						<div className='text-center py-8'>Loading content...</div>
					) : typeContent.length === 0 ? (
						<div className='text-center py-8 text-muted-foreground'>
							No content found for selected type
						</div>
					) : (
						<div className='space-y-4'>
							{typeContent.map((item) => (
								<div
									key={item.id}
									className='flex items-center gap-4 p-3 border rounded-lg'
								>
									<div className='flex items-center gap-3 flex-1'>
										<span className='text-lg'>
											{getContentTypeIcon(item.content_type)}
										</span>
										<div>
											<p className='font-medium'>{item.title}</p>
											<p className='text-sm text-muted-foreground'>
												{item.category} •{" "}
												{new Date(item.created_at).toLocaleDateString()}
											</p>
										</div>
									</div>
									<div className='flex items-center gap-4 text-sm'>
										<div className='flex items-center gap-1'>
											<Eye className='w-4 h-4' />
											<span>{formatNumber(item.view_count)}</span>
										</div>
										<div className='flex items-center gap-1'>
											<Users className='w-4 h-4' />
											<span>{item.priority}</span>
										</div>
										<Badge variant='outline' className='capitalize'>
											{item.status}
										</Badge>
									</div>
								</div>
							))}
						</div>
					)}
				</CardContent>
			</Card>

			{/* Performance Insights */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Activity className='w-4 h-4' />
						Performance Insights
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
						<div className='space-y-4'>
							<h4 className='font-semibold'>Top Performing Content Types</h4>
							{(stats as { byType?: Record<string, number> })?.byType &&
								Object.entries(
									(stats as { byType?: Record<string, number> }).byType || {}
								)
									.sort(([, a], [, b]) => (b as number) - (a as number))
									.slice(0, 3)
									.map(([type, count]) => (
										<div
											key={type}
											className='flex items-center justify-between p-2 bg-muted/50 rounded'
										>
											<div className='flex items-center gap-2'>
												<span>{getContentTypeIcon(type)}</span>
												<span className='capitalize'>{type}</span>
											</div>
											<Badge variant='secondary'>{count as number} items</Badge>
										</div>
									))}
						</div>

						<div className='space-y-4'>
							<h4 className='font-semibold'>Content Health</h4>
							<div className='space-y-3'>
								<div className='flex items-center justify-between p-2 bg-green-50 rounded'>
									<span className='text-sm'>Published Content</span>
									<span className='font-medium text-green-600'>
										{(stats as { published?: number })?.published || 0}
									</span>
								</div>
								<div className='flex items-center justify-between p-2 bg-yellow-50 rounded'>
									<span className='text-sm'>Draft Content</span>
									<span className='font-medium text-yellow-600'>
										{(stats as { draft?: number })?.draft || 0}
									</span>
								</div>
								<div className='flex items-center justify-between p-2 bg-gray-50 rounded'>
									<span className='text-sm'>Archived Content</span>
									<span className='font-medium text-gray-600'>
										{(stats as { archived?: number })?.archived || 0}
									</span>
								</div>
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
