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
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, UserPlus } from "lucide-react";
import { useState } from "react";
import { AdminService } from "@/lib/api-service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CreateUserPage() {
	const router = useRouter();
	const [loading, setLoading] = useState(false);

	const [formData, setFormData] = useState({
		email: "",
		full_name: "",
		role: "student" as "student" | "instructor" | "admin",
		phone_number: "",
		computer_number: "",
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		// Validation
		if (!formData.email.trim()) {
			toast.error("Please enter an email address");
			return;
		}

		if (!formData.full_name.trim()) {
			toast.error("Please enter a full name");
			return;
		}

		// Basic email validation
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!emailRegex.test(formData.email)) {
			toast.error("Please enter a valid email address");
			return;
		}

		setLoading(true);

		try {
			// Create user using AdminService
			const result = await AdminService.createUser({
				email: formData.email.trim(),
				password: "temp_password_123", // Default password for new users
				fullName: formData.full_name.trim(),
				role: formData.role,
			});

			if (result.success) {
				toast.success("User created successfully!");
				router.push("/admin/users");
			} else {
				toast.error("Failed to create user");
			}
		} catch (error) {
			console.error("Error creating user:", error);
			toast.error("Failed to create user");
		} finally {
			setLoading(false);
		}
	};

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='Create User'
				description='Add a new user to the platform'
			>
				<div className='max-w-2xl'>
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
						{/* User Details */}
						<Card className='bg-slate-800/50 border-slate-700'>
							<CardHeader>
								<CardTitle className='text-white'>User Information</CardTitle>
								<CardDescription className='text-slate-400'>
									Enter the details for the new user account
								</CardDescription>
							</CardHeader>
							<CardContent className='space-y-4'>
								<div>
									<Label htmlFor='email' className='text-slate-200'>
										Email Address
									</Label>
									<Input
										id='email'
										type='email'
										placeholder='user@example.com'
										value={formData.email}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												email: e.target.value,
											}))
										}
										className='mt-2 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400'
										required
									/>
								</div>

								<div>
									<Label htmlFor='full_name' className='text-slate-200'>
										Full Name
									</Label>
									<Input
										id='full_name'
										placeholder='Enter full name...'
										value={formData.full_name}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												full_name: e.target.value,
											}))
										}
										className='mt-2 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400'
										required
									/>
								</div>

								<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
									<div>
										<Label htmlFor='role' className='text-slate-200'>
											User Role
										</Label>
										<Select
											value={formData.role}
											onValueChange={(
												value: "student" | "instructor" | "admin"
											) => setFormData((prev) => ({ ...prev, role: value }))}
										>
											<SelectTrigger className='mt-2 bg-slate-700/50 border-slate-600 text-white'>
												<SelectValue />
											</SelectTrigger>
											<SelectContent className='bg-slate-700 border-slate-600'>
												<SelectItem value='student'>Student</SelectItem>
												<SelectItem value='instructor'>Instructor</SelectItem>
												<SelectItem value='admin'>Admin</SelectItem>
											</SelectContent>
										</Select>
									</div>

									<div>
										<Label htmlFor='phone' className='text-slate-200'>
											Phone Number
										</Label>
										<Input
											id='phone'
											placeholder='+91 98765 43210'
											value={formData.phone_number}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													phone_number: e.target.value,
												}))
											}
											className='mt-2 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400'
										/>
									</div>
								</div>

								<div>
									<Label htmlFor='computer_number' className='text-slate-200'>
										Computer Number
									</Label>
									<Input
										id='computer_number'
										placeholder='Enter computer number...'
										value={formData.computer_number}
										onChange={(e) =>
											setFormData((prev) => ({
												...prev,
												computer_number: e.target.value,
											}))
										}
										className='mt-2 bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400'
									/>
								</div>
							</CardContent>
						</Card>

						{/* Actions */}
						<div className='flex justify-end gap-4'>
							<Link href='/admin/users'>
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
									<>Creating...</>
								) : (
									<>
										<UserPlus className='w-4 h-4 mr-2' />
										Create User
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
