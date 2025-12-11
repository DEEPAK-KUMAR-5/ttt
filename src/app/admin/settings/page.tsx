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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
	ArrowLeft,
	Save,
	Settings,
	Database,
	Bell,
	Shield,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import Link from "next/link";
import { AdminService } from "@/lib/api-service";

export default function SystemSettingsPage() {
	const [loading, setLoading] = useState(false);

	const [settings, setSettings] = useState({
		// General Settings
		site_name: "AltitudePrep",
		site_description: "Pilot Training Platform",
		maintenance_mode: false,

		// Test Settings
		max_questions_per_test: 100,
		default_test_duration: 60,
		allow_test_pause: true,

		// User Settings
		require_email_verification: true,
		allow_registration: true,
		max_login_attempts: 5,

		// Notification Settings
		email_notifications: true,
		sms_notifications: false,
		admin_alerts: true,
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		try {
			// Save each setting using API service
			for (const [key, value] of Object.entries(settings)) {
				if (value !== undefined && value !== null) {
					await AdminService.updateSystemSetting(key, value);
				}
			}

			toast.success("Settings saved successfully!");
		} catch (error) {
			console.error("Error saving settings:", error);
			toast.error("Failed to save settings");
		} finally {
			setLoading(false);
		}
	};

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='System Settings'
				description='Configure platform settings and preferences'
			>
				<div className='max-w-4xl'>
					{/* Header */}
					<div className='flex items-center gap-4 mb-6'>
						<Link href='/admin'>
							<Button
								variant='outline'
								size='sm'
								className='border-slate-600 text-slate-200 hover:bg-slate-700'
							>
								<ArrowLeft className='w-4 h-4 mr-2' />
								Back to Admin
							</Button>
						</Link>
					</div>

					<form onSubmit={handleSubmit} className='space-y-6'>
						{/* General Settings */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<Settings className='w-5 h-5' />
									General Settings
								</CardTitle>
								<CardDescription className='text-slate-400'>
									Basic platform configuration
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
									<div>
										<Label htmlFor='site_name' className='text-slate-200'>
											Site Name
										</Label>
										<Input
											id='site_name'
											value={settings.site_name}
											onChange={(e) =>
												setSettings((prev) => ({
													...prev,
													site_name: e.target.value,
												}))
											}
											className='mt-2 bg-slate-700/50 border-slate-600 text-white'
										/>
									</div>
									<div>
										<Label
											htmlFor='maintenance_mode'
											className='text-slate-200'
										>
											Maintenance Mode
										</Label>
										<div className='flex items-center space-x-2 mt-2'>
											<Switch
												id='maintenance_mode'
												checked={settings.maintenance_mode}
												onCheckedChange={(checked) =>
													setSettings((prev) => ({
														...prev,
														maintenance_mode: checked,
													}))
												}
											/>
											<Label
												htmlFor='maintenance_mode'
												className='text-slate-300'
											>
												{settings.maintenance_mode ? "Enabled" : "Disabled"}
											</Label>
										</div>
									</div>
								</div>
								<div>
									<Label htmlFor='site_description' className='text-slate-200'>
										Site Description
									</Label>
									<Textarea
										id='site_description'
										value={settings.site_description}
										onChange={(e) =>
											setSettings((prev) => ({
												...prev,
												site_description: e.target.value,
											}))
										}
										className='mt-2 bg-slate-700/50 border-slate-600 text-white'
									/>
								</div>
							</CardContent>
						</Card>

						{/* Test Settings */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<Database className='w-5 h-5' />
									Test Configuration
								</CardTitle>
								<CardDescription className='text-slate-400'>
									Configure test-related settings
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
									<div>
										<Label htmlFor='max_questions' className='text-slate-200'>
											Max Questions per Test
										</Label>
										<Input
											id='max_questions'
											type='number'
											value={settings.max_questions_per_test}
											onChange={(e) =>
												setSettings((prev) => ({
													...prev,
													max_questions_per_test: parseInt(e.target.value) || 0,
												}))
											}
											className='mt-2 bg-slate-700/50 border-slate-600 text-white'
										/>
									</div>
									<div>
										<Label
											htmlFor='default_duration'
											className='text-slate-200'
										>
											Default Test Duration (minutes)
										</Label>
										<Input
											id='default_duration'
											type='number'
											value={settings.default_test_duration}
											onChange={(e) =>
												setSettings((prev) => ({
													...prev,
													default_test_duration: parseInt(e.target.value) || 0,
												}))
											}
											className='mt-2 bg-slate-700/50 border-slate-600 text-white'
										/>
									</div>
									<div>
										<Label htmlFor='allow_pause' className='text-slate-200'>
											Allow Test Pause
										</Label>
										<div className='flex items-center space-x-2 mt-2'>
											<Switch
												id='allow_pause'
												checked={settings.allow_test_pause}
												onCheckedChange={(checked) =>
													setSettings((prev) => ({
														...prev,
														allow_test_pause: checked,
													}))
												}
											/>
											<Label htmlFor='allow_pause' className='text-slate-300'>
												{settings.allow_test_pause ? "Enabled" : "Disabled"}
											</Label>
										</div>
									</div>
								</div>
							</CardContent>
						</Card>

						{/* User Settings */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<Shield className='w-5 h-5' />
									User Settings
								</CardTitle>
								<CardDescription className='text-slate-400'>
									Configure user-related settings
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
									<div>
										<Label
											htmlFor='email_verification'
											className='text-slate-200'
										>
											Require Email Verification
										</Label>
										<div className='flex items-center space-x-2 mt-2'>
											<Switch
												id='email_verification'
												checked={settings.require_email_verification}
												onCheckedChange={(checked) =>
													setSettings((prev) => ({
														...prev,
														require_email_verification: checked,
													}))
												}
											/>
											<Label
												htmlFor='email_verification'
												className='text-slate-300'
											>
												{settings.require_email_verification
													? "Required"
													: "Optional"}
											</Label>
										</div>
									</div>
									<div>
										<Label
											htmlFor='allow_registration'
											className='text-slate-200'
										>
											Allow Registration
										</Label>
										<div className='flex items-center space-x-2 mt-2'>
											<Switch
												id='allow_registration'
												checked={settings.allow_registration}
												onCheckedChange={(checked) =>
													setSettings((prev) => ({
														...prev,
														allow_registration: checked,
													}))
												}
											/>
											<Label
												htmlFor='allow_registration'
												className='text-slate-300'
											>
												{settings.allow_registration ? "Enabled" : "Disabled"}
											</Label>
										</div>
									</div>
									<div>
										<Label
											htmlFor='max_login_attempts'
											className='text-slate-200'
										>
											Max Login Attempts
										</Label>
										<Input
											id='max_login_attempts'
											type='number'
											value={settings.max_login_attempts}
											onChange={(e) =>
												setSettings((prev) => ({
													...prev,
													max_login_attempts: parseInt(e.target.value) || 0,
												}))
											}
											className='mt-2 bg-slate-700/50 border-slate-600 text-white'
										/>
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Notification Settings */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<Bell className='w-5 h-5' />
									Notification Settings
								</CardTitle>
								<CardDescription className='text-slate-400'>
									Configure notification preferences
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
									<div>
										<Label
											htmlFor='email_notifications'
											className='text-slate-200'
										>
											Email Notifications
										</Label>
										<div className='flex items-center space-x-2 mt-2'>
											<Switch
												id='email_notifications'
												checked={settings.email_notifications}
												onCheckedChange={(checked) =>
													setSettings((prev) => ({
														...prev,
														email_notifications: checked,
													}))
												}
											/>
											<Label
												htmlFor='email_notifications'
												className='text-slate-300'
											>
												{settings.email_notifications ? "Enabled" : "Disabled"}
											</Label>
										</div>
									</div>
									<div>
										<Label
											htmlFor='sms_notifications'
											className='text-slate-200'
										>
											SMS Notifications
										</Label>
										<div className='flex items-center space-x-2 mt-2'>
											<Switch
												id='sms_notifications'
												checked={settings.sms_notifications}
												onCheckedChange={(checked) =>
													setSettings((prev) => ({
														...prev,
														sms_notifications: checked,
													}))
												}
											/>
											<Label
												htmlFor='sms_notifications'
												className='text-slate-300'
											>
												{settings.sms_notifications ? "Enabled" : "Disabled"}
											</Label>
										</div>
									</div>
									<div>
										<Label htmlFor='admin_alerts' className='text-slate-200'>
											Admin Alerts
										</Label>
										<div className='flex items-center space-x-2 mt-2'>
											<Switch
												id='admin_alerts'
												checked={settings.admin_alerts}
												onCheckedChange={(checked) =>
													setSettings((prev) => ({
														...prev,
														admin_alerts: checked,
													}))
												}
											/>
											<Label htmlFor='admin_alerts' className='text-slate-300'>
												{settings.admin_alerts ? "Enabled" : "Disabled"}
											</Label>
										</div>
									</div>
								</div>
							</CardContent>
						</Card>

						{/* Actions */}
						<div className='flex justify-end gap-4'>
							<Link href='/admin'>
								<Button
									variant='outline'
									className='border-slate-600 text-slate-200 hover:bg-slate-700'
								>
									Cancel
								</Button>
							</Link>
							<Button
								type='submit'
								disabled={loading}
								className='bg-blue-600 hover:bg-blue-700 text-white'
							>
								{loading ? (
									<>Saving...</>
								) : (
									<>
										<Save className='w-4 h-4 mr-2' />
										Save Settings
									</>
								)}
							</Button>
						</div>
					</form>
				</div>
			</AdminLayout>
		</MainLayout>
	);
}
