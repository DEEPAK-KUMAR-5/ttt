"use client";

import React from "react";
import { useAuth } from "../../contexts/auth-context";
import { useAdminDashboard, useAdminCheck } from "../../hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Progress } from "../ui/progress";
import {
	Users,
	FileText,
	ClipboardList,
	Activity,
	AlertTriangle,
	Shield,
	Loader2,
	AlertCircle,
	RefreshCw,
	CheckCircle,
	Server,
} from "lucide-react";

interface ComprehensiveAdminDashboardProps {
	className?: string;
	refreshInterval?: number;
}

export function ComprehensiveAdminDashboard({
	className = "",
	refreshInterval = 30000,
}: ComprehensiveAdminDashboardProps) {
	// const { user } = useAuth();
	const {
		isAdmin,
		adminRole,
		// hasPermission,
		loading: adminLoading,
	} = useAdminCheck();
	const { dashboardData, loading, error, lastUpdated, refresh } =
		useAdminDashboard(refreshInterval);

	if (!adminLoading && !isAdmin) {
		return (
			<Alert variant='destructive' className={className}>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>
					Access denied. You don&apos;t have admin privileges.
				</AlertDescription>
			</Alert>
		);
	}

	const handleRefresh = async () => {
		await refresh();
	};

	const formatNumber = (num: number) => {
		if (num >= 1000000) {
			return (num / 1000000).toFixed(1) + "M";
		}
		if (num >= 1000) {
			return (num / 1000).toFixed(1) + "K";
		}
		return num.toString();
	};

	const formatPercentage = (num: number) => {
		return num.toFixed(1) + "%";
	};

	if (adminLoading || loading) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-12'>
					<Loader2 className='h-8 w-8 animate-spin' />
					<span className='ml-3'>Loading admin dashboard...</span>
				</CardContent>
			</Card>
		);
	}

	if (error) {
		return (
			<Alert variant='destructive' className={className}>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>{error}</AlertDescription>
			</Alert>
		);
	}

	if (!dashboardData) {
		return (
			<Card className={className}>
				<CardContent className='p-6 text-center'>
					<AlertCircle className='h-12 w-12 text-gray-400 mx-auto mb-4' />
					<p className='text-gray-600'>No dashboard data available</p>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Admin Dashboard</h1>
					<p className='text-muted-foreground'>
						Comprehensive system monitoring and analytics
					</p>
					{adminRole && (
						<Badge variant='outline' className='mt-2'>
							Role: {adminRole}
						</Badge>
					)}
				</div>
				<div className='flex items-center gap-2'>
					{lastUpdated && (
						<span className='text-sm text-muted-foreground'>
							Last updated: {lastUpdated.toLocaleTimeString()}
						</span>
					)}
					<Button
						variant='outline'
						size='sm'
						onClick={handleRefresh}
						disabled={loading}
					>
						{loading ? (
							<Loader2 className='h-4 w-4 animate-spin' />
						) : (
							<RefreshCw className='h-4 w-4' />
						)}
					</Button>
				</div>
			</div>

			{/* Key Metrics Grid */}
			<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Total Users</CardTitle>
						<Users className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{formatNumber(dashboardData.totalUsers)}
						</div>
						<p className='text-xs text-muted-foreground'>
							{(dashboardData as { systemMetrics?: { activeUsers?: number } }).systemMetrics?.activeUsers || 0} active
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>
							Total Questions
						</CardTitle>
						<FileText className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{formatNumber(dashboardData.totalQuestions)}
						</div>
						<p className='text-xs text-muted-foreground'>
							{(dashboardData as { questionStats?: { pending?: number } }).questionStats?.pending || 0} pending
							review
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Total Tests</CardTitle>
						<ClipboardList className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{formatNumber(dashboardData.totalTests)}
						</div>
						<p className='text-xs text-muted-foreground'>
							{(dashboardData as { systemMetrics?: { testsCompleted?: number } }).systemMetrics?.testsCompleted || 0}{" "}
							completed
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
						<CardTitle className='text-sm font-medium'>Avg Accuracy</CardTitle>
						<Activity className='h-4 w-4 text-muted-foreground' />
					</CardHeader>
					<CardContent>
						<div className='text-2xl font-bold'>
							{formatPercentage(
								(dashboardData as { systemMetrics?: { avgAccuracy?: number } }).systemMetrics?.avgAccuracy || 0
							)}
						</div>
						<Progress
							value={(dashboardData as { systemMetrics?: { avgAccuracy?: number } }).systemMetrics?.avgAccuracy || 0}
							className='mt-2'
						/>
					</CardContent>
				</Card>
			</div>

			{/* System Health */}
			<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Server className='h-5 w-5' />
							System Performance
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className='space-y-4'>
							<div className='flex items-center justify-between'>
								<span className='text-sm font-medium'>Response Time</span>
								<div className='text-right'>
									<div className='text-lg font-bold'>
										{(dashboardData as { performanceMetrics?: { responseTime?: number } }).performanceMetrics?.responseTime ||
											0}
										ms
									</div>
									<Badge variant='default' className='text-xs'>
										Good
									</Badge>
								</div>
							</div>
							<div className='flex items-center justify-between'>
								<span className='text-sm font-medium'>Error Rate</span>
								<div className='text-right'>
									<div className='text-lg font-bold'>
										{formatPercentage(
											(dashboardData as { performanceMetrics?: { errorRate?: number } }).performanceMetrics?.errorRate || 0
										)}
									</div>
									<Badge variant='default' className='text-xs'>
										Good
									</Badge>
								</div>
							</div>
							<div className='flex items-center justify-between'>
								<span className='text-sm font-medium'>Uptime</span>
								<div className='text-right'>
									<div className='text-lg font-bold'>
										{formatPercentage(
											(dashboardData as { performanceMetrics?: { uptime?: number } }).performanceMetrics?.uptime || 0
										)}
									</div>
									<Badge variant='default' className='text-xs'>
										Excellent
									</Badge>
								</div>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className='flex items-center gap-2'>
							<Shield className='h-5 w-5' />
							Security Alerts
						</CardTitle>
					</CardHeader>
					<CardContent>
						{(dashboardData as { securityAlerts?: unknown[] }).securityAlerts?.length === 0 ? (
							<div className='text-center py-8'>
								<CheckCircle className='h-12 w-12 text-green-500 mx-auto mb-4' />
								<p className='text-green-600 font-medium'>All Clear</p>
								<p className='text-sm text-muted-foreground'>
									No security alerts detected
								</p>
							</div>
						) : (
							<div className='space-y-3'>
								{(dashboardData as { securityAlerts?: Array<{ event_type?: string; description?: string; severity?: string; created_at?: string }> }).securityAlerts
									?.slice(0, 5)
									.map((alert: unknown, index: number) => (
										<div
											key={index}
											className='flex items-center gap-3 p-3 bg-red-50 rounded-lg border border-red-200'
										>
											<AlertTriangle className='h-4 w-4 text-red-600' />
											<div className='flex-1'>
												<p className='text-sm font-medium text-red-800'>
													{(alert as { event_type?: string }).event_type || "Security Alert"}
												</p>
												<p className='text-xs text-red-600'>
													{(alert as { description?: string }).description ||
														"Security incident detected"}
												</p>
											</div>
											<Badge variant='destructive' className='text-xs'>
												Critical
											</Badge>
										</div>
									))}
							</div>
						)}
					</CardContent>
				</Card>
			</div>

			{/* Recent Activity */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Activity className='h-5 w-5' />
						Recent Activity
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='space-y-3'>
						{dashboardData.recentActivity?.length === 0 ? (
							<div className='text-center py-8 text-gray-500'>
								<Activity className='h-12 w-12 mx-auto mb-4 text-gray-300' />
								<p>No recent activity</p>
							</div>
						) : (
							dashboardData.recentActivity
								?.slice(0, 10)
								.map((activity: unknown, index: number) => (
									<div
										key={index}
										className='flex items-center justify-between p-3 border rounded-lg'
									>
										<div className='flex items-center gap-3'>
											<div className='p-2 bg-blue-100 rounded-full'>
												<Activity className='h-4 w-4 text-blue-600' />
											</div>
											<div>
												<p className='font-medium'>
													{(((activity as { user?: { fullName?: string; email?: string } }).user as { fullName?: string; email?: string })
														?.fullName as string) || "Unknown User"}
												</p>
												<p className='text-sm text-muted-foreground'>
													{(activity as { status?: string }).status || "Test activity"}
												</p>
											</div>
										</div>
										<div className='text-right'>
											<p className='text-sm text-muted-foreground'>
												{new Date(
													(activity as { created_at?: string }).created_at || ""
												).toLocaleDateString()}
											</p>
											<Badge variant='outline' className='text-xs'>
												{(activity as { status?: string }).status || "completed"}
											</Badge>
										</div>
									</div>
								))
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	);
}

// Compact version for smaller spaces
export function CompactAdminDashboard({
	className = "",
}: Omit<ComprehensiveAdminDashboardProps, "refreshInterval">) {
	// const { user } = useAuth();
	const { isAdmin, loading: adminLoading } = useAdminCheck();
	const { dashboardData, loading } = useAdminDashboard(60000);

	if (adminLoading || loading || !isAdmin) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	if (!dashboardData) {
		return (
			<div className={`text-center p-4 ${className}`}>
				<AlertCircle className='h-8 w-8 text-gray-400 mx-auto mb-2' />
				<p className='text-sm text-gray-500'>No data available</p>
			</div>
		);
	}

	return (
		<div className={`grid grid-cols-2 md:grid-cols-4 gap-4 ${className}`}>
			<div className='text-center p-3 bg-blue-50 rounded-lg'>
				<div className='text-2xl font-bold text-blue-600'>
					{dashboardData.totalUsers}
				</div>
				<div className='text-xs text-blue-600'>Users</div>
			</div>
			<div className='text-center p-3 bg-green-50 rounded-lg'>
				<div className='text-2xl font-bold text-green-600'>
					{dashboardData.totalQuestions}
				</div>
				<div className='text-xs text-green-600'>Questions</div>
			</div>
			<div className='text-center p-3 bg-purple-50 rounded-lg'>
				<div className='text-2xl font-bold text-purple-600'>
					{dashboardData.totalTests}
				</div>
				<div className='text-xs text-purple-600'>Tests</div>
			</div>
			<div className='text-center p-3 bg-orange-50 rounded-lg'>
				<div className='text-2xl font-bold text-orange-600'>
					{(dashboardData as { securityAlerts?: unknown[] }).securityAlerts?.length || 0}
				</div>
				<div className='text-xs text-orange-600'>Alerts</div>
			</div>
		</div>
	);
}
