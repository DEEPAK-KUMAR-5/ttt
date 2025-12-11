"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

export function EnhancedMeshBackground() {
	const [scrollY, setScrollY] = useState(0);
	const [isMounted, setIsMounted] = useState(false);

	useEffect(() => {
		setIsMounted(true);
		const handleScroll = () => {
			// Throttle scroll events to improve performance
			requestAnimationFrame(() => setScrollY(window.scrollY));
		};
		window.addEventListener("scroll", handleScroll, { passive: true });
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	// Precompute random visual elements only on the client to avoid SSR/CSR mismatch
	const diagonalLines = useMemo(() => {
		return Array.from({ length: 30 }).map((_, i) => ({
			id: i,
			topPct: i * 3.33,
			rotation: 25 + i,
			delay: i * 0.1,
		}));
	}, []);

	const floatingElements = useMemo(() => {
		const rand = (seed: number) => {
			// simple LCG for stable randomness across renders within a session
			let s = seed;
			return () => (s = (s * 9301 + 49297) % 233280) / 233280;
		};
		const r = rand(12345);
		return Array.from({ length: 10 }).map((_, i) => ({
			id: i,
			w: 20 + r() * 40,
			h: 20 + r() * 40,
			left: r() * 100,
			top: r() * 100,
			rot: r() * 360,
			dur: 10 + r() * 10,
			delay: r() * 5,
		}));
	}, []);

	const pulsingNodes = useMemo(() => {
		const rand = (seed: number) => {
			let s = seed;
			return () => (s = (s * 9301 + 49297) % 233280) / 233280;
		};
		const r = rand(67890);
		return Array.from({ length: 10 }).map((_, i) => ({
			id: i,
			left: r() * 100,
			top: r() * 100,
			dur: 2 + r() * 3,
			delay: r() * 2,
		}));
	}, []);

	// Don't render until mounted to prevent SSR/CSR mismatch
	if (!isMounted) {
		return <div className='absolute inset-0 bg-black' />;
	}

	return (
		<div className='absolute inset-0 overflow-hidden'>
			{/* Enhanced Grid Pattern */}
			<motion.div
				className='absolute inset-0 opacity-40'
				style={{
					transform: `translateY(${scrollY * 0.1}px)`,
				}}
			>
				<svg
					className='absolute inset-0 w-full h-full text-yellow-400/30'
					fill='none'
					stroke='currentColor'
					strokeWidth='0.5'
				>
					<defs>
						<pattern
							id='enhanced-grid'
							width='40'
							height='40'
							patternUnits='userSpaceOnUse'
						>
							<path d='M 40 0 L 0 0 0 40' />
							<circle cx='0' cy='0' r='1' fill='currentColor' opacity='0.3' />
						</pattern>
					</defs>
					<rect width='100%' height='100%' fill='url(#enhanced-grid)' />
				</svg>
			</motion.div>

			{/* Diagonal Scan Lines */}
			<div className='absolute inset-0 opacity-20'>
				{diagonalLines.map((line) => (
					<motion.div
						key={line.id}
						className='absolute h-px bg-gradient-to-r from-transparent via-yellow-400/40 to-transparent'
						style={{
							top: `${line.topPct}%`,
							left: "-100%",
							right: "-100%",
							transform: `rotate(${line.rotation}deg)`,
						}}
						animate={{
							opacity: [0.1, 0.6, 0.1],
							x: [0, 10, 0],
						}}
						transition={{
							duration: 6,
							repeat: Number.POSITIVE_INFINITY,
							delay: line.delay,
						}}
					/>
				))}
			</div>

			{/* Floating Technical Elements */}
			<div className='absolute inset-0 opacity-30'>
				{floatingElements.map((el) => (
					<motion.div
						key={el.id}
						className='absolute border border-yellow-400/20'
						style={{
							width: `${el.w}px`,
							height: `${el.h}px`,
							left: `${el.left}%`,
							top: `${el.top}%`,
							transform: `rotate(${el.rot}deg)`,
						}}
						animate={{
							rotate: [0, 360],
							opacity: [0.2, 0.6, 0.2],
						}}
						transition={{
							duration: el.dur,
							repeat: Number.POSITIVE_INFINITY,
							delay: el.delay,
						}}
					/>
				))}
			</div>

			{/* Pulsing Nodes */}
			<div className='absolute inset-0'>
				{pulsingNodes.map((n) => (
					<motion.div
						key={n.id}
						className='absolute w-2 h-2 bg-yellow-400/40 rounded-full'
						style={{
							left: `${n.left}%`,
							top: `${n.top}%`,
						}}
						animate={{
							scale: [1, 1.5, 1],
							opacity: [0.4, 0.8, 0.4],
						}}
						transition={{
							duration: n.dur,
							repeat: Number.POSITIVE_INFINITY,
							delay: n.delay,
						}}
					/>
				))}
			</div>
		</div>
	);
}
