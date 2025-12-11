"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/auth-context";
import { useAdminCheck } from "@/hooks/use-admin";
import {
	User,
	Settings,
	LogOut,
	BookOpen,
	Trophy,
	CreditCard,
	Shield,
	HelpCircle,
	TrendingUp,
} from "lucide-react";
import { toast } from "sonner";

export function UserMenu() {
	const { user, profile, signOut } = useAuth();
	const { isAdmin } = useAdminCheck();
	const router = useRouter();
	const [loading, setLoading] = useState(false);

	// Fallback to persisted user data if profile is not loaded
	const getFallbackUserData = () => {
		try {
			const persistedUser = localStorage.getItem("altitude-prep-user");
			if (persistedUser) {
				return JSON.parse(persistedUser);
			}
		} catch (error) {
			console.error("Error parsing persisted user data:", error);
		}
		return null;
	};

	const fallbackUser = getFallbackUserData();

	const handleSignOut = async () => {
		setLoading(true);
		try {
			await signOut();
			toast.success("Signed out successfully");
			router.push("/");
		} catch (error) {
			toast.error("Failed to sign out");
		} finally {
			setLoading(false);
		}
	};

	const getInitials = (name: string | null) => {
		if (!name) return "U";
		return name
			.split(" ")
			.map((word: string) => word[0])
			.join("")
			.toUpperCase()
			.slice(0, 2);
	};

	const getUserDisplayName = () => {
		if (profile?.fullName) return profile.fullName;
		if (
			(user as { user_metadata?: { full_name?: string } })?.user_metadata
				?.full_name
		)
			return (user as { user_metadata?: { full_name?: string } }).user_metadata
				?.full_name || "";
		if (fallbackUser?.metadata?.full_name)
			return fallbackUser.metadata.full_name;
		if (user?.email) return user.email.split("@")[0];
		if (fallbackUser?.email) return fallbackUser.email.split("@")[0];
		return "User";
	};

	if (!user) return null;

	// Use user metadata as fallback if profile is not loaded
	const displayName = getUserDisplayName();
	const avatarUrl =
		(profile as { avatar?: string; avatar_url?: string })?.avatar ||
		(profile as { avatar?: string; avatar_url?: string })?.avatar_url ||
		(user as { user_metadata?: { avatar_url?: string } })?.user_metadata
			?.avatar_url ||
		fallbackUser?.metadata?.avatar_url;

	// Always show user menu if user exists, use fallback data if profile not loaded

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant='ghost' className='relative h-10 w-10 rounded-full'>
					<Avatar className='h-10 w-10'>
					<AvatarImage
						src={
							(profile as { avatar?: string; avatar_url?: string })?.avatar ||
							(profile as { avatar?: string; avatar_url?: string })?.avatar_url ||
							(user as { user_metadata?: { avatar_url?: string } })
								?.user_metadata?.avatar_url
							}
							alt={getUserDisplayName()}
						/>
						<AvatarFallback className='bg-gradient-to-br from-blue-500 to-purple-600 text-white'>
							{getInitials(getUserDisplayName())}
						</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent className='w-56' align='end' forceMount>
				<DropdownMenuLabel className='font-normal'>
					<div className='flex flex-col space-y-1'>
						<p className='text-sm font-medium leading-none'>
							{getUserDisplayName()}
						</p>
						<p className='text-xs leading-none text-muted-foreground'>
							{user.email}
						</p>
						{profile?.role && (
							<p className='text-xs leading-none text-muted-foreground capitalize'>
								{profile.role}
							</p>
						)}
					</div>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />

				<DropdownMenuItem
					onClick={() => router.push("/dashboard")}
					className='cursor-pointer'
				>
					<BookOpen className='mr-2 h-4 w-4' />
					<span>Dashboard</span>
				</DropdownMenuItem>

				<DropdownMenuItem
					onClick={() => router.push("/test")}
					className='cursor-pointer'
				>
					<Trophy className='mr-2 h-4 w-4' />
					<span>Mock Tests</span>
				</DropdownMenuItem>

				<DropdownMenuItem
					onClick={() => router.push("/questions")}
					className='cursor-pointer'
				>
					<HelpCircle className='mr-2 h-4 w-4' />
					<span>Question Bank</span>
				</DropdownMenuItem>

				{isAdmin && (
					<DropdownMenuItem
						onClick={() => router.push("/admin")}
						className='cursor-pointer'
					>
						<Shield className='mr-2 h-4 w-4' />
						<span>Admin Panel</span>
					</DropdownMenuItem>
				)}

				<DropdownMenuItem
					onClick={() => router.push("/profile")}
					className='cursor-pointer'
				>
					<User className='mr-2 h-4 w-4' />
					<span>Profile</span>
				</DropdownMenuItem>

				<DropdownMenuItem
					onClick={() => router.push("/progress")}
					className='cursor-pointer'
				>
					<TrendingUp className='mr-2 h-4 w-4' />
					<span>Pilot Progress</span>
				</DropdownMenuItem>

				<DropdownMenuItem
					onClick={() => router.push("/subscription")}
					className='cursor-pointer'
				>
					<CreditCard className='mr-2 h-4 w-4' />
					<span>Subscription</span>
				</DropdownMenuItem>

				<DropdownMenuItem
					onClick={() => router.push("/settings")}
					className='cursor-pointer'
				>
					<Settings className='mr-2 h-4 w-4' />
					<span>Settings</span>
				</DropdownMenuItem>

				<DropdownMenuSeparator />

				<DropdownMenuItem
					onClick={handleSignOut}
					className='cursor-pointer text-red-600 focus:text-red-600'
					disabled={loading}
				>
					<LogOut className='mr-2 h-4 w-4' />
					<span>{loading ? "Signing out..." : "Sign out"}</span>
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
