import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { ErrorBoundary } from "@/components/error-boundary";
import { AuthProviderWrapper } from "@/components/auth/auth-provider-wrapper";
import { NoScriptFallback } from "@/components/no-script-fallback";
import { BrowserExtensionDetector } from "@/components/browser-extension-detector";
import { MessagePortErrorHandler } from "@/components/message-port-error-handler";

export const metadata: Metadata = {
	title: "AltitudePrep - DGCA Pilot Training Platform",
	description:
		"Comprehensive DGCA pilot training platform with mock tests, question banks, and progress tracking",
	keywords: "DGCA, pilot training, aviation, mock tests, question bank",
	authors: [{ name: "AltitudePrep Team" }],
	robots: "index, follow",
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	maximumScale: 1,
	userScalable: false,
};

export default function RootLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang='en' suppressHydrationWarning={true}>
			<head>
				{/* Prevent browser extensions from interfering */}
				<meta httpEquiv='X-UA-Compatible' content='IE=edge' />
				{/* Disable browser extensions that might interfere */}
				<meta name='disable-extensions' content='true' />
			</head>
			<body className="font-sans">
				<NoScriptFallback />
				<ErrorBoundary>
					<ThemeProvider
						attribute='class'
						defaultTheme='dark'
						enableSystem={false}
						disableTransitionOnChange
					>
						<AuthProviderWrapper>
							<MessagePortErrorHandler />
							<BrowserExtensionDetector />
							{children}
							<Toaster
								position='top-right'
								richColors
								closeButton
								duration={4000}
							/>
						</AuthProviderWrapper>
					</ThemeProvider>
				</ErrorBoundary>
			</body>
		</html>
	);
}
