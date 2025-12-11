"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { AuthService } from "@/lib/api-service";
import { useAuth } from "@/contexts/auth-context";
import { MainLayout } from "@/components/layout/main-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

export default function VerifyEmailPage() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const token = searchParams.get("token");
	const { refreshProfile } = useAuth();

	const [status, setStatus] = useState<"loading" | "success" | "error" | "no-token">("loading");
	const [message, setMessage] = useState("");

	useEffect(() => {
		if (!token) {
			setStatus("no-token");
			setMessage("No verification token provided.");
			return;
		}

		const verifyEmail = async () => {
			try {
				const response = await AuthService.verifyEmail(token);
				if (response.success) {
					setStatus("success");
					setMessage("Your email has been verified successfully!");
					// Refresh user profile to update emailVerified status
					await refreshProfile();
				} else {
					setStatus("error");
					setMessage(response.message || "Verification failed. The link may have expired.");
				}
			} catch (error) {
				setStatus("error");
				setMessage("Verification failed. The link may be invalid or expired.");
			}
		};

		verifyEmail();
	}, [token, refreshProfile]);

	return (
		<MainLayout showNavbar={true}>
			<div className="min-h-screen bg-black pt-20 flex items-center justify-center">
				<div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 via-transparent to-yellow-400/5 pointer-events-none" />

				<Card className="w-full max-w-md mx-4 bg-black/60 backdrop-blur-md border-yellow-400/20">
					<CardHeader className="text-center">
						<div className="mx-auto mb-4">
							{status === "loading" && (
								<div className="w-16 h-16 rounded-full bg-yellow-400/10 flex items-center justify-center">
									<Loader2 className="w-8 h-8 text-yellow-400 animate-spin" />
								</div>
							)}
							{status === "success" && (
								<div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
									<CheckCircle className="w-8 h-8 text-green-500" />
								</div>
							)}
							{(status === "error" || status === "no-token") && (
								<div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
									<XCircle className="w-8 h-8 text-red-500" />
								</div>
							)}
						</div>
						<CardTitle className="text-2xl text-white">
							{status === "loading" && "Verifying Email..."}
							{status === "success" && "Email Verified!"}
							{status === "error" && "Verification Failed"}
							{status === "no-token" && "Invalid Link"}
						</CardTitle>
					</CardHeader>
					<CardContent className="text-center space-y-4">
						<p className="text-slate-300">{message}</p>

						{status === "success" && (
							<Button
								onClick={() => router.push("/dashboard")}
								className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
							>
								Go to Dashboard
							</Button>
						)}

						{(status === "error" || status === "no-token") && (
							<div className="space-y-3">
								<Button
									onClick={() => router.push("/")}
									className="w-full bg-yellow-400 text-black hover:bg-yellow-500 font-semibold"
								>
									Go to Home
								</Button>
								<p className="text-sm text-slate-400">
									Need a new verification link? Log in and request a new one from your profile.
								</p>
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</MainLayout>
	);
}
