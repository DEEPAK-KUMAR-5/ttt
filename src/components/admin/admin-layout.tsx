"use client";

import { useAuth } from "@/contexts/auth-context";
import { useAdminCheck } from "@/hooks/use-admin";
import { useRouter } from "next/navigation";
import { useEffect, ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
	Settings,
	Users,
	BookOpen,
	BarChart3,
	Shield,
	Home,
	ChevronRight,
	Lock,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface AdminLayoutProps {
	children: ReactNode;
	title?: string;
	description?: string;
}

interface NavItem {
	href: string;
	label: string;
	icon: React.ElementType;
	permission?: string;
	permissionCheck?: () => boolean;
}

export function AdminLayout({
	children,
	title,
	description,
}: AdminLayoutProps) {
	const { user, loading: authLoading } = useAuth();
	const {
		isAdmin,
		hasPermission,
		loading: adminLoading,
	} = useAdminCheck();
	const router = useRouter();
	const pathname = usePathname();

	const navItems: NavItem[] = [
		{
			href: "/admin",
			label: "Dashboard",
			icon: Home,
		},
		{
			href: "/admin/questions",
			label: "Question Bank",
			icon: BookOpen,
			permissionCheck: () => hasPermission("manage_questions"),
		},
		{
			href: "/admin/users",
			label: "User Management",
			icon: Users,
			permissionCheck: () => hasPermission("manage_users"),
		},
		{
			href: "/admin/analytics",
			label: "Analytics",
			icon: BarChart3,
			permissionCheck: () => hasPermission("view_analytics"),
		},
		{
			href: "/admin/settings",
			label: "System Settings",
			icon: Settings,
			permissionCheck: () => hasPermission("manage_system_settings"),
		},
	];

	useEffect(() => {
		if (!authLoading && !adminLoading) {
			if (!user) {
				router.push("/");
			} else if (!isAdmin) {
				router.push("/dashboard");
			}
		}
	}, [user, isAdmin, authLoading, adminLoading, router]);

	if (authLoading || adminLoading) {
		return (
			<div className='min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400'></div>
			</div>
		);
	}

	if (!user || !isAdmin) {
		return (
			<div className='min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center'>
				<Card className='bg-slate-800/50 border-slate-700 max-w-md'>
					<CardContent className='p-8 text-center'>
						<Lock className='h-12 w-12 text-red-400 mx-auto mb-4' />
						<h2 className='text-xl font-bold text-white mb-2'>Access Denied</h2>
						<p className='text-slate-400 mb-6'>
							You don&apos;t have permission to access the admin panel.
						</p>
						<Button
							onClick={() => router.push("/dashboard")}
							className='w-full'
						>
							Go to Dashboard
						</Button>
					</CardContent>
				</Card>
			</div>
		);
	}

	const filteredNavItems = navItems.filter(
		(item) => !item.permissionCheck || item.permissionCheck()
	);

	return (
		<div className='min-h-screen bg-black pt-20'>
			{/* Background Effects */}
			<div className='absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none' />
			<div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,215,0,0.1)_0%,transparent_50%)] pointer-events-none' />

			<div className='flex relative z-10'>
				{/* Sidebar */}
				<div className='w-64 bg-black/60 backdrop-blur-md border-r border-yellow-400/20 min-h-[calc(100vh-5rem)] fixed top-20 left-0 z-30'>
					<div className='p-6 border-b border-yellow-400/20'>
						<div className='flex items-center gap-3'>
							<div className='w-10 h-10 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-lg flex items-center justify-center'>
								<Shield className='w-5 h-5 text-black' />
							</div>
							<div>
								<h2 className='font-bold text-white'>Admin Panel</h2>
								<p className='text-xs text-yellow-400/70'>AltitudePrep</p>
							</div>
						</div>
					</div>

					{/* Admin User Info */}
					{isAdmin && (
						<div className='p-4 border-b border-yellow-400/20'>
							<div className='flex items-center gap-3'>
								<div className='w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center text-black text-sm font-bold'>
									{user.email?.charAt(0).toUpperCase()}
								</div>
								<div className='flex-1 min-w-0'>
									<p className='text-sm font-medium text-white truncate'>
										{user.email}
									</p>
									<Badge
										variant='outline'
										className='text-xs border-yellow-400/30 text-yellow-400'
									>
										Admin
									</Badge>
								</div>
							</div>
						</div>
					)}

					{/* Navigation */}
					<nav className='p-4 space-y-2'>
						{filteredNavItems.map((item) => {
							const Icon = item.icon;
							const isActive = pathname === item.href;

							return (
								<Link key={item.href} href={item.href}>
									<div
										className={`
                     flex items-center gap-3 px-3 py-2 rounded-lg transition-all cursor-pointer
                     ${
												isActive
													? "bg-yellow-400/10 text-yellow-400 border border-yellow-400/30"
													: "text-slate-300 hover:text-yellow-400 hover:bg-yellow-400/5"
											}
                   `}
									>
										<Icon className='w-4 h-4' />
										<span className='text-sm font-medium'>{item.label}</span>
										{isActive && <ChevronRight className='w-4 h-4 ml-auto' />}
									</div>
								</Link>
							);
						})}
					</nav>

					{/* Quick Stats */}
					<div className='p-4 mt-8'>
						<div className='bg-black/40 backdrop-blur-sm rounded-lg p-4 border border-yellow-400/20'>
							<h3 className='text-xs font-semibold text-yellow-400 uppercase tracking-wide mb-3'>
								Quick Stats
							</h3>
							<div className='space-y-2'>
								<div className='flex justify-between text-sm'>
									<span className='text-slate-300'>Questions</span>
									<span className='text-yellow-400 font-medium'>0</span>
								</div>
								<div className='flex justify-between text-sm'>
									<span className='text-slate-300'>Active Users</span>
									<span className='text-yellow-400 font-medium'>0</span>
								</div>
								<div className='flex justify-between text-sm'>
									<span className='text-slate-300'>Tests Today</span>
									<span className='text-yellow-400 font-medium'>0</span>
								</div>
							</div>
						</div>
					</div>
				</div>

				{/* Main Content */}
				<div className='flex-1 ml-64'>
					{/* Header */}
					{(title || description) && (
						<div className='bg-black/40 backdrop-blur-md border-b border-yellow-400/20 p-6'>
							<div className='max-w-7xl'>
								{title && (
									<h1 className='text-3xl font-bold text-white mb-2 tracking-tight'>
										{title}
									</h1>
								)}
								{description && (
									<p className='text-slate-300 text-lg'>{description}</p>
								)}
							</div>
						</div>
					)}

					{/* Page Content */}
					<div className='p-6 max-w-7xl'>{children}</div>
				</div>
			</div>
		</div>
	);
}
