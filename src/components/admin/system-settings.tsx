"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { useAdminCheck } from "../../hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "../ui/select";
import {
	Settings,
	Save,
	RefreshCw,
	Loader2,
	AlertCircle,
	CheckCircle,
	XCircle,
	Database,
	Shield,
	Users,
	FileText,
	Clock,
	Bell,
	Globe,
	Lock,
} from "lucide-react";
import { AdminService } from "../../lib/api-service";
import type { SystemSettingData } from "../../lib/api-types";

interface SystemSettingsProps {
	className?: string;
	refreshInterval?: number;
}

interface SystemSetting {
	id: string;
	setting_key: string;
	setting_value: string;
	setting_type: "string" | "number" | "boolean" | "json";
	description: string;
	category: string;
	is_public: boolean;
	created_at: string;
	updated_at: string;
}

export function SystemSettings({
	className = "",
	refreshInterval = 60000,
}: SystemSettingsProps) {
	const { user } = useAuth();
	const { isAdmin, hasPermission, loading: adminLoading } = useAdminCheck();
	const [settings, setSettings] = useState<SystemSetting[]>([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState<string | null>(null);
	const [editedSettings, setEditedSettings] = useState<Record<string, unknown>>(
		{}
	);
	const [selectedCategory, setSelectedCategory] = useState<string>("all");

	const fetchSettings = async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await AdminService.getSystemSettings();

			if (response.success && response.data) {
				setSettings((response.data.settings as SystemSetting[]) || []);
				setEditedSettings({});
			} else {
				throw new Error("Failed to fetch settings");
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to fetch settings");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchSettings();
	}, []);

	useEffect(() => {
		const interval = setInterval(fetchSettings, refreshInterval);
		return () => clearInterval(interval);
	}, [refreshInterval]);

	const handleSettingChange = (key: string, value: unknown) => {
		setEditedSettings((prev) => ({
			...prev,
			[key]: value,
		}));
	};

	const handleSaveSettings = async () => {
		try {
			setSaving(true);
			setError(null);
			setSuccess(null);

			// Update each setting individually
			for (const [key, value] of Object.entries(editedSettings)) {
				await AdminService.updateSystemSetting(key, value);
			}

			setSuccess("Settings saved successfully");
			setEditedSettings({});
			await fetchSettings();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to save settings");
		} finally {
			setSaving(false);
		}
	};

	const getSettingValue = (setting: SystemSetting) => {
		const editedValue = editedSettings[setting.setting_key];
		if (editedValue !== undefined) {
			return editedValue;
		}

		switch (setting.setting_type) {
			case "boolean":
				return setting.setting_value === "true";
			case "number":
				return Number(setting.setting_value);
			case "json":
				try {
					return JSON.parse(setting.setting_value);
				} catch {
					return setting.setting_value;
				}
			default:
				return setting.setting_value;
		}
	};

	const renderSettingInput = (setting: SystemSetting) => {
		const value = getSettingValue(setting);

		switch (setting.setting_type) {
			case "boolean":
				return (
					<Switch
						checked={value as boolean}
						onCheckedChange={(checked) =>
							handleSettingChange(setting.setting_key, checked)
						}
					/>
				);
			case "number":
				return (
					<Input
						type='number'
						value={value as number}
						onChange={(e) =>
							handleSettingChange(setting.setting_key, Number(e.target.value))
						}
						className='w-32'
					/>
				);
			case "json":
				return (
					<Textarea
						value={
							typeof value === "object"
								? JSON.stringify(value, null, 2)
								: String(value)
						}
						onChange={(e) => {
							try {
								const parsed = JSON.parse(e.target.value);
								handleSettingChange(setting.setting_key, parsed);
							} catch {
								handleSettingChange(setting.setting_key, e.target.value);
							}
						}}
						rows={3}
						className='font-mono text-sm'
					/>
				);
			default:
				return (
					<Input
						value={value as string}
						onChange={(e) =>
							handleSettingChange(setting.setting_key, e.target.value)
						}
					/>
				);
		}
	};

	const getCategoryIcon = (category: string) => {
		switch (category) {
			case "database":
				return <Database className='h-4 w-4' />;
			case "security":
				return <Shield className='h-4 w-4' />;
			case "users":
				return <Users className='h-4 w-4' />;
			case "content":
				return <FileText className='h-4 w-4' />;
			case "notifications":
				return <Bell className='h-4 w-4' />;
			case "general":
				return <Globe className='h-4 w-4' />;
			default:
				return <Settings className='h-4 w-4' />;
		}
	};

	const categories = [
		"all",
		...Array.from(new Set(settings.map((s) => s.category))),
	];

	const filteredSettings =
		selectedCategory === "all"
			? settings
			: settings.filter((s) => s.category === selectedCategory);

	const hasChanges = Object.keys(editedSettings).length > 0;

	if (!hasPermission("manage_system_settings")) {
		return (
			<Alert variant='destructive' className={className}>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>
					You don&apos;t have permission to manage system settings.
				</AlertDescription>
			</Alert>
		);
	}

	if (adminLoading) {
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
					<h1 className='text-3xl font-bold'>System Settings</h1>
					<p className='text-muted-foreground'>
						Configure system-wide settings and preferences
					</p>
				</div>
				<div className='flex items-center gap-2'>
					{hasChanges && (
						<Badge variant='secondary' className='text-yellow-600'>
							Unsaved Changes
						</Badge>
					)}
					<Button
						variant='outline'
						size='sm'
						onClick={fetchSettings}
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

			{/* Category Filter */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Settings className='h-5 w-5' />
						Categories
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='flex flex-wrap gap-2'>
						{categories.map((category) => (
							<Button
								key={category}
								variant={selectedCategory === category ? "default" : "outline"}
								size='sm'
								onClick={() => setSelectedCategory(category)}
							>
								{category !== "all" && getCategoryIcon(category)}
								<span className='ml-1'>
									{category === "all" ? "All Categories" : category}
								</span>
							</Button>
						))}
					</div>
				</CardContent>
			</Card>

			{/* Settings */}
			{loading ? (
				<Card>
					<CardContent className='flex items-center justify-center p-12'>
						<Loader2 className='h-8 w-8 animate-spin' />
						<span className='ml-3'>Loading settings...</span>
					</CardContent>
				</Card>
			) : filteredSettings.length === 0 ? (
				<Card>
					<CardContent className='text-center py-12'>
						<Settings className='h-12 w-12 text-gray-400 mx-auto mb-4' />
						<p className='text-gray-600'>No settings found</p>
						<p className='text-sm text-muted-foreground'>
							Try selecting a different category
						</p>
					</CardContent>
				</Card>
			) : (
				<div className='space-y-4'>
					{filteredSettings.map((setting) => (
						<Card key={setting.id}>
							<CardHeader>
								<CardTitle className='flex items-center justify-between'>
									<div className='flex items-center gap-2'>
										{getCategoryIcon(setting.category)}
										<span>{setting.setting_key}</span>
										{!setting.is_public && (
											<Badge variant='outline' className='text-xs'>
												<Lock className='h-3 w-3 mr-1' />
												Private
											</Badge>
										)}
									</div>
									<Badge variant='outline' className='text-xs'>
										{setting.setting_type}
									</Badge>
								</CardTitle>
								{setting.description && (
									<p className='text-sm text-muted-foreground'>
										{setting.description}
									</p>
								)}
							</CardHeader>
							<CardContent>
								<div className='space-y-2'>
									<Label htmlFor={setting.setting_key}>Value</Label>
									{renderSettingInput(setting)}
									{editedSettings[setting.setting_key] !== undefined && (
										<div className='flex items-center gap-2 text-sm text-muted-foreground'>
											<Clock className='h-3 w-3' />
											Modified (not saved)
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}

			{/* Save Button */}
			{hasChanges && (
				<Card>
					<CardContent className='flex justify-end p-6'>
						<Button
							onClick={handleSaveSettings}
							disabled={saving}
							className='min-w-[120px]'
						>
							{saving ? (
								<>
									<Loader2 className='h-4 w-4 animate-spin mr-2' />
									Saving...
								</>
							) : (
								<>
									<Save className='h-4 w-4 mr-2' />
									Save Changes
								</>
							)}
						</Button>
					</CardContent>
				</Card>
			)}
		</div>
	);
}

// Compact version for smaller spaces
export function CompactSystemSettings({
	className = "",
}: Omit<SystemSettingsProps, "refreshInterval">) {
	const { user } = useAuth();
	const { isAdmin, hasPermission, loading: adminLoading } = useAdminCheck();
	const [settings, setSettings] = useState<SystemSetting[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchSettings = async () => {
			try {
				const response = await AdminService.getSystemSettings();

				if (response.success && response.data) {
					// Transform SystemSettingData to SystemSetting format
					const settingsArray = (response.data as { settings: SystemSettingData[] }).settings || [];
					const transformedSettings: SystemSetting[] = settingsArray.map((setting) => ({
						id: setting.id,
						setting_key: setting.key,
						setting_value: typeof setting.value === 'string' ? setting.value : JSON.stringify(setting.value),
						setting_type: setting.type === 'object' || setting.type === 'array' ? 'json' : setting.type as "string" | "number" | "boolean" | "json",
						description: setting.description,
						category: setting.category,
						is_public: (setting as { isPublic?: boolean; is_public?: boolean }).isPublic || (setting as { isPublic?: boolean; is_public?: boolean }).is_public || false,
						created_at: setting.createdAt,
						updated_at: setting.updatedAt,
					}));
					// Filter for public settings
					const publicSettings = transformedSettings.filter(
						(setting) => setting.is_public
					);
					setSettings(publicSettings);
				}
			} catch (err) {
				console.error("Failed to fetch settings:", err);
			} finally {
				setLoading(false);
			}
		};

		if (hasPermission("manage_system_settings")) {
			fetchSettings();
		}
	}, [hasPermission]);

	if (adminLoading || loading) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	if (!hasPermission("manage_system_settings")) {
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
				<h3 className='font-semibold'>System Settings</h3>
				<Settings className='h-4 w-4 text-muted-foreground' />
			</div>
			{settings.length === 0 ? (
				<div className='text-center py-4 text-gray-500'>
					<p className='text-sm'>No public settings</p>
				</div>
			) : (
				<div className='space-y-2'>
					{settings.slice(0, 5).map((setting) => (
						<div
							key={setting.id}
							className='flex items-center justify-between p-2 bg-muted rounded-lg'
						>
							<div className='flex items-center gap-2'>
								<Settings className='h-3 w-3 text-muted-foreground' />
								<span className='text-sm font-medium'>
									{setting.setting_key}
								</span>
							</div>
							<Badge variant='outline' className='text-xs'>
								{setting.setting_type}
							</Badge>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
