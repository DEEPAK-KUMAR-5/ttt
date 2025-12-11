"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function DigitalGrid() {
	const [pixels, setPixels] = useState<boolean[]>([]);

	useEffect(() => {
		const gridSize = 100; // Reduced from 140
		const initialPixels = Array(gridSize).fill(false);
		setPixels(initialPixels);

		const interval = setInterval(() => {
			setPixels((prev) => prev.map(() => Math.random() > 0.88));
		}, 180); // Slower update (was 130ms)

		return () => clearInterval(interval);
	}, []);

	return (
		<div className='absolute inset-0 opacity-30'>
			{/* Digital Rain Effect */}
			<div
				className='grid gap-px h-full w-full'
				style={{ gridTemplateColumns: "repeat(15, minmax(0, 1fr))" }} // Reduced columns
			>
				{pixels.map((active, i) => (
					<motion.div
						key={i}
						className={`w-1 h-1 ${
							active ? "bg-yellow-400" : "bg-slate-700/20"
						}`}
						animate={{
							opacity: active ? [0, 1, 0] : 0,
							scale: active ? [0.5, 1, 0.5] : 0.5,
						}}
						transition={{ duration: 0.3 }}
					/>
				))}
			</div>

			{/* Scanning Lines */}
			<motion.div
				className='absolute inset-0'
				animate={{
					background: [
						"linear-gradient(90deg, transparent 0%, rgba(255,212,0,0.1) 50%, transparent 100%)",
						"linear-gradient(90deg, transparent 100%, rgba(255,212,0,0.1) 150%, transparent 200%)",
					],
				}}
				transition={{
					duration: 3,
					repeat: Number.POSITIVE_INFINITY,
					ease: "linear",
				}}
			/>
		</div>
	);
}
