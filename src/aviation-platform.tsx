"use client";

import { useState } from "react";
import { GlitchNavbar } from "./components/glitch-navbar";
import { AviationLoader } from "./components/aviation-loader";
import { MainLayout } from "./components/layout/main-layout";
import dynamic from "next/dynamic";

// Dynamically import ScrollProgress to avoid SSR scroll measurement issues
const ScrollProgress = dynamic(
	() =>
		import("./components/scroll-progress").then((m) => ({
			default: m.ScrollProgress,
		})),
	{
		ssr: false,
		loading: () => null, // No loading UI needed for scroll progress
	}
);

// Lazy-load heavier, below-the-fold sections to improve interactivity without delaying above-the-fold SSR
const ParallaxHeroSection = dynamic(
	() =>
		import("./components/parallax-hero-section").then(
			(m) => m.ParallaxHeroSection
		),
	{
		loading: () => (
			<div className='min-h-screen bg-black flex items-center justify-center'>
				<div className='text-yellow-400 text-lg'>Loading...</div>
			</div>
		),
	}
);

const ParallaxFeaturesSection = dynamic(
	() =>
		import("./components/parallax-features-section").then(
			(m) => m.ParallaxFeaturesSection
		),
	{
		ssr: false,
		loading: () => (
			<div className='py-20 bg-black flex items-center justify-center'>
				<div className='text-yellow-400 text-lg'>Loading features...</div>
			</div>
		),
	}
);
import { CTASection } from "./components/cta-section";
import { Footer } from "./components/footer";
import { ErrorBoundary } from "./components/error-boundary";
import { Suspense } from "react";

export default function AviationPlatform() {
	const [isLoading, setIsLoading] = useState(true);

	const handleLoadingComplete = () => {
		setIsLoading(false);
	};

	if (isLoading) {
		return <AviationLoader onComplete={handleLoadingComplete} />;
	}

	return (
		<MainLayout showNavbar={true} showScrollProgress={true}>
			<ErrorBoundary>
				<Suspense
					fallback={
						<div className='min-h-screen bg-black flex items-center justify-center'>
							<div className='text-yellow-400 text-lg'>Loading...</div>
						</div>
					}
				>
					<ParallaxHeroSection />
				</Suspense>
			</ErrorBoundary>
			<ErrorBoundary>
				<Suspense
					fallback={
						<div className='py-20 bg-black flex items-center justify-center'>
							<div className='text-yellow-400 text-lg'>Loading features...</div>
						</div>
					}
				>
					<ParallaxFeaturesSection />
				</Suspense>
			</ErrorBoundary>
			<CTASection />
			<Footer />
		</MainLayout>
	);
}
