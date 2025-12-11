"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

export function GlitchEffect({ isActive }: { isActive: boolean }) {
	const glitchLines = useMemo(() => {
		if (!isActive)
			return [] as Array<{
				id: number;
				height: number;
				top: number;
				delay: number;
			}>;
		let s = 224466;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		return Array.from({ length: 50 }, (_, i) => ({
			id: i,
			height: rnd() * 4 + 1,
			top: rnd() * 100,
			delay: rnd() * 0.5,
		}));
	}, [isActive]);

	const glitchBlocks = useMemo(() => {
		if (!isActive) return [];
		let s = 334455;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		return Array.from({ length: 20 }).map((_, i) => ({
			width: rnd() * 100 + 50,
			height: rnd() * 20 + 5,
			left: rnd() * 100,
			top: rnd() * 100,
			xDelta: rnd() * 20 - 10,
			delay: rnd() * 0.5,
			id: i,
		}));
	}, [isActive]);

	if (!isActive) return null;

	return (
		<div className='absolute inset-0 overflow-hidden'>
			{/* Static noise overlay */}
			<motion.div
				className='absolute inset-0 opacity-20'
				animate={{
					background: [
						"radial-gradient(circle, rgba(255,212,0,0.1) 1px, transparent 1px)",
						"radial-gradient(circle, rgba(255,212,0,0.2) 1px, transparent 1px)",
						"radial-gradient(circle, rgba(255,212,0,0.1) 1px, transparent 1px)",
					],
				}}
				transition={{ duration: 0.1, repeat: Number.POSITIVE_INFINITY }}
				style={{ backgroundSize: "4px 4px" }}
			/>

			{/* Horizontal glitch lines */}
			{glitchLines.map((line) => (
				<motion.div
					key={line.id}
					className='absolute left-0 right-0 bg-yellow-400/30'
					style={{
						height: `${line.height}px`,
						top: `${line.top}%`,
					}}
					initial={{ x: "-100%" }}
					animate={{ x: ["100%", "-100%"] }}
					transition={{
						duration: 0.1,
						delay: line.delay,
						repeat: Number.POSITIVE_INFINITY,
						repeatDelay: Math.random() * 2,
					}}
				/>
			))}

			{/* RGB split effect */}
			<motion.div
				className='absolute inset-0 mix-blend-screen'
				animate={{
					filter: [
						"hue-rotate(0deg) saturate(1)",
						"hue-rotate(90deg) saturate(2)",
						"hue-rotate(180deg) saturate(1)",
						"hue-rotate(270deg) saturate(2)",
						"hue-rotate(360deg) saturate(1)",
					],
				}}
				transition={{ duration: 0.2, repeat: Number.POSITIVE_INFINITY }}
			/>

			{/* Digital corruption blocks */}
			<div className='absolute inset-0'>
				{glitchBlocks.map((block) => {
					const repeatDelay = Math.random() * 1;
					return (
						<motion.div
							key={block.id}
							className='absolute bg-yellow-400/20'
							style={{
								width: `${block.width}px`,
								height: `${block.height}px`,
								left: `${block.left}%`,
								top: `${block.top}%`,
							}}
							animate={{ opacity: [0, 1, 0], x: [0, block.xDelta] }}
							transition={{
								duration: 0.1,
								delay: block.delay,
								repeat: Number.POSITIVE_INFINITY,
								repeatDelay,
							}}
						/>
					);
				})}
			</div>
		</div>
	);
}
