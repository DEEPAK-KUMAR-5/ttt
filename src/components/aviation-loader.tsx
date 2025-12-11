"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useAnimation } from "framer-motion";
import { Plane } from "lucide-react";

interface AviationLoaderProps {
	onComplete?: () => void;
}

const LOADING_SEQUENCE = [
	"INITIALIZING",
	"LOADING SYSTEMS",
	"CHECKING INSTRUMENTS",
	"PREPARING FLIGHT DATA",
	"READY FOR TAKEOFF",
];

export function AviationLoader({ onComplete }: AviationLoaderProps) {
	const containerRef = useRef<HTMLDivElement>(null);
	const radarRef = useRef<HTMLDivElement>(null);
	const aircraftRef = useRef<HTMLDivElement>(null);
	const progressRef = useRef<HTMLDivElement>(null);
	const [progress, setProgress] = useState(0);
	const [loadingText, setLoadingText] = useState("INITIALIZING");
	const [isMounted, setIsMounted] = useState(false);
	const isMountedRef = useRef(false);
	const controls = useAnimation();

	useEffect(() => {
		// Set mounted state
		setIsMounted(true);
		isMountedRef.current = true;

		return () => {
			isMountedRef.current = false;
		};
	}, []);

	useEffect(() => {
		if (!isMounted) return;

		const startLoading = async () => {
			try {
				// Initial setup - hide elements
				await controls.start({
					opacity: 0,
					scale: 0,
				});

				// 1. Radar sweep entrance
				await controls.start({
					opacity: 1,
					scale: 1,
					rotate: 360,
					transition: { duration: 1.2, delay: 0.3 },
				});

				// 2. Aircraft entrance
				await controls.start({
					opacity: 1,
					scale: 1,
					x: 0,
					transition: { duration: 0.8, delay: -0.6 },
				});

				// 3. Progress bar entrance
				await controls.start({
					opacity: 1,
					scale: 1,
					transition: { duration: 0.6, delay: -0.4 },
				});

				// Progress simulation
				let currentStep = 0;
				const progressInterval = setInterval(() => {
					// Check if component is still mounted before proceeding
					if (!isMountedRef.current) {
						clearInterval(progressInterval);
						return;
					}

					setProgress((prev) => {
						const newProgress = Math.min(prev + 2, 100);

					// Update loading text based on progress
					const stepIndex = Math.floor(
						(newProgress / 100) * LOADING_SEQUENCE.length
					);
					if (
						stepIndex !== currentStep &&
						stepIndex < LOADING_SEQUENCE.length
					) {
						currentStep = stepIndex;
						setLoadingText(LOADING_SEQUENCE[stepIndex]);
					}

						if (newProgress >= 100) {
							clearInterval(progressInterval);
							// Exit animation - only if still mounted
							if (isMountedRef.current) {
								setTimeout(() => {
									// Double-check mounting state before animation
									if (isMountedRef.current) {
										controls
											.start({
												opacity: 0,
												scale: 0.9,
												transition: { duration: 0.8 },
											})
											.then(() => onComplete?.())
											.catch((error) => {
												console.error("Exit animation error:", error);
												onComplete?.();
											});
									}
								}, 500);
							} else {
								// If not mounted, just call onComplete
								onComplete?.();
							}
						}

						return newProgress;
					});
				}, 80);
			} catch (error) {
				console.error("Animation error:", error);
				// Fallback: call onComplete immediately if animation fails
				onComplete?.();
			}
		};

		// Add a small delay to ensure the component is fully mounted
		const timer = setTimeout(() => {
			startLoading();
		}, 100);

		return () => {
			clearTimeout(timer);
			// Cleanup any running intervals
			isMountedRef.current = false;
		};
	}, [isMounted, controls, onComplete]);

	// Don't render until mounted to prevent SSR/CSR mismatch
	if (!isMounted) {
		return (
			<div className='fixed inset-0 z-[100] bg-black flex items-center justify-center'>
				<div className='text-yellow-400 text-lg'>Loading...</div>
			</div>
		);
	}

	return (
		<div
			ref={containerRef}
			className='fixed inset-0 z-[100] bg-black flex items-center justify-center'
		>
			{/* Background grid */}
			<div className='absolute inset-0 opacity-10'>
				<svg className='w-full h-full' fill='none' stroke='currentColor'>
					<defs>
						<pattern
							id='grid'
							width='50'
							height='50'
							patternUnits='userSpaceOnUse'
						>
							<path d='M 50 0 L 0 0 0 50' strokeWidth='0.5' stroke='#FFD400' />
						</pattern>
					</defs>
					<rect width='100%' height='100%' fill='url(#grid)' />
				</svg>
			</div>

			{/* Main loading content */}
			<div className='relative z-10 flex flex-col items-center space-y-8'>
				{/* Radar display */}
				<div className='relative'>
					<motion.div
						ref={radarRef}
						className='w-32 h-32 border-2 border-yellow-400 rounded-full relative overflow-hidden'
						animate={{
							rotate: [0, 360],
						}}
						transition={{
							duration: 3,
							repeat: Number.POSITIVE_INFINITY,
							ease: "linear",
						}}
					>
						{/* Radar sweep */}
						<div className='absolute inset-0'>
							<div className='absolute top-0 left-1/2 w-0.5 h-16 bg-gradient-to-b from-yellow-400 to-transparent origin-bottom transform -translate-x-0.5' />
						</div>
						{/* Radar rings */}
						<div className='absolute inset-4 border border-yellow-400/30 rounded-full' />
						<div className='absolute inset-8 border border-yellow-400/20 rounded-full' />
						<div className='absolute inset-12 border border-yellow-400/10 rounded-full' />
						{/* Center dot */}
						<div className='absolute top-1/2 left-1/2 w-2 h-2 bg-yellow-400 rounded-full transform -translate-x-1/2 -translate-y-1/2' />
					</motion.div>

					{/* Aircraft indicator */}
					<motion.div
						ref={aircraftRef}
						className='absolute -right-8 top-1/2 transform -translate-y-1/2'
						animate={{
							y: [-5, 5],
						}}
						transition={{
							duration: 2,
							repeat: Number.POSITIVE_INFINITY,
							ease: "easeInOut",
							repeatType: "reverse",
						}}
					>
						<Plane className='w-6 h-6 text-yellow-400' />
						<div className='absolute -left-8 top-1/2 w-8 h-0.5 bg-gradient-to-r from-transparent to-yellow-400/50 transform -translate-y-1/2' />
					</motion.div>
				</div>

				{/* Loading text */}
				<div className='text-center space-y-4'>
					<motion.div
						className='loading-text text-yellow-400 text-xl font-bold tracking-wider'
						key={loadingText}
						initial={{ opacity: 1, scaleX: 1 }}
						animate={{ opacity: [1, 0.3, 1], scaleX: [1, 0.95, 1] }}
						transition={{ duration: 0.2 }}
					>
						{loadingText}
					</motion.div>
					<div className='text-white/60 text-sm font-mono'>
						{progress}% COMPLETE
					</div>
				</div>

				{/* Progress bar */}
				<motion.div
					ref={progressRef}
					className='w-64 h-1 bg-gray-800 rounded-full overflow-hidden'
				>
					<motion.div
						className='h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full'
						initial={{ width: "0%" }}
						animate={{ width: `${progress}%` }}
						transition={{ duration: 0.3, ease: "easeOut" }}
					/>
				</motion.div>

				{/* Runway lights */}
				<div className='flex space-x-4 mt-8'>
					{Array.from({ length: 5 }).map((_, i) => (
						<motion.div
							key={i}
							className='w-2 h-2 bg-yellow-400 rounded-full'
							animate={{
								opacity: [0.3, 1, 0.3],
								scale: [0.8, 1.2, 0.8],
							}}
							transition={{
								duration: 0.6,
								delay: i * 0.1 + 1,
								repeat: Number.POSITIVE_INFINITY,
								ease: "easeInOut",
								repeatType: "reverse",
							}}
						/>
					))}
				</div>
			</div>

			{/* Aircraft brand */}
			<div className='absolute bottom-8 left-0 right-0 text-center'>
				<div className='flex items-center justify-center space-x-2 text-yellow-400'>
					<Plane className='w-5 h-5' />
					<span className='text-lg font-bold tracking-wider'>
						ALTITUDE PREP
					</span>
				</div>
				<div className='text-white/40 text-xs mt-1 font-mono tracking-widest'>
					AVIATION EXCELLENCE SYSTEM
				</div>
			</div>

			{/* Scanlines effect */}
			<div className='absolute inset-0 pointer-events-none'>
				<div className='w-full h-full bg-gradient-to-b from-transparent via-yellow-400/5 to-transparent animate-pulse' />
			</div>
		</div>
	);
}
