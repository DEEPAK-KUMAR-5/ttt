"use client";

import { AdminLayout } from "@/components/admin/admin-layout";
import { MainLayout } from "@/components/layout/main-layout";
import type { User as UserType, AdminDashboard } from "@/lib/api-types";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
	Search,
	Download,
	Users,
	Edit,
	Trash2,
	Eye,
	MoreHorizontal,
	UserPlus,
	Shield,
	Home,
	ArrowLeft,
	CheckCircle,
	XCircle,
	Clock,
} from "lucide-react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { useEffect, useState, useCallback } from "react";
import { AdminService } from "@/lib/api-service";
import { toast } from "sonner";
import { useRouter } from "next/navigation";


interface UserStats {
	totalUsers: number;
	activeUsers: number;
	verifiedUsers: number;
	newUsersThisMonth: number;
}

export default function UsersPage() {
	const router = useRouter();
	const [users, setUsers] = useState<UserType[]>([]);
	const [loading, setLoading] = useState(true);
	const [searchTerm, setSearchTerm] = useState("");
	const [roleFilter, setRoleFilter] = useState("all");
	const [verificationFilter, setVerificationFilter] = useState("all");
	const [stats, setStats] = useState<UserStats>({
		totalUsers: 0,
		activeUsers: 0,
		verifiedUsers: 0,
		newUsersThisMonth: 0,
	});
	const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
	const [editingUser, setEditingUser] = useState<UserType | null>(null);
	const [showEditDialog, setShowEditDialog] = useState(false);

	const loadUsers = useCallback(async () => {
		try {
			const response = await AdminService.getUsers({
				page: 1,
				limit: 100,
				search: searchTerm,
				role: roleFilter,
			});

			if (response.success && response.data) {
				setUsers((response.data.users as UserType[]) || []);
			} else {
				toast.error("Failed to load users");
			}
		} catch (error) {
			console.error("Error loading users:", error);
			toast.error("Failed to load users");
		} finally {
			setLoading(false);
		}
	}, [searchTerm, roleFilter]);

	useEffect(() => {
		loadUsers();
		loadStats();
	}, [loadUsers]);

	const loadStats = async () => {
		try {
			const response = await AdminService.getDashboard();

			if (response.success && response.data) {
				const data = response.data as { dashboard: AdminDashboard };
				const dashboard = data.dashboard;
				setStats({
					totalUsers: dashboard.totalUsers || 0,
					activeUsers: dashboard.activeUsers || 0,
					verifiedUsers: dashboard.totalUsers || 0, // Using totalUsers as fallback
					newUsersThisMonth: dashboard.totalUsers || 0, // Using totalUsers as fallback
				});
			}
		} catch (error) {
			console.error("Error loading stats:", error);
		}
	};

	const handleDeleteUser = async (userId: string) => {
		if (
			!confirm(
				"Are you sure you want to delete this user? This action cannot be undone."
			)
		)
			return;

		try {
			const response = await AdminService.deleteUser(userId);

			if (response.success) {
				toast.success("User deleted successfully");
				loadUsers();
				loadStats();
			} else {
				toast.error("Failed to delete user");
			}
		} catch (error) {
			console.error("Error deleting user:", error);
			toast.error("Failed to delete user");
		}
	};

	const handleUpdateUserRole = async (userId: string, newRole: string) => {
		try {
			const response = await AdminService.updateUserRole(userId, newRole);

			if (response.success) {
				toast.success("User role updated successfully");
				loadUsers();
			} else {
				toast.error("Failed to update user role");
			}
		} catch (error) {
			console.error("Error updating user role:", error);
			toast.error("Failed to update user role");
		}
	};

	const handleUpdateUserVerification = async (
		userId: string,
		field: "email_verified" | "phone_verified",
		value: boolean
	) => {
		try {
			const response = await AdminService.updateUser(userId, {
				[field]: value,
			});

			if (response.success) {
				toast.success("User verification updated successfully");
				loadUsers();
				loadStats();
			} else {
				toast.error("Failed to update user verification");
			}
		} catch (error) {
			console.error("Error updating user verification:", error);
			toast.error("Failed to update user verification");
		}
	};

	const filteredUsers = users.filter((user) => {
		const matchesSearch =
			user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
			user.fullName
				?.toLowerCase()
				.includes(searchTerm.toLowerCase()) ||
			user.role
				?.toLowerCase()
				.includes(searchTerm.toLowerCase());

		const matchesRole =
			roleFilter === "all" || user.role === roleFilter;

		const matchesVerification =
			verificationFilter === "all" ||
			(verificationFilter === "verified" && user.isActive) ||
			(verificationFilter === "unverified" && !user.isActive);

		return matchesSearch && matchesRole && matchesVerification;
	});

	const getRoleColor = (role: string) => {
		switch (role) {
			case "admin":
				return "bg-red-500/20 text-red-400 border-red-500/30";
			case "instructor":
				return "bg-blue-500/20 text-blue-400 border-blue-500/30";
			case "student":
				return "bg-green-500/20 text-green-400 border-green-500/30";
			default:
				return "bg-slate-500/20 text-slate-400 border-slate-500/30";
		}
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString("en-IN", {
			year: "numeric",
			month: "short",
			day: "numeric",
		});
	};

	return (
		<MainLayout showNavbar={true}>
			<AdminLayout
				title='User Management'
				description='Manage user accounts, roles, and verification status'
			>
				{/* Navigation */}
				<div className='flex items-center gap-4 mb-6'>
					<Button
						variant='outline'
						size='sm'
						onClick={() => router.push("/admin")}
						className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400/10 hover:text-yellow-300'
					>
						<ArrowLeft className='w-4 h-4 mr-2' />
						Admin Dashboard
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

				{/* User Statistics */}
				<div className='grid grid-cols-1 md:grid-cols-4 gap-6 mb-8'>
					<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20 hover:border-yellow-400/40 transition-all duration-300'>
						<CardContent className='p-6'>
							<div className='flex items-center gap-4'>
								<div className='w-12 h-12 rounded-lg bg-yellow-400/10 flex items-center justify-center'>
									<Users className='w-6 h-6 text-yellow-400' />
								</div>
								<div>
									<p className='text-2xl font-bold text-yellow-400'>
										{stats.totalUsers}
									</p>
									<p className='text-sm text-slate-300'>Total Users</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card className='bg-black/60 backdrop-blur-md border-green-400/20 hover:border-green-400/40 transition-all duration-300'>
						<CardContent className='p-6'>
							<div className='flex items-center gap-4'>
								<div className='w-12 h-12 rounded-lg bg-green-400/10 flex items-center justify-center'>
									<CheckCircle className='w-6 h-6 text-green-400' />
								</div>
								<div>
									<p className='text-2xl font-bold text-green-400'>
										{stats.activeUsers}
									</p>
									<p className='text-sm text-slate-300'>Active Users</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card className='bg-black/60 backdrop-blur-md border-blue-400/20 hover:border-blue-400/40 transition-all duration-300'>
						<CardContent className='p-6'>
							<div className='flex items-center gap-4'>
								<div className='w-12 h-12 rounded-lg bg-blue-400/10 flex items-center justify-center'>
									<Shield className='w-6 h-6 text-blue-400' />
								</div>
								<div>
									<p className='text-2xl font-bold text-blue-400'>
										{stats.verifiedUsers}
									</p>
									<p className='text-sm text-slate-300'>Verified Users</p>
								</div>
							</div>
						</CardContent>
					</Card>

					<Card className='bg-black/60 backdrop-blur-md border-purple-400/20 hover:border-purple-400/40 transition-all duration-300'>
						<CardContent className='p-6'>
							<div className='flex items-center gap-4'>
								<div className='w-12 h-12 rounded-lg bg-purple-400/10 flex items-center justify-center'>
									<Clock className='w-6 h-6 text-purple-400' />
								</div>
								<div>
									<p className='text-2xl font-bold text-purple-400'>
										{stats.newUsersThisMonth}
									</p>
									<p className='text-sm text-slate-300'>New This Month</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Action Bar */}
				<div className='flex flex-col lg:flex-row gap-4 mb-6'>
					<div className='flex-1 flex gap-4'>
						<div className='relative flex-1 max-w-md'>
							<Search className='absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4' />
							<Input
								placeholder='Search users by email, name, or computer number...'
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className='pl-10 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-400'
							/>
						</div>
						<Select value={roleFilter} onValueChange={setRoleFilter}>
							<SelectTrigger className='w-40 bg-slate-800/50 border-slate-700 text-white'>
								<SelectValue placeholder='All Roles' />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value='all'>All Roles</SelectItem>
								<SelectItem value='student'>Student</SelectItem>
								<SelectItem value='instructor'>Instructor</SelectItem>
								<SelectItem value='admin'>Admin</SelectItem>
							</SelectContent>
						</Select>
						<Select
							value={verificationFilter}
							onValueChange={setVerificationFilter}
						>
							<SelectTrigger className='w-40 bg-slate-800/50 border-slate-700 text-white'>
								<SelectValue placeholder='All Users' />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value='all'>All Users</SelectItem>
								<SelectItem value='verified'>Verified</SelectItem>
								<SelectItem value='unverified'>Unverified</SelectItem>
							</SelectContent>
						</Select>
					</div>

					<div className='flex gap-2'>
						<Button
							variant='outline'
							className='border-slate-600 text-slate-200 hover:bg-slate-700'
						>
							<Download className='w-4 h-4 mr-2' />
							Export
						</Button>
						<Button
							variant='outline'
							className='border-slate-600 text-slate-200 hover:bg-slate-700'
						>
							<UserPlus className='w-4 h-4 mr-2' />
							Add User
						</Button>
					</div>
				</div>

				{/* Users Table */}
				<Card className='bg-black/60 backdrop-blur-md border-yellow-400/20'>
					<CardHeader>
						<CardTitle className='text-white'>Users</CardTitle>
						<CardDescription className='text-slate-300'>
							Manage user accounts and permissions
						</CardDescription>
					</CardHeader>
					<CardContent>
						{loading ? (
							<div className='flex items-center justify-center py-12'>
								<div className='animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400'></div>
							</div>
						) : filteredUsers.length === 0 ? (
							<div className='text-center py-12'>
								<Users className='h-12 w-12 text-slate-600 mx-auto mb-4' />
								<h3 className='text-lg font-medium text-white mb-2'>
									No users found
								</h3>
								<p className='text-slate-400 mb-4'>
									{searchTerm
										? "No users match your search criteria."
										: "No users registered yet."}
								</p>
							</div>
						) : (
							<div className='overflow-x-auto'>
								<Table>
									<TableHeader>
										<TableRow className='border-slate-700'>
											<TableHead className='text-slate-300'>User</TableHead>
											<TableHead className='text-slate-300'>Role</TableHead>
											<TableHead className='text-slate-300'>Status</TableHead>
											<TableHead className='text-slate-300'>
												Computer No.
											</TableHead>
											<TableHead className='text-slate-300'>Joined</TableHead>
											<TableHead className='text-slate-300'>
												Last Active
											</TableHead>
											<TableHead className='text-slate-300'>Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{filteredUsers.map((user) => (
											<TableRow
												key={user.id}
												className='border-slate-700 hover:bg-slate-700/20'
											>
												<TableCell>
													<div className='flex items-center gap-3'>
														<div className='w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center text-black text-sm font-bold'>
															{user.email.charAt(0).toUpperCase()}
														</div>
														<div>
															<p className='text-white font-medium'>
																{user.fullName || "No name"}
															</p>
															<p className='text-slate-400 text-sm'>
																{user.email}
															</p>
														</div>
													</div>
												</TableCell>
												<TableCell>
													<Badge
														variant='outline'
														className={getRoleColor(
															user.role || "student"
														)}
													>
														{user.role || "student"}
													</Badge>
												</TableCell>
												<TableCell>
													<div className='flex items-center gap-2'>
														<Badge
															variant='outline'
															className={
																user.isActive
																	? "border-green-400/30 text-green-400"
																	: "border-orange-400/30 text-orange-400"
															}
														>
															{user.isActive ? (
																<CheckCircle className='w-3 h-3 mr-1' />
															) : (
																<XCircle className='w-3 h-3 mr-1' />
															)}
															{user.isActive
																? "Verified"
																: "Unverified"}
														</Badge>
													</div>
												</TableCell>
												<TableCell className='text-slate-300'>
													{user.id || "Not set"}
												</TableCell>
												<TableCell className='text-slate-400 text-sm'>
													{formatDate(user.createdAt)}
												</TableCell>
												<TableCell className='text-slate-400 text-sm'>
													{user.lastLoginAt
														? formatDate(user.lastLoginAt)
														: "Never"}
												</TableCell>
												<TableCell>
													<DropdownMenu>
														<DropdownMenuTrigger asChild>
															<Button
																variant='ghost'
																size='sm'
																className='text-slate-400 hover:text-white'
															>
																<MoreHorizontal className='w-4 h-4' />
															</Button>
														</DropdownMenuTrigger>
														<DropdownMenuContent className='bg-slate-800 border-slate-700'>
															<DropdownMenuItem
																className='text-slate-300 hover:text-white hover:bg-slate-700'
																onClick={() => {
																	setSelectedUser(user);
																}}
															>
																<Eye className='w-4 h-4 mr-2' />
																View Details
															</DropdownMenuItem>
															<DropdownMenuItem
																className='text-slate-300 hover:text-white hover:bg-slate-700'
																onClick={() => {
																	setEditingUser(user);
																	setShowEditDialog(true);
																}}
															>
																<Edit className='w-4 h-4 mr-2' />
																Edit User
															</DropdownMenuItem>
															<DropdownMenuItem
																className='text-slate-300 hover:text-white hover:bg-slate-700'
																onClick={() =>
																	handleUpdateUserVerification(
																		user.id,
																		"email_verified",
																		!user.isActive
																	)
																}
															>
																{user.isActive ? (
																	<>
																		<XCircle className='w-4 h-4 mr-2' />
																		Unverify Email
																	</>
																) : (
																	<>
																		<CheckCircle className='w-4 h-4 mr-2' />
																		Verify Email
																	</>
																)}
															</DropdownMenuItem>
															<DropdownMenuItem
																className='text-red-400 hover:text-red-300 hover:bg-red-500/10'
																onClick={() => handleDeleteUser(user.id)}
															>
																<Trash2 className='w-4 h-4 mr-2' />
																Delete User
															</DropdownMenuItem>
														</DropdownMenuContent>
													</DropdownMenu>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
						)}
					</CardContent>
				</Card>

				{/* User Details Dialog */}
				<Dialog
					open={!!selectedUser}
					onOpenChange={() => setSelectedUser(null)}
				>
					<DialogContent className='bg-slate-900 border-slate-700 max-w-2xl'>
						<DialogHeader>
							<DialogTitle className='text-white'>User Details</DialogTitle>
							<DialogDescription className='text-slate-300'>
								Complete information about the selected user
							</DialogDescription>
						</DialogHeader>
						{selectedUser && (
							<div className='space-y-6'>
								<div className='grid grid-cols-2 gap-4'>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Full Name
										</h4>
										<p className='text-white'>
											{selectedUser.fullName || "Not provided"}
										</p>
									</div>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Email
										</h4>
										<p className='text-white'>{selectedUser.email}</p>
									</div>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Phone Number
										</h4>
										<p className='text-white'>
											{"Not provided"}
										</p>
									</div>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Computer Number
										</h4>
										<p className='text-white'>
											{selectedUser.id || "Not provided"}
										</p>
									</div>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Role
										</h4>
										<Badge
											className={getRoleColor(
												selectedUser.role || "student"
											)}
										>
											{selectedUser.role || "student"}
										</Badge>
									</div>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Email Verified
										</h4>
										<Badge
											variant='outline'
											className={
												selectedUser.isActive
													? "border-green-400/30 text-green-400"
													: "border-orange-400/30 text-orange-400"
											}
										>
											{selectedUser.isActive ? "Yes" : "No"}
										</Badge>
									</div>
								</div>
								<div>
									<h4 className='text-sm font-medium text-slate-400 mb-2'>
										Address
									</h4>
									<p className='text-white'>
										{"Not provided"}
									</p>
								</div>
								<div className='grid grid-cols-2 gap-4'>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Account Created
										</h4>
										<p className='text-white'>
											{formatDate(selectedUser.createdAt)}
										</p>
									</div>
									<div>
										<h4 className='text-sm font-medium text-slate-400 mb-2'>
											Last Sign In
										</h4>
										<p className='text-white'>
											{selectedUser.lastLoginAt
												? formatDate(selectedUser.lastLoginAt)
												: "Never"}
										</p>
									</div>
								</div>
							</div>
						)}
					</DialogContent>
				</Dialog>

				{/* Edit User Dialog */}
				<Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
					<DialogContent className='bg-slate-900 border-slate-700'>
						<DialogHeader>
							<DialogTitle className='text-white'>Edit User</DialogTitle>
							<DialogDescription className='text-slate-300'>
								Update user information and permissions
							</DialogDescription>
						</DialogHeader>
						{editingUser && (
							<div className='space-y-4'>
								<div>
									<h4 className='text-sm font-medium text-slate-400 mb-2'>
										Role
									</h4>
									<Select
										value={editingUser.role || "student"}
										onValueChange={(value: "student" | "instructor" | "admin") => {
											setEditingUser({
												...editingUser,
												role: value,
											});
										}}
									>
										<SelectTrigger className='bg-slate-800 border-slate-700 text-white'>
											<SelectValue />
										</SelectTrigger>
										<SelectContent>
											<SelectItem value='student'>Student</SelectItem>
											<SelectItem value='instructor'>Instructor</SelectItem>
											<SelectItem value='admin'>Admin</SelectItem>
										</SelectContent>
									</Select>
								</div>
								<div className='flex gap-2 pt-4'>
									<Button
										variant='outline'
										onClick={() => setShowEditDialog(false)}
										className='flex-1 border-slate-600 text-slate-400'
									>
										Cancel
									</Button>
									<Button
										onClick={() => {
											if (editingUser) {
												handleUpdateUserRole(
												editingUser.id,
												editingUser.role || "student"
												);
												setShowEditDialog(false);
											}
										}}
										className='flex-1 bg-yellow-400 text-black hover:bg-yellow-500'
									>
										Save Changes
									</Button>
								</div>
							</div>
						)}
					</DialogContent>
				</Dialog>
			</AdminLayout>
		</MainLayout>
	);
}
