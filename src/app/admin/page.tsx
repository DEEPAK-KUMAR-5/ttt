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
import {
	BookOpen,
	Users,
	BarChart3,
	TrendingUp,
	Clock,
	Shield,
	Plus,
	ArrowRight,
	Activity,
	AlertCircle,
	Home,
	Upload,
	Settings,
	FileText,
	TestTube,
	UserPlus,
	Key,
	Bell,
	Target,
	Bookmark,
	Award,
} from "lucide-react";
import { useAdminCheck } from "@/hooks/use-admin";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdminService } from "@/lib/api-service";
import { useRouter } from "next/navigation";

interface DashboardStats {
	totalQuestions: number;
	totalUsers: number;
	testsToday: number;
	activeSubscriptions: number;
}

export default function AdminDashboard() {
	const { isAdmin, adminRole, hasPermission, permissions } = useAdminCheck();
	const router = useRouter();
	const [stats, setStats] = useState<DashboardStats>({
		totalQuestions: 0,
		totalUsers: 0,
		testsToday: 0,
		activeSubscriptions: 0,
	});
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		loadDashboardStats();
	}, []);

	const loadDashboardStats = async () => {
		try {
			// Get questions count
			const questionsResponse = await AdminService.getQuestions({
				page: 1,
				limit: 1,
			});
			const questionsCount = (questionsResponse.data as { total?: number })?.total || 0;

			// Get users count
			const usersResponse = await AdminService.getUsers({ page: 1, limit: 1 });
			const usersCount = (usersResponse.data as { total?: number })?.total || 0;

			// Get today's tests count
			const today = new Date().toISOString().split("T")[0];
			const testsResponse = await AdminService.getTestResults({
				page: 1,
				limit: 1,
				startDate: `${today}T00:00:00`,
				endDate: `${today}T23:59:59`,
			});
			const testsCount = (testsResponse.data as { total?: number })?.total || 0;

			// Get active subscriptions (mock for now)
			const subscriptionsCount = Math.floor(usersCount * 0.7); // Assume 70% have active subscriptions

			setStats({
				totalQuestions: questionsCount,
				totalUsers: usersCount,
				testsToday: testsCount,
				activeSubscriptions: subscriptionsCount,
			});
		} catch (error) {
			console.error("Error loading dashboard stats:", error);
		} finally {
			setLoading(false);
		}
	};

	const quickActions = [
		{
			title: "Create Test Template",
			description: "Design new test formats and configurations",
			icon: TestTube,
			href: "/admin/tests/create",
			color: "green",
			show: hasPermission("tests_create") || adminRole === "super_admin",
		},
		{
			title: "Add Questions",
			description: "Add questions to the question bank",
			icon: Plus,
			href: "/admin/questions/add",
			color: "blue",
			show: hasPermission("questions_create") || adminRole === "super_admin",
		},
		{
			title: "Manage Users",
			description: "View and manage user accounts",
			icon: Users,
			href: "/admin/users",
			color: "orange",
			show: hasPermission("users_read") || adminRole === "super_admin",
		},
		{
			title: "System Settings",
			description: "Configure platform settings",
			icon: Settings,
			href: "/admin/settings",
			color: "purple",
			show: hasPermission("system_manage") || adminRole === "super_admin",
		},
		{
			title: "View Analytics",
			description: "Check platform performance metrics",
			icon: BarChart3,
			href: "/admin/analytics",
			color: "indigo",
			show: hasPermission("analytics_read") || adminRole === "super_admin",
		},
	].filter((action) => action.show);

	const recentActivity = [
		{
			action: "System started",
			description: "Admin panel initialized",
			time: "Just now",
			type: "system",
		},
	];

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='Admin Dashboard'
				description='Overview of your AltitudePrep platform'
			>
				{/* Navigation */}
				<div className='flex items-center gap-4 mb-6'>
					<Button
						variant='outline'
						size='sm'
						onClick={() => router.push("/")}
						className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
					>
						<Home className='w-4 h-4 mr-2' />
						Home
					</Button>
					<Button
						variant='outline'
						size='sm'
						onClick={() => router.push("/dashboard")}
						className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
					>
						<ArrowRight className='w-4 h-4 mr-2' />
						User Dashboard
					</Button>
				</div>

				{/* Welcome Section */}
				<div className='mb-8'>
					<Card className='bg-gradient-to-r from-yellow-400/10 to-yellow-500/10 border-yellow-400/20'>
						<CardHeader>
							<div className='flex items-center gap-3'>
								<div className='w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-lg flex items-center justify-center'>
									<Shield className='w-6 h-6 text-black' />
								</div>
								<div>
									<CardTitle className='text-white'>
										Welcome, {adminRole || "Admin"}
									</CardTitle>
									<CardDescription className='text-slate-300'>
										Manage your pilot training platform from here
									</CardDescription>
									{/* Debug Info */}
									<div className='mt-2 p-2 bg-black/20 rounded text-xs'>
										<div>Admin Role: {adminRole}</div>
										<div>Permissions: {permissions.join(", ")}</div>
										<div>Is Admin: {isAdmin ? "Yes" : "No"}</div>
									</div>
								</div>
							</div>
						</CardHeader>
					</Card>
				</div>

				{/* Stats Grid */}
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
						<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
							<CardTitle className='text-sm font-medium text-white'>
								Total Questions
							</CardTitle>
							<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
								<BookOpen className='h-4 w-4 text-yellow-400' />
							</div>
						</CardHeader>
						<CardContent>
							<div className='text-3xl font-bold text-yellow-400 mb-1'>
								{loading ? "..." : stats.totalQuestions}
							</div>
							<p className='text-xs text-slate-300'>Across all subjects</p>
						</CardContent>
					</Card>

					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
						<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
							<CardTitle className='text-sm font-medium text-white'>
								Registered Users
							</CardTitle>
							<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
								<Users className='h-4 w-4 text-yellow-400' />
							</div>
						</CardHeader>
						<CardContent>
							<div className='text-3xl font-bold text-yellow-400 mb-1'>
								{loading ? "..." : stats.totalUsers}
							</div>
							<p className='text-xs text-slate-300'>Total platform users</p>
						</CardContent>
					</Card>

					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
						<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
							<CardTitle className='text-sm font-medium text-white'>
								Tests Today
							</CardTitle>
							<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
								<Clock className='h-4 w-4 text-yellow-400' />
							</div>
						</CardHeader>
						<CardContent>
							<div className='text-3xl font-bold text-yellow-400 mb-1'>
								{loading ? "..." : stats.testsToday}
							</div>
							<p className='text-xs text-slate-300'>Tests taken today</p>
						</CardContent>
					</Card>

					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
						<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
							<CardTitle className='text-sm font-medium text-white'>
								Active Subscriptions
							</CardTitle>
							<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
								<TrendingUp className='h-4 w-4 text-yellow-400' />
							</div>
						</CardHeader>
						<CardContent>
							<div className='text-3xl font-bold text-yellow-400 mb-1'>
								{loading ? "..." : stats.activeSubscriptions}
							</div>
							<p className='text-xs text-slate-300'>Premium subscribers</p>
						</CardContent>
					</Card>
				</div>

				{/* Question Management Section */}
				{(hasPermission("questions_read") || adminRole === "super_admin") && (
					<Card className='bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-400/20 hover:border-blue-400/40 transition-all duration-300 mb-6'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<div className='w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center mr-1'>
									<BookOpen className='h-4 w-4 text-blue-400' />
								</div>
								Question Management
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Add, import, and manage questions in your question bank
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
								<Link href='/admin/questions/add'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors cursor-pointer border border-blue-500/20 hover:border-blue-500/40'>
										<div className='w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center'>
											<Plus className='w-5 h-5 text-blue-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Add Single Question
											</h3>
											<p className='text-sm text-slate-400'>
												Add one question at a time
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-blue-400' />
									</div>
								</Link>

								<Link href='/admin/questions/import'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-green-500/10 hover:bg-green-500/20 transition-colors cursor-pointer border border-green-500/20 hover:border-green-500/40'>
										<div className='w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center'>
											<Upload className='w-5 h-5 text-green-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Import Questions
											</h3>
											<p className='text-sm text-slate-400'>
												Bulk import from CSV
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-green-400' />
									</div>
								</Link>

								<Link href='/admin/questions'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 transition-colors cursor-pointer border border-purple-500/20 hover:border-purple-500/40'>
										<div className='w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center'>
											<BookOpen className='w-5 h-5 text-purple-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Manage Questions
											</h3>
											<p className='text-sm text-slate-400'>
												View and edit existing
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-purple-400' />
									</div>
								</Link>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Test Management Section */}
				{(hasPermission("tests_read") || adminRole === "super_admin") && (
					<Card className='bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-400/20 hover:border-green-400/40 transition-all duration-300 mb-6'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<div className='w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center mr-1'>
									<TestTube className='h-4 w-4 text-green-400' />
								</div>
								Test Management
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Create and manage test templates and configurations
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
								<Link href='/admin/tests/create'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-green-500/10 hover:bg-green-500/20 transition-colors cursor-pointer border border-green-500/20 hover:border-green-500/40'>
										<div className='w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center'>
											<Plus className='w-5 h-5 text-green-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Create Test Template
											</h3>
											<p className='text-sm text-slate-400'>
												Design new test formats
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-green-400' />
									</div>
								</Link>

								<Link href='/admin/tests/manage'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 transition-colors cursor-pointer border border-emerald-500/20 hover:border-emerald-500/40'>
										<div className='w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center'>
											<TestTube className='w-5 h-5 text-emerald-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Manage Tests</h3>
											<p className='text-sm text-slate-400'>
												Edit existing templates
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-emerald-400' />
									</div>
								</Link>

								<Link href='/admin/tests/results'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 transition-colors cursor-pointer border border-teal-500/20 hover:border-teal-500/40'>
										<div className='w-10 h-10 rounded-lg bg-teal-500/20 flex items-center justify-center'>
											<Award className='w-5 h-5 text-teal-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Test Results</h3>
											<p className='text-sm text-slate-400'>
												View performance data
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-teal-400' />
									</div>
								</Link>
							</div>
						</CardContent>
					</Card>
				)}

				{/* User Management Section */}
				{(hasPermission("users_read") || adminRole === "super_admin") && (
					<Card className='bg-gradient-to-r from-orange-500/10 to-red-500/10 border-orange-400/20 hover:border-orange-400/40 transition-all duration-300 mb-6'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<div className='w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center mr-1'>
									<Users className='h-4 w-4 text-orange-400' />
								</div>
								User Management
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Manage user accounts, roles, and permissions
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
								<Link href='/admin/users'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-orange-500/10 hover:bg-orange-500/20 transition-colors cursor-pointer border border-orange-500/20 hover:border-orange-500/40'>
										<div className='w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center'>
											<Users className='w-5 h-5 text-orange-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Manage Users</h3>
											<p className='text-sm text-slate-400'>
												View and edit users
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-orange-400' />
									</div>
								</Link>

								<Link href='/admin/users/create'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors cursor-pointer border border-red-500/20 hover:border-red-500/40'>
										<div className='w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center'>
											<UserPlus className='w-5 h-5 text-red-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Create User</h3>
											<p className='text-sm text-slate-400'>
												Add new user accounts
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-red-400' />
									</div>
								</Link>

								<Link href='/admin/roles'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-pink-500/10 hover:bg-pink-500/20 transition-colors cursor-pointer border border-pink-500/20 hover:border-pink-500/40'>
										<div className='w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center'>
											<Key className='w-5 h-5 text-pink-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Manage Roles</h3>
											<p className='text-sm text-slate-400'>Set permissions</p>
										</div>
										<ArrowRight className='w-4 h-4 text-pink-400' />
									</div>
								</Link>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Content & System Management Section */}
				{(hasPermission("content_read") || adminRole === "super_admin") && (
					<Card className='bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-400/20 hover:border-indigo-400/40 transition-all duration-300 mb-6'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<div className='w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center mr-1'>
									<FileText className='h-4 w-4 text-indigo-400' />
								</div>
								Content & System Management
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Manage content, subjects, topics, and system settings
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
								<Link href='/admin/content'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 transition-colors cursor-pointer border border-indigo-500/20 hover:border-indigo-500/40'>
										<div className='w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center'>
											<FileText className='w-5 h-5 text-indigo-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Content Manager
											</h3>
											<p className='text-sm text-slate-400'>
												Manage learning materials
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-indigo-400' />
									</div>
								</Link>

								<Link href='/admin/subjects'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 transition-colors cursor-pointer border border-purple-500/20 hover:border-purple-500/40'>
										<div className='w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center'>
											<Bookmark className='w-5 h-5 text-purple-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Manage Subjects
											</h3>
											<p className='text-sm text-slate-400'>
												Organize course content
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-purple-400' />
									</div>
								</Link>

								<Link href='/admin/topics'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 transition-colors cursor-pointer border border-violet-500/20 hover:border-violet-500/40'>
										<div className='w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center'>
											<Target className='w-5 h-5 text-violet-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Manage Topics</h3>
											<p className='text-sm text-slate-400'>
												Organize subject topics
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-violet-400' />
									</div>
								</Link>

								<Link href='/admin/settings'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors cursor-pointer border border-blue-500/20 hover:border-blue-500/40'>
										<div className='w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center'>
											<Settings className='w-5 h-5 text-blue-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												System Settings
											</h3>
											<p className='text-sm text-slate-400'>
												Configure platform
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-blue-400' />
									</div>
								</Link>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Analytics & Monitoring Section */}
				{(hasPermission("analytics_read") || adminRole === "super_admin") && (
					<Card className='bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-400/20 hover:border-cyan-400/40 transition-all duration-300 mb-6'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<div className='w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center mr-1'>
									<BarChart3 className='h-4 w-4 text-cyan-400' />
								</div>
								Analytics & Monitoring
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Monitor platform performance and user analytics
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
								<Link href='/admin/analytics'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 transition-colors cursor-pointer border border-cyan-500/20 hover:border-cyan-500/40'>
										<div className='w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center'>
											<BarChart3 className='w-5 h-5 text-cyan-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Analytics Dashboard
											</h3>
											<p className='text-sm text-slate-400'>
												View performance metrics
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-cyan-400' />
									</div>
								</Link>

								<Link href='/admin/audit-logs'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 transition-colors cursor-pointer border border-blue-500/20 hover:border-blue-500/40'>
										<div className='w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center'>
											<Activity className='w-5 h-5 text-blue-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Audit Logs</h3>
											<p className='text-sm text-slate-400'>
												Track system activity
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-blue-400' />
									</div>
								</Link>

								<Link href='/admin/security'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-red-500/10 hover:bg-red-500/20 transition-colors cursor-pointer border border-red-500/20 hover:border-red-500/40'>
										<div className='w-10 h-10 rounded-lg bg-red-500/20 flex items-center justify-center'>
											<Shield className='w-5 h-5 text-red-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>
												Security Monitor
											</h3>
											<p className='text-sm text-slate-400'>
												Monitor security events
											</p>
										</div>
										<ArrowRight className='w-4 h-4 text-red-400' />
									</div>
								</Link>

								<Link href='/admin/notifications'>
									<div className='flex items-center gap-3 p-4 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 transition-colors cursor-pointer border border-yellow-500/20 hover:border-yellow-500/40'>
										<div className='w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center'>
											<Bell className='w-5 h-5 text-yellow-400' />
										</div>
										<div className='flex-1'>
											<h3 className='font-medium text-white'>Notifications</h3>
											<p className='text-sm text-slate-400'>Manage alerts</p>
										</div>
										<ArrowRight className='w-4 h-4 text-yellow-400' />
									</div>
								</Link>
							</div>
						</CardContent>
					</Card>
				)}

				<div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
					{/* Quick Actions */}
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center mr-1'>
									<Shield className='h-4 w-4 text-yellow-400' />
								</div>
								Quick Actions
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Common administrative tasks
							</CardDescription>
						</CardHeader>
						<CardContent className='space-y-4'>
							{quickActions.map((action, index) => {
								const Icon = action.icon;
								return (
									<Link key={index} href={action.href}>
										<div className='flex items-center gap-4 p-4 rounded-lg bg-slate-700/30 hover:bg-slate-700/50 transition-colors cursor-pointer border border-slate-600/30 hover:border-slate-500/50'>
											<div
												className={`w-10 h-10 rounded-lg flex items-center justify-center
                      ${
												action.color === "blue"
													? "bg-blue-500/20 text-blue-400"
													: ""
											}
                      ${
												action.color === "green"
													? "bg-green-500/20 text-green-400"
													: ""
											}
                      ${
												action.color === "purple"
													? "bg-purple-500/20 text-purple-400"
													: ""
											}
                      ${
												action.color === "orange"
													? "bg-orange-500/20 text-orange-400"
													: ""
											}
                      ${
												action.color === "indigo"
													? "bg-indigo-500/20 text-indigo-400"
													: ""
											}
                    `}
											>
												<Icon className='w-5 h-5' />
											</div>
											<div className='flex-1'>
												<h3 className='font-medium text-white'>
													{action.title}
												</h3>
												<p className='text-sm text-slate-400'>
													{action.description}
												</p>
											</div>
											<ArrowRight className='w-4 h-4 text-slate-400' />
										</div>
									</Link>
								);
							})}

							{quickActions.length === 0 && (
								<div className='text-center py-8'>
									<AlertCircle className='h-12 w-12 text-slate-600 mx-auto mb-4' />
									<p className='text-slate-400 text-sm'>
										No quick actions available for your role
									</p>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Recent Activity */}
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
						<CardHeader>
							<CardTitle className='text-white flex items-center gap-2'>
								<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center mr-1'>
									<Activity className='w-4 h-4 text-yellow-400' />
								</div>
								Recent Activity
							</CardTitle>
							<CardDescription className='text-slate-300'>
								Latest system events and changes
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className='space-y-4'>
								{recentActivity.map((activity, index) => (
									<div
										key={index}
										className='flex items-start gap-3 p-3 rounded-lg bg-slate-700/20'
									>
										<div className='w-2 h-2 bg-green-400 rounded-full mt-2 flex-shrink-0'></div>
										<div className='flex-1 min-w-0'>
											<p className='text-sm font-medium text-white'>
												{activity.action}
											</p>
											<p className='text-xs text-slate-400'>
												{activity.description}
											</p>
											<p className='text-xs text-slate-500 mt-1'>
												{activity.time}
											</p>
										</div>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</div>
			</AdminLayout>
		</MainLayout>
	);
}
