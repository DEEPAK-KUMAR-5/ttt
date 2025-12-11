"use client";

import { motion } from "framer-motion";
import { Plane, Compass } from "lucide-react";
import { useEffect, useState } from "react";

interface AviationLoadingProps {
	message?: string;
	fullScreen?: boolean;
}

export function AviationLoading({
	message = "Taking off...",
	fullScreen = true,
}: AviationLoadingProps) {
	const [dots, setDots] = useState("");

	useEffect(() => {
		const interval = setInterval(() => {
			setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
		}, 500);

		return () => clearInterval(interval);
	}, []);

	const containerClass = fullScreen
		? "fixed inset-0 z-50 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center"
		: "flex items-center justify-center p-8";

	return (
		<div className={containerClass}>
			<div className='relative'>
				{/* Runway */}
				<div className='absolute bottom-0 left-1/2 transform -translate-x-1/2 w-64 h-2 bg-gradient-to-r from-transparent via-yellow-400/30 to-transparent'>
					<div className='absolute inset-0 bg-gradient-to-r from-transparent via-yellow-400/60 to-transparent animate-pulse' />
				</div>

				{/* Radar Circle */}
				<motion.div
					className='absolute inset-0 w-32 h-32 border-2 border-yellow-400/20 rounded-full'
					initial={{ scale: 0.8, opacity: 0.3 }}
					animate={{
						scale: [0.8, 1.2, 0.8],
						opacity: [0.3, 0.1, 0.3],
					}}
					transition={{
						duration: 3,
						repeat: Infinity,
						ease: "easeInOut",
					}}
				/>

				{/* Compass Background */}
				<motion.div
					className='w-32 h-32 flex items-center justify-center'
					initial={{ rotate: 0 }}
					animate={{ rotate: 360 }}
					transition={{
						duration: 8,
						repeat: Infinity,
						ease: "linear",
					}}
				>
					<Compass className='w-20 h-20 text-yellow-400/30' />
				</motion.div>

				{/* Flying Plane */}
				<motion.div
					className='absolute inset-0 flex items-center justify-center'
					initial={{ rotate: -45 }}
					animate={{
						rotate: [-45, 0, 45, 0, -45],
						scale: [1, 1.1, 1, 0.9, 1],
					}}
					transition={{
						duration: 4,
						repeat: Infinity,
						ease: "easeInOut",
					}}
				>
					<Plane className='w-8 h-8 text-yellow-400' />
				</motion.div>

				{/* Altitude Indicators */}
				<div className='absolute -right-16 top-0 space-y-2'>
					{[1, 2, 3, 4, 5].map((i) => (
						<motion.div
							key={i}
							className='w-8 h-0.5 bg-yellow-400/40'
							initial={{ scaleX: 0 }}
							animate={{ scaleX: [0, 1, 0] }}
							transition={{
								duration: 2,
								delay: i * 0.2,
								repeat: Infinity,
								ease: "easeInOut",
							}}
						/>
					))}
				</div>

				{/* Loading Text */}
				<motion.div
					className='absolute -bottom-16 left-1/2 transform -translate-x-1/2 text-center'
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.5 }}
				>
					<div className='text-yellow-400 font-semibold text-lg mb-2'>
						{message}
						{dots}
					</div>
					<div className='text-slate-400 text-sm'>
						Preparing your flight dashboard
					</div>
				</motion.div>

				{/* Flight Path */}
				<motion.div
					className='absolute -left-20 top-1/2 w-40 h-0.5'
					initial={{
						background: "linear-gradient(90deg, transparent, transparent)",
					}}
					animate={{
						background: [
							"linear-gradient(90deg, transparent, transparent)",
							"linear-gradient(90deg, transparent, rgba(251, 191, 36, 0.4), transparent)",
							"linear-gradient(90deg, transparent, transparent)",
						],
					}}
					transition={{
						duration: 2,
						repeat: Infinity,
						ease: "easeInOut",
					}}
				/>
			</div>
		</div>
	);
}

export function PageTransition({ children }: { children: React.ReactNode }) {
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const timer = setTimeout(() => {
			setIsLoading(false);
		}, 1500);

		return () => clearTimeout(timer);
	}, []);

	if (isLoading) {
		return <AviationLoading message='Loading...' />;
	}

	return (
		<motion.div
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5 }}
		>
			{children}
		</motion.div>
	);
}
