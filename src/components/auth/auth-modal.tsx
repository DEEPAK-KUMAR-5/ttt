"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";
import { AuthService } from "@/lib/api-service";
import { toast } from "sonner";
import { Loader2, Mail, Lock, User, Eye, EyeOff, ArrowLeft } from "lucide-react";

interface AuthModalProps {
	isOpen: boolean;
	onClose: () => void;
	defaultTab?: "login" | "signup";
}

export function AuthModal({
	isOpen,
	onClose,
	defaultTab = "login",
}: AuthModalProps) {
	const [activeTab, setActiveTab] = useState(defaultTab);
	const [showForgotPassword, setShowForgotPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [forgotPasswordSent, setForgotPasswordSent] = useState(false);
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		confirmPassword: "",
		fullName: "",
	});

	const { signIn, signUp, signInWithGoogle } = useAuth();

	const handleForgotPassword = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!formData.email) {
			toast.error("Please enter your email address");
			return;
		}
		setLoading(true);
		try {
			const response = await AuthService.forgotPassword(formData.email);
			if (response.success) {
				setForgotPasswordSent(true);
				toast.success("Password reset email sent!");
			} else {
				toast.error(response.message || "Failed to send reset email");
			}
		} catch {
			toast.error("Failed to send reset email");
		} finally {
			setLoading(false);
		}
	};

	const resetForgotPassword = () => {
		setShowForgotPassword(false);
		setForgotPasswordSent(false);
	};

	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		});
	};

	const handleSignIn = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		try {
			const { error } = await signIn(formData.email, formData.password);

			if (error) {
				toast.error((error as Error).message || "An error occurred");
			} else {
				toast.success("Successfully signed in!");
				onClose();
			}
		} catch (error) {
			toast.error("An unexpected error occurred");
		} finally {
			setLoading(false);
		}
	};

	const handleSignUp = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);

		if (formData.password !== formData.confirmPassword) {
			toast.error("Passwords do not match");
			setLoading(false);
			return;
		}

		if (formData.password.length < 6) {
			toast.error("Password must be at least 6 characters");
			setLoading(false);
			return;
		}

		try {
			const { error } = await signUp(
				formData.email,
				formData.password,
				formData.fullName
			);

			if (error) {
				toast.error((error as Error).message || "An error occurred");
			} else {
				toast.success("Check your email to confirm your account!");
				onClose();
			}
		} catch (error) {
			toast.error("An unexpected error occurred");
		} finally {
			setLoading(false);
		}
	};

	const handleGoogleSignIn = async () => {
		setLoading(true);
		try {
			const { error } = await signInWithGoogle();
			if (error) {
				toast.error((error as Error).message || "An error occurred");
			}
		} catch (error) {
			toast.error("Failed to sign in with Google");
		} finally {
			setLoading(false);
		}
	};

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className='sm:max-w-md'>
				{showForgotPassword ? (
					<>
						<DialogHeader>
							<DialogTitle className='text-center'>
								Reset Password
							</DialogTitle>
						</DialogHeader>
						<Card>
							<CardHeader className='space-y-1'>
								<CardTitle className='text-xl text-center'>
									{forgotPasswordSent ? "Check Your Email" : "Forgot Password?"}
								</CardTitle>
								<CardDescription className='text-center'>
									{forgotPasswordSent
										? "We've sent a password reset link to your email"
										: "Enter your email and we'll send you a reset link"}
								</CardDescription>
							</CardHeader>
							<CardContent>
								{forgotPasswordSent ? (
									<div className='space-y-4'>
										<div className='text-center text-sm text-muted-foreground'>
											<p>Didn't receive the email? Check your spam folder or try again.</p>
										</div>
										<Button
											variant='outline'
											className='w-full'
											onClick={resetForgotPassword}
										>
											<ArrowLeft className='mr-2 h-4 w-4' />
											Back to Sign In
										</Button>
									</div>
								) : (
									<form onSubmit={handleForgotPassword} className='space-y-4'>
										<div className='space-y-2'>
											<Label htmlFor='reset-email'>Email</Label>
											<div className='relative'>
												<Mail className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
												<Input
													id='reset-email'
													name='email'
													type='email'
													placeholder='Enter your email'
													value={formData.email}
													onChange={handleInputChange}
													className='pl-10'
													required
												/>
											</div>
										</div>
										<Button type='submit' className='w-full' disabled={loading}>
											{loading ? (
												<>
													<Loader2 className='mr-2 h-4 w-4 animate-spin' />
													Sending...
												</>
											) : (
												"Send Reset Link"
											)}
										</Button>
										<Button
											type='button'
											variant='ghost'
											className='w-full'
											onClick={resetForgotPassword}
										>
											<ArrowLeft className='mr-2 h-4 w-4' />
											Back to Sign In
										</Button>
									</form>
								)}
							</CardContent>
						</Card>
					</>
				) : (
					<>
				<DialogHeader>
					<DialogTitle className='text-center'>
						Welcome to AltitudePrep
					</DialogTitle>
				</DialogHeader>

				<Tabs
					value={activeTab}
					onValueChange={setActiveTab as (value: string) => void}
					className='w-full'
				>
					<TabsList className='grid w-full grid-cols-2'>
						<TabsTrigger value='login'>Sign In</TabsTrigger>
						<TabsTrigger value='signup'>Sign Up</TabsTrigger>
					</TabsList>

					<TabsContent value='login' className='space-y-4'>
						<Card>
							<CardHeader className='space-y-1'>
								<CardTitle className='text-2xl text-center'>Sign In</CardTitle>
								<CardDescription className='text-center'>
									Enter your credentials to access your account
								</CardDescription>
							</CardHeader>
							<CardContent>
								<form onSubmit={handleSignIn} className='space-y-4'>
									<div className='space-y-2'>
										<Label htmlFor='email'>Email</Label>
										<div className='relative'>
											<Mail className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
											<Input
												id='email'
												name='email'
												type='email'
												placeholder='Enter your email'
												value={formData.email}
												onChange={handleInputChange}
												className='pl-10'
												required
											/>
										</div>
									</div>

									<div className='space-y-2'>
										<Label htmlFor='password'>Password</Label>
										<div className='relative'>
											<Lock className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
											<Input
												id='password'
												name='password'
												type={showPassword ? "text" : "password"}
												placeholder='Enter your password'
												value={formData.password}
												onChange={handleInputChange}
												className='pl-10 pr-10'
												required
											/>
											<Button
												type='button'
												variant='ghost'
												size='sm'
												className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
												onClick={() => setShowPassword(!showPassword)}
											>
												{showPassword ? (
													<EyeOff className='h-4 w-4' />
												) : (
													<Eye className='h-4 w-4' />
												)}
											</Button>
										</div>
									</div>

									<Button type='submit' className='w-full' disabled={loading}>
										{loading ? (
											<>
												<Loader2 className='mr-2 h-4 w-4 animate-spin' />
												Signing In...
											</>
										) : (
											"Sign In"
										)}
									</Button>

									<div className='text-center'>
										<button
											type='button'
											onClick={() => setShowForgotPassword(true)}
											className='text-sm text-muted-foreground hover:text-primary underline-offset-4 hover:underline'
										>
											Forgot your password?
										</button>
									</div>
								</form>

								<div className='mt-4'>
									<div className='relative'>
										<div className='absolute inset-0 flex items-center'>
											<span className='w-full border-t' />
										</div>
										<div className='relative flex justify-center text-xs uppercase'>
											<span className='bg-background px-2 text-muted-foreground'>
												Or continue with
											</span>
										</div>
									</div>

									<Button
										type='button'
										variant='outline'
										className='w-full mt-4'
										onClick={handleGoogleSignIn}
										disabled={loading}
									>
										<svg className='mr-2 h-4 w-4' viewBox='0 0 24 24'>
											<path
												fill='currentColor'
												d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
											/>
											<path
												fill='currentColor'
												d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
											/>
											<path
												fill='currentColor'
												d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
											/>
											<path
												fill='currentColor'
												d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
											/>
										</svg>
										Continue with Google
									</Button>
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value='signup' className='space-y-4'>
						<Card>
							<CardHeader className='space-y-1'>
								<CardTitle className='text-2xl text-center'>
									Create Account
								</CardTitle>
								<CardDescription className='text-center'>
									Join AltitudePrep to start your pilot journey
								</CardDescription>
							</CardHeader>
							<CardContent>
								<form onSubmit={handleSignUp} className='space-y-4'>
									<div className='space-y-2'>
										<Label htmlFor='fullName'>Full Name</Label>
										<div className='relative'>
											<User className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
											<Input
												id='fullName'
												name='fullName'
												type='text'
												placeholder='Enter your full name'
												value={formData.fullName}
												onChange={handleInputChange}
												className='pl-10'
												required
											/>
										</div>
									</div>

									<div className='space-y-2'>
										<Label htmlFor='signup-email'>Email</Label>
										<div className='relative'>
											<Mail className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
											<Input
												id='signup-email'
												name='email'
												type='email'
												placeholder='Enter your email'
												value={formData.email}
												onChange={handleInputChange}
												className='pl-10'
												required
											/>
										</div>
									</div>

									<div className='space-y-2'>
										<Label htmlFor='signup-password'>Password</Label>
										<div className='relative'>
											<Lock className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
											<Input
												id='signup-password'
												name='password'
												type={showPassword ? "text" : "password"}
												placeholder='Create a password'
												value={formData.password}
												onChange={handleInputChange}
												className='pl-10 pr-10'
												required
											/>
											<Button
												type='button'
												variant='ghost'
												size='sm'
												className='absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent'
												onClick={() => setShowPassword(!showPassword)}
											>
												{showPassword ? (
													<EyeOff className='h-4 w-4' />
												) : (
													<Eye className='h-4 w-4' />
												)}
											</Button>
										</div>
									</div>

									<div className='space-y-2'>
										<Label htmlFor='confirmPassword'>Confirm Password</Label>
										<div className='relative'>
											<Lock className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
											<Input
												id='confirmPassword'
												name='confirmPassword'
												type={showPassword ? "text" : "password"}
												placeholder='Confirm your password'
												value={formData.confirmPassword}
												onChange={handleInputChange}
												className='pl-10'
												required
											/>
										</div>
									</div>

									<Button type='submit' className='w-full' disabled={loading}>
										{loading ? (
											<>
												<Loader2 className='mr-2 h-4 w-4 animate-spin' />
												Creating Account...
											</>
										) : (
											"Create Account"
										)}
									</Button>
								</form>

								<div className='mt-4'>
									<div className='relative'>
										<div className='absolute inset-0 flex items-center'>
											<span className='w-full border-t' />
										</div>
										<div className='relative flex justify-center text-xs uppercase'>
											<span className='bg-background px-2 text-muted-foreground'>
												Or continue with
											</span>
										</div>
									</div>

									<Button
										type='button'
										variant='outline'
										className='w-full mt-4'
										onClick={handleGoogleSignIn}
										disabled={loading}
									>
										<svg className='mr-2 h-4 w-4' viewBox='0 0 24 24'>
											<path
												fill='currentColor'
												d='M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z'
											/>
											<path
												fill='currentColor'
												d='M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
											/>
											<path
												fill='currentColor'
												d='M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z'
											/>
											<path
												fill='currentColor'
												d='M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z'
											/>
										</svg>
										Continue with Google
									</Button>
								</div>
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
