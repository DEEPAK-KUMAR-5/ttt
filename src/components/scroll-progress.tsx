"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";

export function ScrollProgress() {
	const [scrollProgress, setScrollProgress] = useState(0);
	const [isVisible, setIsVisible] = useState(false);

	useEffect(() => {
		// Delay visibility to prevent initial performance issues
		const visibilityTimer = setTimeout(() => setIsVisible(true), 300);

		// Manual scroll tracking to avoid framer-motion scroll measurement issues
		const handleScroll = () => {
			if (!isVisible) return;

			const scrollTop =
				window.pageYOffset || document.documentElement.scrollTop;
			const scrollHeight =
				document.documentElement.scrollHeight - window.innerHeight;
			const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
			setScrollProgress(Math.round(Math.max(0, Math.min(100, progress))));
		};

		// Throttled scroll handler
		let ticking = false;
		const throttledScroll = () => {
			if (!ticking) {
				requestAnimationFrame(() => {
					handleScroll();
					ticking = false;
				});
				ticking = true;
			}
		};

		// Add scroll listener after visibility delay
		const scrollTimer = setTimeout(() => {
			window.addEventListener("scroll", throttledScroll, { passive: true });
			handleScroll(); // Initial calculation
		}, 300);

		return () => {
			clearTimeout(visibilityTimer);
			clearTimeout(scrollTimer);
			window.removeEventListener("scroll", throttledScroll);
		};
	}, [isVisible]);

	// Don't render until visible
	if (!isVisible) {
		return null;
	}

	const circumference = 2 * Math.PI * 18;
	const strokeDasharray = circumference;
	const strokeDashoffset =
		circumference - (scrollProgress / 100) * circumference;

	return (
		<div className='fixed bottom-6 right-6 z-50'>
			<div className='flex items-center space-x-3'>
				<div className='text-right'>
					<div
						className='text-yellow-400 text-xs font-semibold tracking-wider uppercase'
						style={{
							fontFamily:
								"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
						}}
					>
						Progress
					</div>
					<div
						className='text-white text-base font-bold tabular-nums'
						style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
					>
						{String(scrollProgress).padStart(2, "0")}%
					</div>
				</div>
				<div className='relative w-11 h-11'>
					<svg className='w-11 h-11 transform -rotate-90' viewBox='0 0 40 40'>
						<circle
							cx='20'
							cy='20'
							r='18'
							fill='none'
							stroke='rgba(255,212,0,0.2)'
							strokeWidth='2'
						/>
						<circle
							cx='20'
							cy='20'
							r='18'
							fill='none'
							stroke='#FFD400'
							strokeWidth='2'
							strokeLinecap='round'
							style={{
								strokeDasharray,
								strokeDashoffset,
								transition: "stroke-dashoffset 0.1s ease-out",
							}}
						/>
					</svg>
					<motion.div
						className='absolute inset-0 flex items-center justify-center'
						initial={{ scale: 0.8, opacity: 0.6 }}
						animate={{ scale: [0.8, 1, 0.8], opacity: [0.6, 1, 0.6] }}
						transition={{
							duration: 2.4,
							repeat: Number.POSITIVE_INFINITY,
							ease: "easeInOut",
						}}
					>
						<div className='w-2 h-2 bg-yellow-400 rounded-full' />
					</motion.div>
				</div>
			</div>
		</div>
	);
}
