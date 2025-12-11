"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function AuthCallback() {
	const router = useRouter();
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		const handleAuthCallback = async () => {
			try {
				// Mock authentication callback - always redirect to dashboard
				await new Promise((resolve) => setTimeout(resolve, 1000));

				toast.success("Successfully signed in!");
				router.push("/dashboard");
			} catch (error) {
				console.error("Auth callback error:", error);
				const errorMessage =
					error instanceof Error ? error.message : "Authentication failed";
				setError(errorMessage);
				toast.error(errorMessage);

				// Redirect to home after showing error
				setTimeout(() => {
					router.push("/");
				}, 3000);
			}
		};

		// Add a small delay to ensure the OAuth flow is complete
		const timer = setTimeout(handleAuthCallback, 1000);

		return () => clearTimeout(timer);
	}, [router]);

	if (error) {
		return (
			<div className='min-h-screen flex items-center justify-center'>
				<div className='text-center'>
					<div className='text-red-500 text-xl mb-4'>❌</div>
					<p className='text-lg text-red-500 mb-4'>Authentication Error</p>
					<p className='text-sm text-muted-foreground mb-4'>{error}</p>
					<p className='text-xs text-muted-foreground'>
						Redirecting to home page...
					</p>
				</div>
			</div>
		);
	}

	return (
		<div className='min-h-screen flex items-center justify-center'>
			<div className='text-center'>
				<div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto'></div>
				<p className='mt-4 text-lg text-muted-foreground'>
					Completing authentication...
				</p>
			</div>
		</div>
	);
}
