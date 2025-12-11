"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { BookOpen, Target, Trophy, Users } from "lucide-react";
import { EnhancedMeshBackground } from "./enhanced-mesh-background";
import { useMemo, useRef, useState, useEffect } from "react";
import { Tilt3D } from "./tilt-3d";

export function ParallaxFeaturesSection() {
	const ref = useRef<HTMLDivElement>(null);
	const [animationsEnabled, setAnimationsEnabled] = useState(false);

	// Enable animations after initial render to improve load performance
	useEffect(() => {
		const timer = setTimeout(() => setAnimationsEnabled(true), 200);
		return () => clearTimeout(timer);
	}, []);
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start end", "end start"],
	});

	const y1 = useTransform(scrollYProgress, [0, 1], [100, -100]);
	const y2 = useTransform(scrollYProgress, [0, 1], [200, -200]);
	const rotateX = useTransform(scrollYProgress, [0, 1], [10, -10]);
	const rotateY = useTransform(scrollYProgress, [0, 1], [-5, 5]);

	const features = [
		{
			number: "01",
			icon: BookOpen,
			title: "Comprehensive Question Bank",
			description:
				"5,000+ DGCA-aligned questions with detailed explanations and visual aids",
		},
		{
			number: "02",
			icon: Target,
			title: "Precision Analytics",
			description:
				"Advanced performance tracking with knowledge gap identification",
		},
		{
			number: "03",
			icon: Trophy,
			title: "Achievement System",
			description:
				"Gamified learning with progress rewards and peer competitions",
		},
		{
			number: "04",
			icon: Users,
			title: "Expert Community",
			description:
				"Connect with certified instructors and aviation professionals",
		},
	];

	const floating = useMemo(() => {
		let s = 998877;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		return Array.from({ length: 4 }).map((_, i) => ({
			id: i,
			w: 80 + rnd() * 120,
			h: 80 + rnd() * 120,
			left: rnd() * 100,
			top: rnd() * 100,
			rotX: rnd() * 360,
			rotY: rnd() * 360,
			rotZ: rnd() * 360,
			dur: 15 + rnd() * 10,
			delay: rnd() * 5,
		}));
	}, []);

	return (
		<section
			ref={ref}
			className='relative py-20 bg-black overflow-hidden'
			style={{ perspective: "1000px" }}
		>
			{/* Background with parallax */}
			<motion.div style={{ y: y2 }}>
				<EnhancedMeshBackground />
			</motion.div>
			<div className='absolute inset-0 bg-black/40' />

			{/* 3D Background Elements */}
			<motion.div
				style={{ y: y1, rotateX, rotateY }}
				className='absolute inset-0 pointer-events-none'
			>
				{floating.map((el) => (
					<motion.div
						key={el.id}
						className='absolute border border-yellow-400/10'
						style={{
							width: `${el.w}px`,
							height: `${el.h}px`,
							left: `${el.left}%`,
							top: `${el.top}%`,
							transformStyle: "preserve-3d",
							transform: `rotateX(${el.rotX}deg) rotateY(${el.rotY}deg) rotateZ(${el.rotZ}deg)`,
						}}
						animate={
							animationsEnabled
								? {
										rotateX: [0, 360],
										rotateY: [0, 360],
										rotateZ: [0, 360],
										opacity: [0.1, 0.3, 0.1],
								  }
								: {}
						}
						transition={{
							duration: el.dur,
							repeat: Number.POSITIVE_INFINITY,
							delay: el.delay,
						}}
					/>
				))}
			</motion.div>

			<div className='relative z-10 max-w-7xl mx-auto px-6'>
				<motion.div
					initial={{ opacity: 0, y: 20, rotateX: -15 }}
					whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
					transition={{ duration: 0.8 }}
					viewport={{ once: true }}
					className='text-center mb-16'
					style={{ transformStyle: "preserve-3d" }}
				>
					<div className='flex items-center justify-center space-x-2 text-yellow-400 text-xs font-semibold mb-6 tracking-widest uppercase'>
						<div className='w-8 h-0.5 bg-yellow-400' />
						<span
							style={{
								fontFamily:
									"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
							}}
						>
							Platform Capabilities
						</span>
						<div className='w-8 h-0.5 bg-yellow-400' />
					</div>
					<h2
						className='text-3xl lg:text-4xl font-bold text-white mb-6 tracking-tight leading-tight'
						style={{
							fontFamily:
								"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
							textShadow: "0 4px 8px rgba(0,0,0,0.3)",
						}}
					>
						Advanced Learning
						<br />
						<span className='text-yellow-400'>Technologies</span>
					</h2>
					<p
						className='text-gray-400 text-base max-w-2xl mx-auto leading-relaxed'
						style={{
							fontFamily:
								"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
						}}
					>
						Cutting-edge aviation education technology designed to deliver
						unparalleled exam preparation experience
					</p>
				</motion.div>

				<div className='grid md:grid-cols-2 lg:grid-cols-4 gap-8'>
					{features.map((feature, index) => (
						<motion.div
							key={feature.number}
							initial={{ opacity: 0, y: 30, rotateX: -20 }}
							whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
							transition={{ duration: 0.6, delay: index * 0.1 }}
							viewport={{ once: true }}
							className='group relative'
							style={{ transformStyle: "preserve-3d" }}
							whileHover={{
								scale: 1.05,
								rotateY: 5,
								z: 30,
							}}
						>
							<Tilt3D
								className='bg-black/70 backdrop-blur-sm border border-yellow-400/30 p-6 rounded-lg h-full hover:border-yellow-400/50 transition-all duration-300 hover:bg-black/80'
								intensity={0.7}
								maxTiltDeg={10}
								perspectivePx={900}
							>
								<div
									className='bg-black/70 backdrop-blur-sm border border-yellow-400/30 p-6 rounded-lg h-full hover:border-yellow-400/50 transition-all duration-300 hover:bg-black/80'
									style={{
										boxShadow:
											"0 10px 30px rgba(0,0,0,0.3), 0 0 20px rgba(255,212,0,0.05)",
										transformStyle: "preserve-3d",
									}}
								>
									<div className='flex items-center justify-between mb-6'>
										<span
											className='text-yellow-400 text-sm font-bold border border-yellow-400/40 px-2 py-1 rounded group-hover:border-yellow-400/70 transition-colors tabular-nums'
											style={{
												fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
											}}
										>
											{feature.number}
										</span>
										<div className='relative'>
											<feature.icon className='w-6 h-6 text-yellow-400 group-hover:scale-110 transition-transform duration-300' />
											<div className='absolute -top-1 -right-1 w-1.5 h-1.5 bg-yellow-400 rounded-full opacity-0 group-hover:opacity-100 animate-pulse transition-opacity' />
										</div>
									</div>
									<h3
										className='text-white text-lg font-semibold mb-3 group-hover:text-yellow-400 transition-colors'
										style={{
											fontFamily:
												"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										}}
									>
										{feature.title}
									</h3>
									<p
										className='text-gray-400 text-sm font-medium leading-relaxed'
										style={{
											fontFamily:
												"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										}}
									>
										{feature.description}
									</p>

									<div className='absolute bottom-0 left-0 w-0 h-px bg-yellow-400 group-hover:w-full transition-all duration-500 js-underline origin-left scale-x-0' />
								</div>
							</Tilt3D>
						</motion.div>
					))}
				</div>
			</div>
		</section>
	);
}
