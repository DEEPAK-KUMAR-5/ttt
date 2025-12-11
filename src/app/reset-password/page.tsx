"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AuthService } from "@/lib/api-service";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle, XCircle, Loader2, Eye, EyeOff, Lock } from "lucide-react";

export default function ResetPasswordPage() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const token = searchParams.get("token");

	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [loading, setLoading] = useState(false);
	const [status, setStatus] = useState<"form" | "success" | "error">("form");
	const [message, setMessage] = useState("");

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!token) {
			setStatus("error");
			setMessage("Invalid reset link. Please request a new password reset.");
			return;
		}

		if (password !== confirmPassword) {
			setMessage("Passwords do not match");
			return;
		}

		if (password.length < 6) {
			setMessage("Password must be at least 6 characters");
			return;
		}

		setLoading(true);
		setMessage("");

		try {
			const response = await AuthService.resetPassword(token, password);
			if (response.success) {
				setStatus("success");
				setMessage("Your password has been reset successfully!");
			} else {
				setStatus("error");
				setMessage(response.message || "Failed to reset password. The link may have expired.");
			}
		} catch (error) {
			setStatus("error");
			setMessage("Failed to reset password. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	if (!token) {
		return (
			<MainLayout showNavbar={true}>
				<div className="min-h-screen bg-black pt-20 flex items-center justify-center">
					<Card className="w-full max-w-md mx-4 bg-black/60 backdrop-blur-md border-yellow-400/20">
						<CardHeader className="text-center">
							<div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
								<XCircle className="w-8 h-8 text-red-500" />
							</div>
							<CardTitle className="text-2xl text-white">Invalid Link</CardTitle>
						</CardHeader>
						<CardContent className="text-center space-y-4">
							<p className="text-slate-300">This password reset link is invalid or has expired.</p>
							<Button
								onClick={() => router.push("/")}
								className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
							>
								Go to Home
							</Button>
						</CardContent>
					</Card>
				</div>
			</MainLayout>
		);
	}

	return (
		<MainLayout showNavbar={true}>
			<div className="min-h-screen bg-black pt-20 flex items-center justify-center">
				<div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none" />

				<Card className="w-full max-w-md mx-4 bg-black/60 backdrop-blur-md border-yellow-400/20">
					{status === "form" && (
						<>
							<CardHeader className="text-center">
								<div className="w-16 h-16 rounded-full bg-yellow-400/10 flex items-center justify-center mx-auto mb-4">
									<Lock className="w-8 h-8 text-yellow-400" />
								</div>
								<CardTitle className="text-2xl text-white">Reset Password</CardTitle>
								<CardDescription className="text-slate-300">
									Enter your new password below
								</CardDescription>
							</CardHeader>
							<CardContent>
								<form onSubmit={handleSubmit} className="space-y-4">
									<div className="space-y-2">
										<Label htmlFor="password" className="text-white">New Password</Label>
										<div className="relative">
											<Input
												id="password"
												type={showPassword ? "text" : "password"}
												value={password}
												onChange={(e) => setPassword(e.target.value)}
												placeholder="Enter new password"
												className="bg-black/50 border-yellow-400/30 text-white pr-10"
												required
												minLength={6}
											/>
											<button
												type="button"
												onClick={() => setShowPassword(!showPassword)}
												className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
											>
												{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
											</button>
										</div>
									</div>

									<div className="space-y-2">
										<Label htmlFor="confirmPassword" className="text-white">Confirm Password</Label>
										<Input
											id="confirmPassword"
											type={showPassword ? "text" : "password"}
											value={confirmPassword}
											onChange={(e) => setConfirmPassword(e.target.value)}
											placeholder="Confirm new password"
											className="bg-black/50 border-yellow-400/30 text-white"
											required
										/>
									</div>

									{message && status === "form" && (
										<p className="text-red-400 text-sm">{message}</p>
									)}

									<Button
										type="submit"
										disabled={loading}
										className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
									>
										{loading ? (
											<>
												<Loader2 className="w-4 h-4 mr-2 animate-spin" />
												Resetting...
											</>
										) : (
											"Reset Password"
										)}
									</Button>
								</form>
							</CardContent>
						</>
					)}

					{status === "success" && (
						<>
							<CardHeader className="text-center">
								<div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-4">
									<CheckCircle className="w-8 h-8 text-green-500" />
								</div>
								<CardTitle className="text-2xl text-white">Password Reset!</CardTitle>
							</CardHeader>
							<CardContent className="text-center space-y-4">
								<p className="text-slate-300">{message}</p>
								<Button
									onClick={() => router.push("/")}
									className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
								>
									Go to Login
								</Button>
							</CardContent>
						</>
					)}

					{status === "error" && (
						<>
							<CardHeader className="text-center">
								<div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4">
									<XCircle className="w-8 h-8 text-red-500" />
								</div>
								<CardTitle className="text-2xl text-white">Reset Failed</CardTitle>
							</CardHeader>
							<CardContent className="text-center space-y-4">
								<p className="text-slate-300">{message}</p>
								<Button
									onClick={() => router.push("/")}
									className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
								>
									Go to Home
								</Button>
							</CardContent>
						</>
					)}
				</Card>
			</div>
		</MainLayout>
	);
}
