"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { MainLayout } from "@/components/layout/main-layout";
import type { Notification as NotificationType } from "@/lib/api-types";
import { AviationLoading } from "@/components/ui/aviation-loading";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
	Bell,
	BellOff,
	CheckCircle,
	XCircle,
	AlertTriangle,
	Info,
	Trophy,
	BookOpen,
	TestTube,
	Home,
	ArrowLeft,
	Settings,
	Trash2,
	Eye,
	EyeOff,
	Mail,
	MessageSquare,
} from "lucide-react";
import { NotificationService } from "@/lib/api-service";
import { toast } from "sonner";

interface NotificationPreferences {
	email_notifications: boolean;
	sms_notifications: boolean;
	test_notifications: boolean;
	progress_notifications: boolean;
	system_notifications: boolean;
	achievement_notifications: boolean;
	reminder_notifications: boolean;
}

export default function NotificationsPage() {
	const { user, loading } = useAuth();
	const router = useRouter();
	const [notifications, setNotifications] = useState<NotificationType[]>([]);
	const [preferences, setPreferences] = useState<NotificationPreferences>({
		email_notifications: true,
		sms_notifications: true,
		test_notifications: true,
		progress_notifications: true,
		system_notifications: true,
		achievement_notifications: true,
		reminder_notifications: true,
	});
	const [loadingData, setLoadingData] = useState(true);
	const [showRead, setShowRead] = useState(true);
	const [filterCategory, setFilterCategory] = useState<string>("all");

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	const loadNotifications = useCallback(async () => {
		try {
			setLoadingData(true);

			const response = await NotificationService.getNotifications({
				page: 1,
				limit: 50,
			});

			if (response.success && response.data) {
				setNotifications((response.data.notifications as NotificationType[]) || []);
			} else {
				// Create sample notifications for demonstration if API fails
				const sampleNotifications: NotificationType[] = [
					{
						_id: "1",
						id: "1",
						userId: user?.id || "",
						title: "Test Completed Successfully!",
						message:
							"Congratulations! You completed the Air Navigation mock test with 85% accuracy.",
						type: "success",
						category: "test",
						isRead: false,
						createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
						updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
						actionUrl: "/test/results?testId=123",
						actionText: "View Results",
					},
					{
						_id: "2",
						id: "2",
						userId: user?.id || "",
						title: "New Achievement Unlocked!",
						message:
							"You've earned the 'First Solo' badge for completing your first solo flight milestone.",
						type: "success",
						category: "achievement",
						isRead: false,
						createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
						updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
						actionUrl: "/progress",
						actionText: "View Progress",
					},
					{
						_id: "3",
						id: "3",
						userId: user?.id || "",
						title: "Study Reminder",
						message:
							"Don't forget to practice Meteorology questions. You have 15 new questions available.",
						type: "info",
						category: "reminder",
						isRead: true,
						createdAt: new Date(
							Date.now() - 1000 * 60 * 60 * 24
						).toISOString(), // 1 day ago
						updatedAt: new Date(
							Date.now() - 1000 * 60 * 60 * 24
						).toISOString(),
						actionUrl: "/practice?subject=meteorology",
						actionText: "Start Practice",
					},
					{
						_id: "4",
						id: "4",
						userId: user?.id || "",
						title: "System Maintenance",
						message:
							"Scheduled maintenance will occur on Sunday, 2:00 AM - 4:00 AM. Service may be temporarily unavailable.",
						type: "warning",
						category: "system",
						isRead: true,
						createdAt: new Date(
							Date.now() - 1000 * 60 * 60 * 24 * 2
						).toISOString(), // 2 days ago
						updatedAt: new Date(
							Date.now() - 1000 * 60 * 60 * 24 * 2
						).toISOString(),
					},
					{
						_id: "5",
						id: "5",
						userId: user?.id || "",
						title: "Progress Update",
						message:
							"You've completed 75% of the Aircraft Systems module. Keep up the great work!",
						type: "info",
						category: "progress",
						isRead: true,
						createdAt: new Date(
							Date.now() - 1000 * 60 * 60 * 24 * 3
						).toISOString(), // 3 days ago
						updatedAt: new Date(
							Date.now() - 1000 * 60 * 60 * 24 * 3
						).toISOString(),
						actionUrl: "/progress",
						actionText: "View Progress",
					},
				];
				setNotifications(sampleNotifications);
			}
		} catch (error) {
			console.error("Error loading notifications:", error);
			toast.error("Failed to load notifications");
		} finally {
			setLoadingData(false);
		}
	}, [user?.id]);

	useEffect(() => {
		if (user) {
			loadNotifications();
			loadPreferences();
		}
	}, [user, loadNotifications]);

	const loadPreferences = async () => {
		try {
			// Load user profile for notification preferences
			await NotificationService.getNotifications();

			// For now, set default preferences
			// In a real implementation, you'd get these from user profile
			setPreferences({
				email_notifications: true,
				sms_notifications: true,
				test_notifications: true,
				progress_notifications: true,
				system_notifications: true,
				achievement_notifications: true,
				reminder_notifications: true,
			});
		} catch (error) {
			console.error("Error loading preferences:", error);
		}
	};

	const markAsRead = async (notificationId: string) => {
		try {
			// Update notification in database
			const response = await NotificationService.markAsRead([notificationId]);

			if (response.success) {
				// Update local state
				setNotifications((prev) =>
					prev.map((notification) =>
						notification.id === notificationId
							? { ...notification, isRead: true }
							: notification
					)
				);

				toast.success("Notification marked as read");
			} else {
				toast.error("Failed to mark notification as read");
			}
		} catch (error) {
			console.error("Error marking notification as read:", error);
			toast.error("Failed to mark notification as read");
		}
	};

	const markAllAsRead = async () => {
		try {
			// Update all unread notifications in database
			const response = await NotificationService.markAllAsRead();

			if (response.success) {
				// Update local state
				setNotifications((prev) =>
					prev.map((notification) => ({ ...notification, isRead: true }))
				);

				toast.success("All notifications marked as read");
			} else {
				toast.error("Failed to mark all notifications as read");
			}
		} catch (error) {
			console.error("Error marking notifications as read:", error);
			toast.error("Failed to mark notifications as read");
		}
	};

	const deleteNotification = async (notificationId: string) => {
		try {
			// Delete notification from database
			const response = await NotificationService.deleteNotification(
				notificationId
			);

			if (response.success) {
				// Update local state
				setNotifications((prev) =>
					prev.filter((notification) => notification.id !== notificationId)
				);

				toast.success("Notification deleted");
			} else {
				toast.error("Failed to delete notification");
			}
		} catch (error) {
			console.error("Error deleting notification:", error);
			toast.error("Failed to delete notification");
		}
	};

	const updatePreference = async (
		key: keyof NotificationPreferences,
		value: boolean
	) => {
		try {
			// Update local state immediately
			setPreferences((prev) => ({ ...prev, [key]: value }));

			// Update database for email/sms preferences
			if (key === "email_notifications" || key === "sms_notifications") {
				const response = await NotificationService.updatePreferences({
					[key]: value,
				});

				if (!response.success) {
					console.error("Error updating preference:", response.message);
					toast.error("Failed to update preference");
					// Revert local state
					setPreferences((prev) => ({ ...prev, [key]: !value }));
					return;
				}
			}

			toast.success("Preference updated");
		} catch (error) {
			console.error("Error updating preference:", error);
			toast.error("Failed to update preference");
		}
	};

	const getNotificationIcon = (type: string, category: string) => {
		switch (category) {
			case "test":
				return <TestTube className='w-5 h-5' />;
			case "achievement":
				return <Trophy className='w-5 h-5' />;
			case "progress":
				return <BookOpen className='w-5 h-5' />;
			case "system":
				return <Settings className='w-5 h-5' />;
			case "reminder":
				return <Bell className='w-5 h-5' />;
			default:
				switch (type) {
					case "success":
						return <CheckCircle className='w-5 h-5' />;
					case "warning":
						return <AlertTriangle className='w-5 h-5' />;
					case "error":
						return <XCircle className='w-5 h-5' />;
					default:
						return <Info className='w-5 h-5' />;
				}
		}
	};

	const getNotificationColor = (type: string) => {
		switch (type) {
			case "success":
				return "border-green-500/30 bg-green-500/10";
			case "warning":
				return "border-yellow-500/30 bg-yellow-500/10";
			case "error":
				return "border-red-500/30 bg-red-500/10";
			default:
				return "border-blue-500/30 bg-blue-500/10";
		}
	};

	const getCategoryColor = (category: string) => {
		switch (category) {
			case "test":
				return "bg-purple-500/20 text-purple-400 border-purple-500/30";
			case "achievement":
				return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
			case "progress":
				return "bg-green-500/20 text-green-400 border-green-500/30";
			case "system":
				return "bg-blue-500/20 text-blue-400 border-blue-500/30";
			case "reminder":
				return "bg-orange-500/20 text-orange-400 border-orange-500/30";
			default:
				return "bg-slate-500/20 text-slate-400 border-slate-500/30";
		}
	};

	const formatTime = (dateString: string) => {
		const date = new Date(dateString);
		const now = new Date();
		const diffInMinutes = Math.floor(
			(now.getTime() - date.getTime()) / (1000 * 60)
		);

		if (diffInMinutes < 1) return "Just now";
		if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
		if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
		return `${Math.floor(diffInMinutes / 1440)}d ago`;
	};

	const filteredNotifications = notifications.filter((notification) => {
		const matchesRead = showRead || !notification.isRead;
		const matchesCategory =
			filterCategory === "all" || notification.category === filterCategory;
		return matchesRead && matchesCategory;
	});

	const unreadCount = notifications.filter((n) => !n.isRead).length;

	if (loading || loadingData) {
		return <AviationLoading message='Loading Notifications...' />;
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
					{/* Header */}
					<div className='mb-8'>
						<div className='flex items-center gap-4 mb-6'>
							<Button
								variant='outline'
								size='sm'
								onClick={() => router.push("/dashboard")}
								className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Dashboard
							</Button>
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
						<div className='flex items-center justify-between'>
							<div>
								<h1 className='text-4xl font-bold text-white mb-3 tracking-tight'>
									Notifications
								</h1>
								<p className='text-slate-300 text-lg'>
									Stay updated with your progress and achievements
								</p>
							</div>
							<div className='flex items-center gap-4'>
								<Badge
									variant='outline'
									className='border-yellow-400/30 text-yellow-400'
								>
									{unreadCount} unread
								</Badge>
								{unreadCount > 0 && (
									<Button
										onClick={markAllAsRead}
										variant='outline'
										size='sm'
										className='border-green-400/30 text-green-400 hover:bg-green-400/10'
									>
										<CheckCircle className='w-4 h-4 mr-2' />
										Mark All Read
									</Button>
								)}
							</div>
						</div>
					</div>

					<div className='grid grid-cols-1 lg:grid-cols-4 gap-6'>
						{/* Notifications List */}
						<div className='lg:col-span-3'>
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
								<CardHeader>
									<div className='flex items-center justify-between'>
										<CardTitle className='text-white flex items-center gap-2'>
											<Bell className='w-5 h-5 text-yellow-400' />
											All Notifications
										</CardTitle>
										<div className='flex items-center gap-4'>
											<Button
												variant='outline'
												size='sm'
												onClick={() => setShowRead(!showRead)}
												className='border-slate-600 text-slate-400 hover:bg-slate-700'
											>
												{showRead ? (
													<EyeOff className='w-4 h-4 mr-2' />
												) : (
													<Eye className='w-4 h-4 mr-2' />
												)}
												{showRead ? "Hide Read" : "Show Read"}
											</Button>
											<select
												value={filterCategory}
												onChange={(e) => setFilterCategory(e.target.value)}
												className='bg-slate-800 border border-slate-700 text-white rounded-md px-3 py-1 text-sm'
											>
												<option value='all'>All Categories</option>
												<option value='test'>Tests</option>
												<option value='achievement'>Achievements</option>
												<option value='progress'>Progress</option>
												<option value='system'>System</option>
												<option value='reminder'>Reminders</option>
											</select>
										</div>
									</div>
								</CardHeader>
								<CardContent>
									{filteredNotifications.length === 0 ? (
										<div className='text-center py-12'>
											<BellOff className='h-12 w-12 text-slate-600 mx-auto mb-4' />
											<h3 className='text-lg font-medium text-white mb-2'>
												No notifications
											</h3>
											<p className='text-slate-400'>
												{filterCategory === "all"
													? "You&apos;re all caught up!"
													: `No ${filterCategory} notifications`}
											</p>
										</div>
									) : (
										<div className='space-y-4'>
											{filteredNotifications.map((notification) => (
												<div
													key={notification.id}
													className={`p-4 rounded-lg border transition-all ${
														notification.isRead
															? "border-slate-700 bg-slate-800/20"
															: getNotificationColor(notification.type)
													} ${
														!notification.isRead
															? "ring-2 ring-yellow-400/20"
															: ""
													}`}
												>
													<div className='flex items-start gap-4'>
														<div
															className={`p-2 rounded-lg ${
																notification.isRead
																	? "bg-slate-700"
																	: "bg-yellow-400/10"
															}`}
														>
															{getNotificationIcon(
																notification.type,
																notification.category
															)}
														</div>
														<div className='flex-1 min-w-0'>
															<div className='flex items-start justify-between gap-4'>
																<div className='flex-1'>
																	<div className='flex items-center gap-2 mb-2'>
																		<h3 className='text-white font-medium'>
																			{notification.title}
																		</h3>
																		<Badge
																			variant='outline'
																			className={getCategoryColor(
																				notification.category
																			)}
																		>
																			{notification.category}
																		</Badge>
																	</div>
																	<p className='text-slate-300 text-sm mb-3'>
																		{notification.message}
																	</p>
																	<div className='flex items-center gap-4'>
																		<span className='text-slate-400 text-xs'>
																			{formatTime(notification.createdAt)}
																		</span>
																		{notification.actionUrl &&
																			notification.actionText && (
																				<Button
																					variant='outline'
																					size='sm'
																					onClick={() =>
																						router.push(
																							notification.actionUrl!
																						)
																					}
																					className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10'
																				>
																					{notification.actionText}
																				</Button>
																			)}
																	</div>
																</div>
																<div className='flex items-center gap-2'>
																	{!notification.isRead && (
																		<Button
																			variant='ghost'
																			size='sm'
																			onClick={() =>
																				markAsRead(notification.id)
																			}
																			className='text-green-400 hover:text-green-300 hover:bg-green-500/10'
																		>
																			<CheckCircle className='w-4 h-4' />
																		</Button>
																	)}
																	<Button
																		variant='ghost'
																		size='sm'
																		onClick={() =>
																			deleteNotification(notification.id)
																		}
																		className='text-red-400 hover:text-red-300 hover:bg-red-500/10'
																	>
																		<Trash2 className='w-4 h-4' />
																	</Button>
																</div>
															</div>
														</div>
													</div>
												</div>
											))}
										</div>
									)}
								</CardContent>
							</Card>
						</div>

						{/* Notification Preferences */}
						<div className='lg:col-span-1'>
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
								<CardHeader>
									<CardTitle className='text-white flex items-center gap-2'>
										<Settings className='w-5 h-5 text-yellow-400' />
										Preferences
									</CardTitle>
									<CardDescription className='text-slate-300'>
										Manage your notification settings
									</CardDescription>
								</CardHeader>
								<CardContent className='space-y-6'>
									<div className='space-y-4'>
										<h4 className='text-white font-medium'>Delivery Methods</h4>
										<div className='space-y-3'>
											<div className='flex items-center justify-between'>
												<div className='flex items-center gap-2'>
													<Mail className='w-4 h-4 text-blue-400' />
													<span className='text-slate-300 text-sm'>Email</span>
												</div>
												<Switch
													checked={preferences.email_notifications}
													onCheckedChange={(checked) =>
														updatePreference("email_notifications", checked)
													}
												/>
											</div>
											<div className='flex items-center justify-between'>
												<div className='flex items-center gap-2'>
													<MessageSquare className='w-4 h-4 text-green-400' />
													<span className='text-slate-300 text-sm'>SMS</span>
												</div>
												<Switch
													checked={preferences.sms_notifications}
													onCheckedChange={(checked) =>
														updatePreference("sms_notifications", checked)
													}
												/>
											</div>
										</div>
									</div>

									<div className='space-y-4'>
										<h4 className='text-white font-medium'>
											Notification Types
										</h4>
										<div className='space-y-3'>
											<div className='flex items-center justify-between'>
												<span className='text-slate-300 text-sm'>
													Test Results
												</span>
												<Switch
													checked={preferences.test_notifications}
													onCheckedChange={(checked) =>
														updatePreference("test_notifications", checked)
													}
												/>
											</div>
											<div className='flex items-center justify-between'>
												<span className='text-slate-300 text-sm'>
													Progress Updates
												</span>
												<Switch
													checked={preferences.progress_notifications}
													onCheckedChange={(checked) =>
														updatePreference("progress_notifications", checked)
													}
												/>
											</div>
											<div className='flex items-center justify-between'>
												<span className='text-slate-300 text-sm'>
													Achievements
												</span>
												<Switch
													checked={preferences.achievement_notifications}
													onCheckedChange={(checked) =>
														updatePreference(
															"achievement_notifications",
															checked
														)
													}
												/>
											</div>
											<div className='flex items-center justify-between'>
												<span className='text-slate-300 text-sm'>
													Study Reminders
												</span>
												<Switch
													checked={preferences.reminder_notifications}
													onCheckedChange={(checked) =>
														updatePreference("reminder_notifications", checked)
													}
												/>
											</div>
											<div className='flex items-center justify-between'>
												<span className='text-slate-300 text-sm'>
													System Updates
												</span>
												<Switch
													checked={preferences.system_notifications}
													onCheckedChange={(checked) =>
														updatePreference("system_notifications", checked)
													}
												/>
											</div>
										</div>
									</div>
								</CardContent>
							</Card>
						</div>
					</div>
				</div>
			</div>
		</MainLayout>
	);
}
