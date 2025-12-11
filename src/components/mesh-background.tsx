"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";

export function MeshBackground() {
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

	const diagonal = useMemo(() => {
		return Array.from({ length: 20 }).map((_, i) => ({
			id: i,
			topPct: i * 5,
			rot: 15 + i * 2,
			delay: i * 0.2,
		}));
	}, []);

	const particles = useMemo(() => {
		if (!isMounted)
			return [] as Array<{
				id: number;
				left: number;
				top: number;
				dy: number;
				dx: number;
				dur: number;
				delay: number;
			}>;
		let s = 13579;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		return Array.from({ length: 50 }).map((_, i) => ({
			id: i,
			left: rnd() * 100,
			top: rnd() * 100,
			dy: 20,
			dx: 10,
			dur: 3 + rnd() * 2,
			delay: rnd() * 2,
		}));
	}, [isMounted]);

	return (
		<div className='absolute inset-0 overflow-hidden'>
			{/* Animated Mesh Grid */}
			<motion.div
				className='absolute inset-0'
				style={{
					transform: `translateY(${scrollY * 0.1}px)`,
				}}
			>
				<svg
					className='absolute inset-0 w-full h-full text-yellow-400/10'
					fill='none'
					stroke='currentColor'
					strokeWidth='0.5'
				>
					<defs>
						<pattern
							id='grid'
							width='50'
							height='50'
							patternUnits='userSpaceOnUse'
						>
							<path d='M 50 0 L 0 0 0 50' />
						</pattern>
					</defs>
					<rect width='100%' height='100%' fill='url(#grid)' />
				</svg>
			</motion.div>

			{/* Diagonal Lines */}
			<div className='absolute inset-0'>
				{diagonal.map((line) => (
					<motion.div
						key={line.id}
						className='absolute h-px bg-gradient-to-r from-transparent via-yellow-400/20 to-transparent'
						style={{
							top: `${line.topPct}%`,
							left: "-50%",
							right: "-50%",
							transform: `rotate(${line.rot}deg)`,
						}}
						animate={{
							opacity: [0.1, 0.3, 0.1],
						}}
						transition={{
							duration: 4,
							repeat: Number.POSITIVE_INFINITY,
							delay: line.delay,
						}}
					/>
				))}
			</div>

			{/* Floating Particles */}
			<div className='absolute inset-0'>
				{particles.map((p) => (
					<motion.div
						key={p.id}
						className='absolute w-1 h-1 bg-yellow-400/30 rounded-full'
						style={{
							left: `${p.left}%`,
							top: `${p.top}%`,
						}}
						animate={{
							y: [-p.dy, p.dy, -p.dy],
							x: [-p.dx, p.dx, -p.dx],
							opacity: [0.3, 0.8, 0.3],
						}}
						transition={{
							duration: p.dur,
							repeat: Number.POSITIVE_INFINITY,
							delay: p.delay,
						}}
					/>
				))}
			</div>
		</div>
	);
}
