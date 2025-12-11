"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import { AviationLoading } from "@/components/ui/aviation-loading";
import { TestService, AuthService } from "@/lib/api-service";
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
	BookOpen,
	Trophy,
	Clock,
	TrendingUp,
	User,
	Mail,
	Home,
	Zap,
	Loader2,
	CheckCircle,
} from "lucide-react";

// Verify Email Button Component
function VerifyEmailButton() {
	const [sending, setSending] = useState(false);
	const [sent, setSent] = useState(false);
	const [error, setError] = useState("");

	const handleSendVerification = async () => {
		// Check if user has valid auth token
		if (!AuthService.isAuthenticated()) {
			setError("Please log in with email/password to verify your email");
			return;
		}

		setSending(true);
		setError("");
		try {
			const response = await AuthService.sendVerificationEmail();
			if (response.success) {
				setSent(true);
			} else {
				setError(response.message || "Failed to send verification email");
			}
		} catch (err) {
			const errorMessage = err instanceof Error ? err.message : "Failed to send verification email";
			setError(errorMessage);
		} finally {
			setSending(false);
		}
	};

	if (sent) {
		return (
			<div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
				<CheckCircle className="w-4 h-4 text-green-400" />
				<span className="text-sm text-green-400">Verification email sent! Check your inbox.</span>
			</div>
		);
	}

	return (
		<div className="space-y-2">
			<Button
				variant="outline"
				size="sm"
				onClick={handleSendVerification}
				disabled={sending}
				className="w-full border-orange-400/30 text-orange-400 hover:bg-orange-400/10"
			>
				{sending ? (
					<>
						<Loader2 className="w-4 h-4 mr-2 animate-spin" />
						Sending...
					</>
				) : (
					<>
						<Mail className="w-4 h-4 mr-2" />
						Verify Email
					</>
				)}
			</Button>
			{error && <p className="text-xs text-red-400">{error}</p>}
		</div>
	);
}

