"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import type { User as UserType } from "@/lib/api-types";
import { useEffect, useState, useRef, useCallback, memo, useMemo } from "react";
import { MainLayout } from "@/components/layout/main-layout";
// import { AviationLoading } from "@/components/ui/aviation-loading";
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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	User,
	Mail,
	Phone,
	MapPin,
	Save,
	ArrowLeft,
	Home,
	Lock,
	Bell,
	Shield,
	CheckCircle,
	AlertCircle,
	Camera,
} from "lucide-react";
import { toast } from "sonner";
// Removed Supabase import - using mock auth context

// Extended User type for profile page with additional optional properties
type ExtendedUser = UserType & {
	phoneNumber?: string;
	address?: string;
	computerNumber?: string;
	locale?: string;
	phone_verified?: boolean;
};

interface ProfileForm {
	fullName: string;
	phoneNumber?: string;
	address?: string;
	computerNumber?: string;
	locale: string;
	emailNotifications: boolean;
	smsNotifications: boolean;
	avatar: string;
}

interface PasswordForm {
	newPassword: string;
	confirmPassword: string;
}

function ProfilePage() {
	const { user, profile, loading, updateProfile, refreshProfile } = useAuth();
	const router = useRouter();
	const [saving, setSaving] = useState(false);
	const [showChangePassword, setShowChangePassword] = useState(false);
	const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
	const [passwordForm, setPasswordForm] = useState<PasswordForm>({
		newPassword: "",
		confirmPassword: "",
	});
	const [changingPassword, setChangingPassword] = useState(false);
	const [uploadingImage, setUploadingImage] = useState(false);
	const [imagePreview, setImagePreview] = useState<string | null>(null);
	const [formData, setFormData] = useState<ProfileForm>({
		fullName: "",
		phoneNumber: "",
		address: "",
		computerNumber: "",
		locale: "en",
		emailNotifications: true,
		smsNotifications: true,
		avatar: "",
	});
	const formInitialized = useRef(false);

	// Debounced input handlers to reduce state updates
	const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

	const debouncedSetFormData = useCallback(
		(updater: (prev: ProfileForm) => ProfileForm) => {
			if (debounceRef.current) {
				clearTimeout(debounceRef.current);
			}
			debounceRef.current = setTimeout(() => {
				setFormData(updater);
			}, 150); // Increased to 150ms for better performance
		},
		[]
	);

	const handleFullNameChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const value = e.target.value;
			// Only update if value actually changed
			setFormData((prev) => {
				if (prev.fullName === value) return prev;
				return { ...prev, fullName: value };
			});
			// Debounce the actual state update
			debouncedSetFormData((prev) => ({ ...prev, fullName: value }));
		},
		[debouncedSetFormData]
	);

	const handleLocaleChange = useCallback(
		(e: React.ChangeEvent<HTMLSelectElement>) => {
			const value = e.target.value;
			setFormData((prev) => {
				if (prev.locale === value) return prev;
				return { ...prev, locale: value };
			});
			debouncedSetFormData((prev) => ({ ...prev, locale: value }));
		},
		[debouncedSetFormData]
	);

	const handlePhoneNumberChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const value = e.target.value;
			setFormData((prev) => {
				if (prev.phoneNumber === value) return prev;
				return { ...prev, phoneNumber: value };
			});
			debouncedSetFormData((prev) => ({ ...prev, phoneNumber: value }));
		},
		[debouncedSetFormData]
	);

	const handleAddressChange = useCallback(
		(e: React.ChangeEvent<HTMLTextAreaElement>) => {
			const value = e.target.value;
			setFormData((prev) => {
				if (prev.address === value) return prev;
				return { ...prev, address: value };
			});
			debouncedSetFormData((prev) => ({ ...prev, address: value }));
		},
		[debouncedSetFormData]
	);

	const handleComputerNumberChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const value = e.target.value;
			setFormData((prev) => {
				if (prev.computerNumber === value) return prev;
				return { ...prev, computerNumber: value };
			});
			debouncedSetFormData((prev) => ({ ...prev, computerNumber: value }));
		},
		[debouncedSetFormData]
	);

	const handleEmailNotificationsChange = useCallback((checked: boolean) => {
		setFormData((prev) => ({ ...prev, emailNotifications: checked }));
	}, []);

	const handleSmsNotificationsChange = useCallback((checked: boolean) => {
		setFormData((prev) => ({ ...prev, smsNotifications: checked }));
	}, []);

	const handleNewPasswordChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }));
		},
		[]
	);

	const handleConfirmPasswordChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }));
		},
		[]
	);

	// Image upload handlers
	const handleImageUpload = useCallback(
		async (file: File) => {
			if (!user) return;

			setUploadingImage(true);

			// Add timeout to prevent hanging
			const uploadTimeout = setTimeout(() => {
				setUploadingImage(false);
				toast.error("Image upload timed out. Please try again.");
			}, 30000); // 30 second timeout

			try {
				// Mock image upload - create a data URL for preview
				const reader = new FileReader();
				reader.onload = async () => {
					// Update the profile with the new avatar URL
					const result = await updateProfile({
						avatar: reader.result as string
					});

					if (result.error) {
						throw new Error(
							typeof result.error === "string"
								? result.error
								: result.error.message
						);
					}
					toast.success("Profile picture updated successfully!");
					setImagePreview(null);
				};
				reader.readAsDataURL(file);
			} catch (error) {
				console.error("Error uploading image:", error);
				toast.error(
					`Failed to upload image: ${
						error instanceof Error ? error.message : "Unknown error"
					}`
				);
			} finally {
				clearTimeout(uploadTimeout);
				setUploadingImage(false);
			}
		},
		[user, updateProfile]
	);

	const handleImageSelect = useCallback(
		(event: React.ChangeEvent<HTMLInputElement>) => {
			const file = event.target.files?.[0];
			if (!file) return;

			// Validate file type
			if (!file.type.startsWith("image/")) {
				toast.error("Please select a valid image file");
				return;
			}

			// Validate file size (max 5MB)
			if (file.size > 5 * 1024 * 1024) {
				toast.error("Image size must be less than 5MB");
				return;
			}

			// Create preview
			const reader = new FileReader();
			reader.onload = (e) => {
				setImagePreview(e.target?.result as string);
			};
			reader.readAsDataURL(file);

			// Upload the image
			handleImageUpload(file);
		},
		[handleImageUpload]
	);

	const handleImageClick = useCallback(() => {
		const input = document.createElement("input");
		input.type = "file";
		input.accept = "image/*";
		input.onchange = (e) =>
			handleImageSelect(e as unknown as React.ChangeEvent<HTMLInputElement>);
		input.click();
	}, [handleImageSelect]);

	// Computed avatar URL
	// const avatarUrl = useMemo(() => {
	// 	const url = imagePreview || profile?.avatar || user?.avatar;
	// 	return url || null;
	// }, [imagePreview, profile?.avatar, user?.avatar]);

	// Computed display name
	const displayName = useMemo(() => {
		return (
			formData.fullName ||
			profile?.fullName ||
			user?.fullName ||
			user?.email?.split("@")[0] ||
			"User"
		);
	}, [formData.fullName, profile?.fullName, user?.fullName, user?.email]);

	// Computed initials
	const initials = useMemo(() => {
		if (displayName === "User") return "U";
		return displayName
			.split(" ")
			.map((n: string) => n[0])
			.join("")
			.toUpperCase()
			.slice(0, 2);
	}, [displayName]);

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	// Force profile refresh on mount if needed
	useEffect(() => {
		// Force refresh profile if user exists but no profile
		if (user && !loading && !profile) {
			refreshProfile();
		}
	}, [user, profile, loading, refreshProfile]);

	useEffect(() => {
		if (profile) {
			// Update form data whenever profile changes (including after saves)
			// Type assertion for extended profile properties that may not be in base User type
			const profileWithExtras = profile as ExtendedUser;
			const newFormData = {
				fullName: profile.fullName || "",
				phoneNumber: profileWithExtras.phoneNumber || "",
				address: profileWithExtras.address || "",
				computerNumber: profileWithExtras.computerNumber || "",
				locale: profileWithExtras.locale || "en",
				emailNotifications: profile.preferences?.notifications?.email ?? true,
				smsNotifications:
					profile.preferences?.notifications?.testReminders ?? true,
				avatar: profile.avatar || "",
			};
			setFormData(newFormData);
			setHasUnsavedChanges(false); // Reset unsaved changes when profile updates
			formInitialized.current = true;
		}
	}, [profile]);

	// Track unsaved changes
	useEffect(() => {
		if (profile && formInitialized.current) {
			// Type assertion for extended profile properties that may not be in base User type
			const profileWithExtras = profile as ExtendedUser;
			const hasChanges =
				formData.fullName !== (profile.fullName || "") ||
				formData.phoneNumber !== (profileWithExtras.phoneNumber || "") ||
				formData.address !== (profileWithExtras.address || "") ||
				formData.computerNumber !== (profileWithExtras.computerNumber || "") ||
				formData.locale !== (profileWithExtras.locale || "en") ||
				formData.emailNotifications !==
					(profile.preferences?.notifications?.email ?? true) ||
				formData.smsNotifications !==
					(profile.preferences?.notifications?.testReminders ?? true) ||
				formData.avatar !== (profile.avatar || "");
			setHasUnsavedChanges(hasChanges);
		}
	}, [formData, profile]);

	// Cleanup debounce timeout on unmount
	useEffect(() => {
		return () => {
			if (debounceRef.current) {
				clearTimeout(debounceRef.current);
			}
		};
	}, []);

	const handleSave = async () => {
		if (!user) return;

		setSaving(true);
		try {
			const updateData = {
				fullName: formData.fullName,
				avatar: formData.avatar,
				preferences: {
					notifications: {
						email: formData.emailNotifications,
						testReminders: formData.smsNotifications,
						results: true, // Keep existing value
					},
					testSettings: {
						defaultTimeLimit: 30, // Keep existing value
						showExplanations: true, // Keep existing value
						autoSubmit: false, // Keep existing value
					},
				},
			};

			console.log("Updating profile with data:", updateData);
			const result = await updateProfile(
				updateData as {
					fullName: string;
					avatar: string;
					preferences: {
						notifications: {
							email: boolean;
							testReminders: boolean;
							results: boolean;
						};
						testSettings: {
							defaultTimeLimit: number;
							showExplanations: boolean;
							autoSubmit: boolean;
						};
					};
				}
			);

			if (result.error) {
				console.error("Update error:", result.error);
				throw new Error(
					typeof result.error === "string"
						? result.error
						: JSON.stringify(result.error)
				);
			}

			console.log("Profile updated successfully:", result.data);
			toast.success(
				"Profile updated successfully! Your changes have been saved.",
				{
					duration: 3000,
				}
			);

			// The form will automatically update with new data when the profile context updates
		} catch (error) {
			console.error("Error updating profile:", error);
			toast.error(
				`Failed to update profile: ${
					error instanceof Error ? error.message : "Unknown error"
				}`
			);
		} finally {
			setSaving(false);
		}
	};

	const handleChangePassword = async () => {
		if (!user) return;

		// Validate new password
		if (!passwordForm.newPassword) {
			toast.error("Please enter a new password!");
			return;
		}

		if (passwordForm.newPassword !== passwordForm.confirmPassword) {
			toast.error("New passwords don&apos;t match!");
			return;
		}

		if (passwordForm.newPassword.length < 6) {
			toast.error("New password must be at least 6 characters long!");
			return;
		}

		setChangingPassword(true);

		// Add timeout to prevent hanging
		// const timeoutPromise = new Promise((_, reject) => {
		// 	setTimeout(() => reject(new Error("Password change timed out")), 10000); // 10 second timeout
		// });

		try {
			// Mock password change - simulate API call
			await new Promise((resolve) => setTimeout(resolve, 1000));

			setPasswordForm({
				newPassword: "",
				confirmPassword: "",
			});
			setShowChangePassword(false);
			toast.success("Password changed successfully!");
		} catch (error) {
			console.error("Error changing password:", error);
			toast.error(
				`Failed to change password: ${
					error instanceof Error ? error.message : "Unknown error"
				}`
			);
		} finally {
			setChangingPassword(false);
		}
	};

	if (loading) {
		return null;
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
						<h1 className='text-4xl font-bold text-white mb-3 tracking-tight'>
							Profile Settings
						</h1>
						<p className='text-slate-300 text-lg'>
							Manage your account information and preferences
						</p>
					</div>

					<div className='grid grid-cols-1 lg:grid-cols-3 gap-8'>
						{/* Profile Overview */}
						<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
							<CardHeader>
								<CardTitle className='text-white flex items-center gap-2'>
									<div className='w-8 h-8 rounded-lg bg-yellow-400/10 flex items-center justify-center mr-1'>
										<User className='h-4 w-4 text-yellow-400' />
									</div>
									Profile Overview
								</CardTitle>
								<CardDescription className='text-slate-300'>
									Your account status and verification
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-6'>
								{/* Profile Picture */}
								<div className='flex flex-col items-center space-y-4'>
									<div className='relative'>
										<Avatar className='w-24 h-24 border-4 border-yellow-400/20'>
											<AvatarImage
												src={
													imagePreview ||
													profile?.avatar ||
													user?.avatar ||
													undefined
												}
												alt={displayName}
												className='object-cover'
											/>
											<AvatarFallback className='bg-gradient-to-br from-yellow-400 to-yellow-500 text-black text-2xl font-bold'>
												{initials}
											</AvatarFallback>
										</Avatar>
										<button
											onClick={handleImageClick}
											disabled={uploadingImage}
											title='Change profile picture'
											className='absolute bottom-0 right-0 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-black hover:bg-yellow-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
										>
											{uploadingImage ? (
												<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-black'></div>
											) : (
												<Camera className='w-4 h-4' />
											)}
										</button>
									</div>
									<div className='text-center'>
										<p className='text-white font-medium'>{displayName}</p>
										<p className='text-slate-400 text-sm'>{user.email}</p>
										{uploadingImage && (
											<p className='text-yellow-400 text-xs mt-1'>
												Uploading...
											</p>
										)}
									</div>
								</div>

								{/* Verification Status */}
								<div className='space-y-3'>
									<h4 className='text-white font-medium flex items-center gap-2'>
										<Shield className='w-4 h-4 text-yellow-400' />
										Verification Status
									</h4>
									<div className='space-y-2'>
										<div className='flex items-center justify-between'>
											<span className='text-sm text-slate-300'>Email</span>
											<Badge
												variant={
													profile?.emailVerified ? "default" : "secondary"
												}
												className={
													profile?.emailVerified
														? "bg-green-500/20 text-green-400 border-green-500/30"
														: "bg-orange-500/20 text-orange-400 border-orange-500/30"
												}
											>
												{profile?.emailVerified ? (
													<CheckCircle className='w-3 h-3 mr-1' />
												) : (
													<AlertCircle className='w-3 h-3 mr-1' />
												)}
												{profile?.emailVerified ? "Verified" : "Unverified"}
											</Badge>
										</div>
										<div className='flex items-center justify-between'>
											<span className='text-sm text-slate-300'>Phone</span>
											<Badge
												variant={
													(profile as ExtendedUser)?.phone_verified ? "default" : "secondary"
												}
												className={
													(profile as ExtendedUser)?.phone_verified
														? "bg-green-500/20 text-green-400 border-green-500/30"
														: "bg-orange-500/20 text-orange-400 border-orange-500/30"
												}
											>
												{(profile as ExtendedUser)?.phone_verified ? (
													<CheckCircle className='w-3 h-3 mr-1' />
												) : (
													<AlertCircle className='w-3 h-3 mr-1' />
												)}
												{(profile as ExtendedUser)?.phone_verified ? "Verified" : "Unverified"}
											</Badge>
										</div>
										<div className='flex items-center justify-between'>
											<span className='text-sm text-slate-300'>
												Account Type
											</span>
											<Badge
												variant='default'
												className={`capitalize ${
													profile?.role === "admin"
														? "bg-red-500/20 text-red-400 border-red-500/30"
														: profile?.role === "instructor"
														? "bg-blue-500/20 text-blue-400 border-blue-500/30"
														: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
												}`}
											>
												<User className='w-3 h-3 mr-1' />
												{profile?.role || "student"}
											</Badge>
										</div>
									</div>
								</div>

								{/* Account Actions */}
								<div className='space-y-3'>
									<Button
										variant='outline'
										onClick={() => setShowChangePassword(!showChangePassword)}
										className='w-full border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
									>
										<Lock className='w-4 h-4 mr-2' />
										Change Password
									</Button>
								</div>
							</CardContent>
						</Card>

						{/* Profile Information */}
						<div className='lg:col-span-2 space-y-6'>
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
								<CardHeader>
									<CardTitle className='text-white'>
										Personal Information
									</CardTitle>
									<CardDescription className='text-slate-300'>
										Update your personal details and contact information
									</CardDescription>
								</CardHeader>
								<CardContent className='space-y-6'>
									{/* Full Name */}
									<div className='space-y-2'>
										<Label htmlFor='fullName' className='text-white'>
											Full Name
										</Label>
										<Input
											id='fullName'
											value={formData.fullName}
											onChange={handleFullNameChange}
											placeholder='Enter your full name'
											className='bg-black/40 border-yellow-400/30 text-white placeholder:text-slate-400'
										/>
									</div>

									{/* Email (Read-only) */}
									<div className='space-y-2'>
										<Label htmlFor='email' className='text-white'>
											Email Address
										</Label>
										<div className='relative'>
											<Input
												id='email'
												value={user.email || ""}
												disabled
												className='bg-black/20 border-slate-600 text-slate-400'
											/>
											<Mail className='absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500' />
										</div>
										<p className='text-xs text-slate-400'>
											Email cannot be changed. Contact support if needed.
										</p>
									</div>

									{/* Phone Number */}
									<div className='space-y-2'>
										<Label htmlFor='phoneNumber' className='text-white'>
											Phone Number
										</Label>
										<div className='relative'>
											<Input
												id='phoneNumber'
												value={formData.phoneNumber}
												onChange={handlePhoneNumberChange}
												placeholder='+91 XXXXX XXXXX'
												className='bg-black/40 border-yellow-400/30 text-white placeholder:text-slate-400'
											/>
											<Phone className='absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500' />
										</div>
										<p className='text-xs text-slate-400'>
											Phone verification will be available soon
										</p>
									</div>

									{/* Address */}
									<div className='space-y-2'>
										<Label htmlFor='address' className='text-white'>
											Address
										</Label>
										<div className='relative'>
											<Textarea
												id='address'
												value={formData.address}
												onChange={handleAddressChange}
												placeholder='Enter your full address'
												className='bg-black/40 border-yellow-400/30 text-white placeholder:text-slate-400 min-h-[100px]'
											/>
											<MapPin className='absolute right-3 top-3 w-4 h-4 text-slate-500' />
										</div>
									</div>

									{/* Computer Number */}
									<div className='space-y-2'>
										<Label htmlFor='computerNumber' className='text-white'>
											Computer Number (Roll No.)
										</Label>
										<Input
											id='computerNumber'
											value={formData.computerNumber}
											onChange={handleComputerNumberChange}
											placeholder='Enter your computer/roll number'
											className='bg-black/40 border-yellow-400/30 text-white placeholder:text-slate-400'
										/>
										<p className='text-xs text-slate-400'>
											Used for result tracking and verification
										</p>
									</div>

									{/* Language/Locale */}
									<div className='space-y-2'>
										<Label htmlFor='locale' className='text-white'>
											Language
										</Label>
										<select
											id='locale'
											value={formData.locale}
											onChange={handleLocaleChange}
											className='w-full bg-black/40 border border-yellow-400/30 text-white rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-400/50 focus:border-yellow-400/50'
										>
											<option value='en'>English</option>
											<option value='hi'>Hindi</option>
											<option value='es'>Spanish</option>
											<option value='fr'>French</option>
											<option value='de'>German</option>
										</select>
										<p className='text-xs text-slate-400'>
											Choose your preferred language for the interface
										</p>
									</div>
								</CardContent>
							</Card>

							{/* Notification Preferences */}
							<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/30 transition-all duration-300'>
								<CardHeader>
									<CardTitle className='text-white flex items-center gap-2'>
										<Bell className='w-5 h-5 text-yellow-400' />
										Notification Preferences
									</CardTitle>
									<CardDescription className='text-slate-300'>
										Choose how you want to receive updates and notifications
									</CardDescription>
								</CardHeader>
								<CardContent className='space-y-6'>
									<div className='flex items-center justify-between'>
										<div className='space-y-1'>
											<h4 className='text-white font-medium'>
												Email Notifications
											</h4>
											<p className='text-sm text-slate-400'>
												Receive updates about tests, results, and platform news
											</p>
										</div>
										<Switch
											checked={formData.emailNotifications}
											onCheckedChange={handleEmailNotificationsChange}
										/>
									</div>
									<div className='flex items-center justify-between'>
										<div className='space-y-1'>
											<h4 className='text-white font-medium'>
												SMS Notifications
											</h4>
											<p className='text-sm text-slate-400'>
												Get important alerts and reminders via SMS
											</p>
										</div>
										<Switch
											checked={formData.smsNotifications}
											onCheckedChange={handleSmsNotificationsChange}
										/>
									</div>
								</CardContent>
							</Card>

							{/* Change Password Form */}
							{showChangePassword && (
								<Card className='bg-black/60 backdrop-blur-md border-red-400/20 hover:border-red-400/30 transition-all duration-300'>
									<CardHeader>
										<CardTitle className='text-white flex items-center gap-2'>
											<Lock className='w-5 h-5 text-red-400' />
											Change Password
										</CardTitle>
										<CardDescription className='text-slate-300'>
											Update your account password for better security
										</CardDescription>
									</CardHeader>
									<CardContent>
										<form
											onSubmit={(e) => {
												e.preventDefault();
												handleChangePassword();
											}}
											className='space-y-4'
										>
											<div className='space-y-2'>
												<Label htmlFor='new_password' className='text-white'>
													New Password
												</Label>
												<Input
													id='new_password'
													name='new_password'
													type='password'
													value={passwordForm.newPassword}
													onChange={handleNewPasswordChange}
													placeholder='Enter new password'
													className='bg-black/40 border-red-400/30 text-white placeholder:text-slate-400'
													required
													autoComplete='new-password'
												/>
											</div>
											<div className='space-y-2'>
												<Label
													htmlFor='confirm_password'
													className='text-white'
												>
													Confirm New Password
												</Label>
												<Input
													id='confirm_password'
													name='confirm_password'
													type='password'
													value={passwordForm.confirmPassword}
													onChange={handleConfirmPasswordChange}
													placeholder='Confirm new password'
													className='bg-black/40 border-red-400/30 text-white placeholder:text-slate-400'
													required
													autoComplete='new-password'
												/>
											</div>
											<div className='flex gap-3 pt-4'>
												<Button
													type='button'
													variant='outline'
													onClick={() => {
														setShowChangePassword(false);
														setPasswordForm({
															newPassword: "",
															confirmPassword: "",
														});
													}}
													className='border-slate-600 text-slate-400 hover:bg-slate-700'
												>
													Cancel
												</Button>
												<Button
													type='submit'
													disabled={
														changingPassword ||
														!passwordForm.newPassword ||
														!passwordForm.confirmPassword
													}
													className='bg-red-500 text-white hover:bg-red-600 font-semibold'
												>
													{changingPassword ? (
														<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2'></div>
													) : (
														<Save className='w-4 h-4 mr-2' />
													)}
													{changingPassword ? "Changing..." : "Change Password"}
												</Button>
											</div>
										</form>
									</CardContent>
								</Card>
							)}

							{/* Save Button */}
							<div className='flex justify-end items-center gap-4'>
								{hasUnsavedChanges && !saving && (
									<span className='text-yellow-400 text-sm'>
										• You have unsaved changes
									</span>
								)}

								<Button
									onClick={handleSave}
									disabled={saving || !hasUnsavedChanges}
									className={`font-semibold px-8 transition-all ${
										hasUnsavedChanges
											? "bg-yellow-400 text-black hover:bg-yellow-500"
											: "bg-gray-600 text-gray-400 cursor-not-allowed"
									}`}
								>
									{saving ? (
										<div className='animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2'></div>
									) : (
										<Save className='w-4 h-4 mr-2' />
									)}
									{saving
										? "Saving..."
										: hasUnsavedChanges
										? "Save Changes"
										: "No Changes"}
								</Button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</MainLayout>
	);
}

export default memo(ProfilePage);
