"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function WireframePlane() {
	const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
	const [isMounted, setIsMounted] = useState(false);

	useEffect(() => {
		setIsMounted(true);
		const handleMouseMove = (e: MouseEvent) => {
			setMousePosition({
				x: (e.clientX / window.innerWidth - 0.5) * 20,
				y: (e.clientY / window.innerHeight - 0.5) * 20,
			});
		};

		window.addEventListener("mousemove", handleMouseMove);
		return () => window.removeEventListener("mousemove", handleMouseMove);
	}, []);

	// Don't render until mounted to prevent SSR/CSR mismatch
	if (!isMounted) {
		return (
			<div className='absolute inset-0 flex items-center justify-center overflow-hidden'>
				<div className='w-96 h-64 border border-yellow-400/30 rounded-lg' />
			</div>
		);
	}

	return (
		<div className='absolute inset-0 flex items-center justify-center overflow-hidden'>
			<motion.div
				className='relative'
				animate={{
					rotateY: mousePosition.x,
					rotateX: -mousePosition.y,
				}}
				transition={{ type: "spring", stiffness: 100, damping: 30 }}
				style={{ perspective: "1000px" }}
			>
				<svg
					width='600'
					height='400'
					viewBox='0 0 600 400'
					className='text-yellow-400/30'
					fill='none'
					stroke='currentColor'
					strokeWidth='0.5'
				>
					{/* Plane Body */}
					<path d='M100 200 L500 200 L480 180 L480 220 Z' />
					<path d='M100 200 L120 190 L480 190 L480 180' />
					<path d='M100 200 L120 210 L480 210 L480 220' />

					{/* Wings */}
					<path d='M200 200 L150 120 L350 120 L300 200' />
					<path d='M200 200 L150 280 L350 280 L300 200' />

					{/* Wing Details */}
					<path d='M180 140 L320 140' />
					<path d='M180 160 L320 160' />
					<path d='M180 240 L320 240' />
					<path d='M180 260 L320 260' />

					{/* Tail */}
					<path d='M480 200 L520 160 L540 180 L500 200' />
					<path d='M480 200 L520 240 L540 220 L500 200' />

					{/* Cockpit */}
					<path d='M100 200 L140 185 L140 215 Z' />

					{/* Engine Details */}
					<circle cx='220' cy='140' r='15' />
					<circle cx='280' cy='140' r='15' />
					<circle cx='220' cy='260' r='15' />
					<circle cx='280' cy='260' r='15' />

					{/* Grid Lines on Wings */}
					<path d='M150 120 L200 200 M170 120 L220 200 M190 120 L240 200' />
					<path d='M150 280 L200 200 M170 280 L220 200 M190 280 L240 200' />
					<path d='M350 120 L300 200 M330 120 L280 200 M310 120 L260 200' />
					<path d='M350 280 L300 200 M330 280 L280 200 M310 280 L260 200' />

					{/* Additional Details */}
					<path d='M160 200 L180 200 M200 200 L220 200 M240 200 L260 200 M280 200 L300 200' />
					<path d='M320 200 L340 200 M360 200 L380 200 M400 200 L420 200 M440 200 L460 200' />
				</svg>

				{/* Animated Points */}
				<motion.div
					className='absolute top-1/2 left-1/4 w-2 h-2 bg-yellow-400 rounded-full'
					animate={{
						scale: [1, 1.5, 1],
						opacity: [0.5, 1, 0.5],
					}}
					transition={{
						duration: 2,
						repeat: Number.POSITIVE_INFINITY,
						delay: 0,
					}}
				/>
				<motion.div
					className='absolute top-1/3 left-1/2 w-2 h-2 bg-yellow-400 rounded-full'
					animate={{
						scale: [1, 1.5, 1],
						opacity: [0.5, 1, 0.5],
					}}
					transition={{
						duration: 2,
						repeat: Number.POSITIVE_INFINITY,
						delay: 0.5,
					}}
				/>
				<motion.div
					className='absolute top-2/3 left-1/2 w-2 h-2 bg-yellow-400 rounded-full'
					animate={{
						scale: [1, 1.5, 1],
						opacity: [0.5, 1, 0.5],
					}}
					transition={{
						duration: 2,
						repeat: Number.POSITIVE_INFINITY,
						delay: 1,
					}}
				/>
			</motion.div>
		</div>
	);
}
