"use client";

import { useEffect, useState } from "react";
import { SessionProvider, useSession } from "next-auth/react";
import { AuthProvider } from "@/contexts/auth-context";

interface AuthProviderWrapperProps {
	children: React.ReactNode;
}

// Inner component that syncs NextAuth session with custom auth
function AuthSyncProvider({ children }: { children: React.ReactNode }) {
	const { data: session, status } = useSession();
	const [isClient, setIsClient] = useState(false);
	const [storageAvailable, setStorageAvailable] = useState(false);

	useEffect(() => {
		setIsClient(true);

		// Check if storage is available
		try {
			const testKey = "__storage_test__";
			localStorage.setItem(testKey, "test");
			localStorage.removeItem(testKey);
			setStorageAvailable(true);
		} catch (error) {
			console.warn("Storage not available:", error);
			setStorageAvailable(false);
		}
	}, []);

	// Sync NextAuth session tokens to localStorage for API calls
	useEffect(() => {
		if (session && (session as { accessToken?: string }).accessToken) {
			localStorage.setItem("altitude_access_token", (session as { accessToken: string }).accessToken);
			if ((session as { refreshToken?: string }).refreshToken) {
				localStorage.setItem("altitude_refresh_token", (session as { refreshToken: string }).refreshToken);
			}
		}
	}, [session]);

	if (!isClient) {
		return <div className='min-h-screen bg-black' />;
	}

	if (!storageAvailable) {
		console.warn("Local storage not available. Some features may not work properly.");
	}

	return <AuthProvider>{children}</AuthProvider>;
}

export function AuthProviderWrapper({ children }: AuthProviderWrapperProps) {
	return (
		<SessionProvider>
			<AuthSyncProvider>{children}</AuthSyncProvider>
		</SessionProvider>
	);
}
