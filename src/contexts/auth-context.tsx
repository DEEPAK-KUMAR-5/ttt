"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useSession, signIn as nextAuthSignIn, signOut as nextAuthSignOut } from "next-auth/react";
import { AuthService, ApiError, TokenManager } from "../lib/api-service";
import { User } from "../lib/api-types";

// Use the centralized User type from api-types

interface AuthContextType {
	user: User | null;
	profile: User | null;
	loading: boolean;
	signUp: (
		email: string,
		password: string,
		fullName: string
	) => Promise<{ data: { user: User } | null; error: { message: string } | null }>;
	signIn: (
		email: string,
		password: string
	) => Promise<{ data: { user: User } | null; error: { message: string } | null }>;
	signInWithGoogle: () => Promise<{ data: { user: User } | null; error: { message: string } }>;
	signOut: () => Promise<void>;
	updateProfile: (
		updates: Partial<User>
	) => Promise<{ data?: User; error?: string | { message: string } | null }>;
	refreshProfile: () => Promise<void>;
	refreshSession: () => Promise<{ session: { user: User } | null; error: { message: string } | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);
	const { data: session, status } = useSession();

	useEffect(() => {
		// Load user from API on mount or when NextAuth session changes
		const loadUser = async () => {
			try {
				// If NextAuth session is loading, wait
				if (status === "loading") {
					return;
				}

				// Check NextAuth session first (for Google login)
				if (session?.user) {
					// Extract tokens from NextAuth session and store in localStorage
					const sessionWithTokens = session as { accessToken?: string; refreshToken?: string };
					console.log("🔐 NextAuth session tokens:", {
						hasAccessToken: !!sessionWithTokens.accessToken,
						hasRefreshToken: !!sessionWithTokens.refreshToken,
					});
					if (sessionWithTokens.accessToken && sessionWithTokens.refreshToken) {
						TokenManager.setTokens(sessionWithTokens.accessToken, sessionWithTokens.refreshToken);
						console.log("✅ Tokens stored in localStorage");
					} else {
						console.log("⚠️ No tokens in NextAuth session");
					}

					// Now fetch actual user data from backend using the stored token
					if (AuthService.isAuthenticated()) {
						try {
							const response = await AuthService.getCurrentUser();
							if (response.success && response.data) {
								setUser(response.data.user as User);
								setLoading(false);
								return;
							}
						} catch {
							// If backend call fails, fall back to session data
							console.log("Failed to fetch user from backend, using session data");
						}
					}

					// Fallback: use NextAuth session data directly
					const sessionUser = session.user as { id?: string; email?: string; name?: string; role?: string };
					setUser({
						_id: sessionUser.id || "",
						id: sessionUser.id || "",
						email: sessionUser.email || "",
						fullName: sessionUser.name || "",
						role: (sessionUser.role as "student" | "instructor" | "admin") || "student",
					} as User);
					setLoading(false);
					return;
				}

				// Check if user is authenticated via JWT token (email/password login)
				if (AuthService.isAuthenticated()) {
					const response = await AuthService.getCurrentUser();
					if (response.success && response.data) {
						setUser(response.data.user as User);
					}
				} else {
					// No session and no JWT token - user is not authenticated
					setUser(null);
				}
			} catch (error) {
				// User not authenticated or token expired
				console.log("User not authenticated");
				setUser(null);
			} finally {
				setLoading(false);
			}
		};

		loadUser();
	}, [session, status]);

	const signUp = async (email: string, password: string, fullName: string) => {
		setLoading(true);
		try {
			const response = await AuthService.register({
				email,
				password,
				fullName,
			});
			if (response.success && response.data) {
				setUser(response.data.user as User);
				return { data: { user: response.data.user }, error: null };
			} else {
				return {
					data: null,
					error: { message: response.message || "Registration failed" },
				};
			}
		} catch (error) {
			if (error instanceof ApiError) {
				return { data: null, error: { message: error.message } };
			}
			return { data: null, error: { message: "Registration failed" } };
		} finally {
			setLoading(false);
		}
	};

	const signIn = async (email: string, password: string) => {
		setLoading(true);
		try {
			const response = await AuthService.login({ email, password });
			if (response.success && response.data) {
				setUser(response.data.user as User);
				return { data: { user: response.data.user }, error: null };
			} else {
				return {
					data: null,
					error: { message: response.message || "Login failed" },
				};
			}
		} catch (error) {
			if (error instanceof ApiError) {
				return { data: null, error: { message: error.message } };
			}
			return { data: null, error: { message: "Login failed" } };
		} finally {
			setLoading(false);
		}
	};

	const signInWithGoogle = async () => {
		// Use NextAuth for Google sign-in
		try {
			// This will redirect to Google, then back to the app
			await nextAuthSignIn("google", { callbackUrl: "/" });
			return { data: { user }, error: null };
		} catch (error) {
			console.error("Google sign-in error:", error);
			return {
				data: null,
				error: { message: "Google sign-in failed. Please try again." },
			};
		}
	};

	const signOut = async () => {
		setLoading(true);
		try {
			// Sign out from backend (clears JWT token)
			await AuthService.logout();
			// Also sign out from NextAuth (for Google sessions)
			await nextAuthSignOut({ redirect: false });
		} catch (error) {
			console.error("Logout error:", error);
		} finally {
			setUser(null);
			setLoading(false);
		}
	};

	const updateProfile = async (updates: Partial<User>) => {
		if (!user) return { error: "No user logged in" };

		setLoading(true);
		try {
			const response = await AuthService.updateProfile({
				fullName: updates.fullName,
				avatar: updates.avatar,
			});
			if (response.success && response.data) {
				setUser(response.data.user as User);
				return { data: response.data.user, error: null };
			} else {
				return {
					data: null,
					error: { message: response.message || "Profile update failed" },
				};
			}
		} catch (error) {
			if (error instanceof ApiError) {
				return { data: null, error: { message: error.message } };
			}
			return { data: null, error: { message: "Profile update failed" } };
		} finally {
			setLoading(false);
		}
	};

	const refreshProfile = async () => {
		if (!user) return;
		try {
			const response = await AuthService.getCurrentUser();
			if (response.success && response.data) {
				setUser(response.data.user as User);
			}
		} catch (error) {
			console.error("Profile refresh error:", error);
		}
	};

	const refreshSession = async () => {
		try {
			const response = await AuthService.refreshToken();
			if (response.success && response.data) {
				return { session: { user }, error: null };
			} else {
				return { session: null, error: { message: "Session refresh failed" } };
			}
		} catch (error) {
			return { session: null, error: { message: "Session refresh failed" } };
		}
	};

	const value = {
		user,
		profile: user, // Use user as profile for now
		loading,
		signUp,
		signIn,
		signInWithGoogle,
		signOut,
		updateProfile,
		refreshProfile,
		refreshSession,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}
