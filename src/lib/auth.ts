import { AuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export const authOptions: AuthOptions = {
	providers: [
		GoogleProvider({
			clientId: process.env.GOOGLE_CLIENT_ID || "",
			clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
		}),
		CredentialsProvider({
			name: "credentials",
			credentials: {
				email: { label: "Email", type: "email" },
				password: { label: "Password", type: "password" },
			},
			async authorize(credentials) {
				if (!credentials?.email || !credentials?.password) {
					throw new Error("Email and password required");
				}

				try {
					// Call your Express backend for authentication
					const response = await fetch(`${API_URL}/auth/login`, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							email: credentials.email,
							password: credentials.password,
						}),
					});

					const data = await response.json();

					if (!response.ok || !data.success) {
						throw new Error(data.message || "Invalid credentials");
					}

					// Return user object for NextAuth session
					return {
						id: data.data.user.id,
						email: data.data.user.email,
						name: data.data.user.fullName,
						role: data.data.user.role,
						accessToken: data.data.token,
						refreshToken: data.data.refreshToken,
					};
				} catch (error) {
					console.error("Auth error:", error);
					throw new Error("Authentication failed");
				}
			},
		}),
	],
	callbacks: {
		async signIn({ user, account, profile }) {
			// Handle Google sign-in - create/update user in your backend
			if (account?.provider === "google" && profile?.email) {
				try {
					const response = await fetch(`${API_URL}/auth/google`, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify({
							email: profile.email,
							fullName: profile.name || "Google User",
							googleId: account.providerAccountId,
							avatar: (profile as { picture?: string }).picture,
						}),
					});

					const data = await response.json();
					if (data.success && data.data) {
						// Attach backend tokens to user object
						(user as { accessToken?: string; refreshToken?: string }).accessToken = data.data.token;
						(user as { accessToken?: string; refreshToken?: string }).refreshToken = data.data.refreshToken;
					}
					return true;
				} catch (error) {
					console.error("Google sign-in error:", error);
					return false;
				}
			}
			return true;
		},
		async jwt({ token, user }) {
			if (user) {
				token.id = user.id;
				token.role = (user as { role?: string }).role;
				token.accessToken = (user as { accessToken?: string }).accessToken;
				token.refreshToken = (user as { refreshToken?: string }).refreshToken;
			}
			return token;
		},
		async session({ session, token }) {
			if (session.user) {
				(session.user as { id?: string }).id = token.id as string;
				(session.user as { role?: string }).role = token.role as string;
				(session as { accessToken?: string }).accessToken = token.accessToken as string;
				(session as { refreshToken?: string }).refreshToken = token.refreshToken as string;
			}
			return session;
		},
	},
	pages: {
		signIn: "/", // Use your custom sign-in modal
		error: "/", // Redirect errors to home
	},
	session: {
		strategy: "jwt",
	},
	secret: process.env.NEXTAUTH_SECRET,
};
