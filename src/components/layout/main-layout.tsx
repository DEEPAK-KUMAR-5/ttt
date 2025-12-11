"use client";

import { GlitchNavbar } from "../../components/glitch-navbar";
import { AviationLoading } from "../../components/ui/aviation-loading";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import dynamic from "next/dynamic";

// Dynamically import ScrollProgress to avoid SSR scroll measurement issues
const ScrollProgress = dynamic(
	() =>
		import("../scroll-progress").then((m) => ({
			default: m.ScrollProgress,
		})),
	{ ssr: false }
);

interface MainLayoutProps {
	children: ReactNode;
	showNavbar?: boolean;
	showScrollProgress?: boolean;
	loading?: boolean;
}

export function MainLayout({
	children,
	showNavbar = true,
	showScrollProgress = false,
	loading = false,
}: MainLayoutProps) {
	const pathname = usePathname();
	const isAdminPage = pathname?.startsWith("/admin");
	const isDashboardPage = pathname?.startsWith("/dashboard");
	const isAuthPage = pathname?.startsWith("/auth");

	if (loading) {
		return <AviationLoading />;
	}

	return (
		<div className='min-h-screen bg-black relative'>
			{showScrollProgress && <ScrollProgress />}
			{showNavbar && <GlitchNavbar />}
			<div className={isAdminPage || isDashboardPage ? "min-h-screen" : ""}>
				{children}
			</div>
		</div>
	);
}