export default function DashboardPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const [stats, setStats] = useState({
		totalTests: 0,
		averageScore: 0,
		studyStreak: 0,
		pilotProgress: 0,
	});
	const [loadingStats, setLoadingStats] = useState(true);

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	useEffect(() => {
		if (user) {
			loadUserStats();
		}
	}, [user]);

	const loadUserStats = async () => {
		try {
			setLoadingStats(true);

			// Check if user has valid auth token before making API calls
			if (!AuthService.isAuthenticated()) {
				console.log("User not authenticated with backend token, skipping stats load");
				setStats({
					totalTests: 0,
					averageScore: 0,
					studyStreak: 0,
					pilotProgress: 0,
				});
				setLoadingStats(false);
				return;
			}

			// Load test history
			const testHistoryResponse = await TestService.getTestHistory();
			const tests = (testHistoryResponse.data?.tests || []) as Array<{
				status: string;
				results?: { score?: number };
			}>;

			// Calculate stats
			const totalTests = tests.length;
			const completedTests = tests.filter(
				(test) => test.status === "completed"
			);
			const averageScore =
				completedTests.length > 0
					? Math.round(
							completedTests.reduce(
								(sum: number, test) => sum + (test.results?.score || 0),
								0
							) / completedTests.length
					  )
					: 0;

			setStats({
				totalTests,
				averageScore,
				studyStreak: 0, // This would need to be calculated based on daily activity
				pilotProgress: Math.min(100, totalTests * 10), // Simple progress calculation
			});
		} catch (error) {
			console.error("Error loading user stats:", error);
		} finally {
			setLoadingStats(false);
		}
	};

	if (loading || loadingStats) {
		return <AviationLoading message='Loading Dashboard...' />;
	}

	if (!user) {
		return null;
	}

	return (
		<MainLayout showNavbar={true}>
			<div className='min-h-screen bg-black pt-20'>
				{/* Background Effects */}
				<div className='absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none' />
				<div className='absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,215,0,0.1)_0%,transparent_50%)] pointer-events-none' />

				<div className='container mx-auto px-6 py-8 relative z-10'>
					{/* Header with Navigation */}
					<div className='mb-8'>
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
						</div>
						<h1 className='text-4xl font-bold text-white mb-3 tracking-tight'>
							Welcome back, {user.fullName || user.email?.split("@")[0]}!
						</h1>
						<p className='text-slate-300 text-lg'>
							Track your progress and continue your pilot training journey
						</p>
					</div>

					{/* Stats Grid */}
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8'>
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
								<CardTitle className='text-sm font-medium text-white'>
									Tests Taken
								</CardTitle>
								<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
									<BookOpen className='h-4 w-4 text-yellow-400' />
								</div>
							</CardHeader>
							<CardContent>
								<div className='text-3xl font-bold text-yellow-400 mb-1'>
									{stats.totalTests}
								</div>
								<p className='text-xs text-slate-300'>
									{stats.totalTests === 0
										? "Start your first test!"
										: "Tests completed"}
								</p>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
								<CardTitle className='text-sm font-medium text-white'>
									Accuracy
								</CardTitle>
								<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
									<Trophy className='h-4 w-4 text-yellow-400' />
								</div>
							</CardHeader>
							<CardContent>
								<div className='text-3xl font-bold text-yellow-400 mb-1'>
									{stats.averageScore}%
								</div>
								<p className='text-xs text-slate-300'>
									{stats.averageScore === 0
										? "Take tests to see progress"
										: "Average accuracy"}
								</p>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
								<CardTitle className='text-sm font-medium text-white'>
									Study Streak
								</CardTitle>
								<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
									<Clock className='h-4 w-4 text-yellow-400' />
								</div>
							</CardHeader>
							<CardContent>
								<div className='text-3xl font-bold text-yellow-400 mb-1'>
									{stats.studyStreak} days
								</div>
								<p className='text-xs text-slate-300'>
									{stats.studyStreak === 0
										? "Start studying today!"
										: "Current streak"}
								</p>
							</CardContent>
						</Card>

						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300 hover:bg-black/80'>
							<CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
								<CardTitle className='text-sm font-medium text-white'>
									Pilot Progress
								</CardTitle>
								<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
									<TrendingUp className='h-4 w-4 text-yellow-400' />
								</div>
							</CardHeader>
							<CardContent>
								<div className='text-3xl font-bold text-yellow-400 mb-1'>
									{stats.pilotProgress}%
								</div>
								<p className='text-xs text-slate-300'>
									{stats.pilotProgress === 0
										? "Complete steps to progress"
										: "Pilot progress"}
								</p>
							</CardContent>
						</Card>
					</div>

					<div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
						{/* Profile Information */}
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center mr-1'>
										<User className='h-4 w-4 text-yellow-400' />
									</div>
									Profile Information
								</CardTitle>
								<CardDescription className='text-slate-300'>
									Your account details and verification status
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div className='flex items-center gap-3'>
									<Mail className='h-4 w-4 text-slate-400' />
									<div className='flex-1'>
										<p className='text-sm text-white'>{user.email}</p>
										<div className='flex items-center gap-2 mt-1'>
											<Badge
												variant={user.emailVerified ? "default" : "secondary"}
												className={`text-xs ${user.emailVerified ? "bg-green-500/20 text-green-400" : "bg-orange-500/20 text-orange-400"}`}
											>
												{user.emailVerified ? "Verified" : "Unverified"}
											</Badge>
										</div>
									</div>
								</div>

								{!user.emailVerified && (
									<VerifyEmailButton />
								)}

								{user.avatar && (
									<div className='flex items-center gap-3'>
										<User className='h-4 w-4 text-slate-400' />
										<div>
											<p className='text-sm text-white'>Avatar</p>
											<p className='text-xs text-slate-400'>
												Profile picture set
											</p>
										</div>
									</div>
								)}

								<Button
									variant='outline'
									className='w-full mt-4 border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
									onClick={() => router.push("/profile")}
								>
									Edit Profile
								</Button>
							</CardContent>
						</Card>

						{/* Quick Actions */}
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center mr-1'>
										<Zap className='h-4 w-4 text-yellow-400' />
									</div>
									Quick Actions
								</CardTitle>
								<CardDescription className='text-slate-300'>
									Start learning and testing your knowledge
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-3'>
								<Button
									className='w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold'
									onClick={() => router.push("/test")}
								>
									<BookOpen className='w-4 h-4 mr-2' />
									Take Mock Test
								</Button>
								<Button
									variant='outline'
									className='w-full border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
									onClick={() => router.push("/questions")}
								>
									<Trophy className='w-4 h-4 mr-2' />
									View Question Bank
								</Button>
								<Button
									variant='outline'
									className='w-full border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
									onClick={() => router.push("/progress")}
								>
									<TrendingUp className='w-4 h-4 mr-2' />
									Pilot Progress
								</Button>
							</CardContent>
						</Card>

						{/* Recent Activity */}
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center mr-1'>
										<Clock className='h-4 w-4 text-yellow-400' />
									</div>
									Recent Activity
								</CardTitle>
								<CardDescription className='text-slate-300'>
									Your latest tests and achievements
								</CardDescription>
							</CardHeader>
							<CardContent>
								<div className='text-center py-8'>
									<BookOpen className='h-12 w-12 text-slate-600 mx-auto mb-4' />
									<p className='text-slate-400 text-sm'>No recent activity</p>
									<p className='text-slate-500 text-xs mt-1'>
										Take your first test to see your activity here
									</p>
								</div>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</MainLayout>
	);
}
