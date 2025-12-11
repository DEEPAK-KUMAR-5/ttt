"use client";

import {
	motion,
	useScroll,
	useTransform,
	useMotionValueEvent,
} from "framer-motion";
import { Button } from "../components/ui/button";
import { ArrowRight, Play, Zap, Target, LogIn } from "lucide-react";
import { EnhancedMeshBackground } from "./enhanced-mesh-background";
import { WireframePlane } from "./wireframe-plane";
import { useMemo, useRef, useState, useEffect } from "react";
import { Tilt3D } from "./tilt-3d";
import { useAuth } from "../contexts/auth-context";
import { AuthModal } from "../components/auth/auth-modal";
import { useRouter } from "next/navigation";

export function ParallaxHeroSection() {
	const ref = useRef<HTMLDivElement>(null);
	const [animationsEnabled, setAnimationsEnabled] = useState(false);
	const [authModalOpen, setAuthModalOpen] = useState(false);
	const { user } = useAuth();
	const router = useRouter();

	// Enable animations after initial render to improve load performance
	useEffect(() => {
		const timer = setTimeout(() => setAnimationsEnabled(true), 100);
		return () => clearTimeout(timer);
	}, []);
	const { scrollYProgress } = useScroll({
		target: ref,
		offset: ["start start", "end start"],
	});

	const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
	const y2 = useTransform(scrollYProgress, [0, 1], [0, -400]);
	const y3 = useTransform(scrollYProgress, [0, 1], [0, -100]);
	const rotateX = useTransform(scrollYProgress, [0, 1], [0, 15]);
	const rotateY = useTransform(scrollYProgress, [0, 1], [0, -10]);
	const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

	// Slight parallax spring on scroll for the headline container to add depth
	useMotionValueEvent(scrollYProgress, "change", () => { });

	const particles = useMemo(() => {
		let s = 556677;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		return Array.from({ length: 12 }).map((_, i) => ({
			id: i,
			left: rnd() * 100,
			top: rnd() * 100,
		}));
	}, []);

	return (
		<>
			<section
				ref={ref}
				className='relative min-h-screen bg-black overflow-hidden'
				style={{ perspective: "1000px" }}
			>
				{/* Background Layer - Slowest */}
				<motion.div style={{ y: y3 }} className='absolute inset-0'>
					<EnhancedMeshBackground />
				</motion.div>

				{/* Overlay */}
				<div className='absolute inset-0 bg-black/60' />

				{/* Floating 3D Elements */}
				<motion.div
					style={{ y: y2, rotateX, rotateY, scale }}
					className='absolute inset-0 pointer-events-none'
				>
					{/* 3D Geometric Shapes */}
					<div
						className='absolute top-20 left-10 w-32 h-32 border border-yellow-400/20 transform rotate-45'
						style={{
							transformStyle: "preserve-3d",
							transform: "rotateX(45deg) rotateY(45deg)",
						}}
					/>
					<div
						className='absolute top-40 right-20 w-24 h-24 border border-yellow-400/30 transform rotate-12'
						style={{
							transformStyle: "preserve-3d",
							transform: "rotateX(-30deg) rotateY(60deg)",
						}}
					/>
					<div
						className='absolute bottom-40 left-1/4 w-16 h-16 border border-yellow-400/25 transform rotate-45'
						style={{
							transformStyle: "preserve-3d",
							transform: "rotateX(60deg) rotateY(-45deg)",
						}}
					/>

					{/* Floating Particles with 3D effect */}
					{particles.map((p) => (
						<motion.div
							key={p.id}
							className='absolute w-2 h-2 bg-yellow-400/40 rounded-full'
							style={{
								left: `${p.left}%`,
								top: `${p.top}%`,
								transformStyle: "preserve-3d",
							}}
							animate={
								animationsEnabled
									? {
										y: [-15, 15, -15],
										x: [-8, 8, -8],
										scale: [0.8, 1.2, 0.8],
										opacity: [0.3, 0.8, 0.3],
									}
									: {}
							}
							transition={{
								duration: 4 + Math.random() * 2,
								repeat: Number.POSITIVE_INFINITY,
								delay: Math.random() * 2,
							}}
						/>
					))}
				</motion.div>

				{/* Main Content Layer */}
				<motion.div
					style={{ y: y1 }}
					className='relative z-10 max-w-7xl mx-auto px-6 pt-32 pb-20'
				>
					<div className='grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]'>
						<div className='space-y-8'>
							<motion.div
								initial={{ opacity: 0, y: 20, rotateX: -15 }}
								animate={{ opacity: 1, y: 0, rotateX: 0 }}
								transition={{ duration: 0.8 }}
								className='space-y-4'
								style={{ transformStyle: "preserve-3d" }}
							>
								<h1
									className='text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight'
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										textShadow: "0 4px 8px rgba(0,0,0,0.3)",
									}}
								>
									THE MOST
									<br />
									<span className='text-yellow-400'>ADVANCED</span>
									<br />
									DGCA PREPARATION PLATFORM
								</h1>
							</motion.div>

							<motion.p
								initial={{ opacity: 0, y: 20, rotateX: -10 }}
								animate={{ opacity: 1, y: 0, rotateX: 0 }}
								transition={{ duration: 0.8, delay: 0.2 }}
								className='text-gray-300 text-lg font-medium max-w-md leading-relaxed'
								style={{
									fontFamily:
										"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									transformStyle: "preserve-3d",
								}}
							>
								Master DGCA CPL and AME examinations with precision-engineered
								learning technology and comprehensive assessment tools.
							</motion.p>

							<motion.div
								initial={{ opacity: 0, y: 20, rotateX: -5 }}
								animate={{ opacity: 1, y: 0, rotateX: 0 }}
								transition={{ duration: 0.8, delay: 0.4 }}
								className='flex flex-col sm:flex-row gap-4'
								style={{ transformStyle: "preserve-3d" }}
							>
								<motion.div
									className='bg-yellow-400 text-black hover:bg-yellow-500 px-6 font-semibold text-base shadow-lg shadow-yellow-400/20 transform hover:scale-105 transition-transform'
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										boxShadow: "0 8px 16px rgba(255,212,0,0.3)",
									}}
									whileHover={{ y: -2 }}
								>
									<Button
										size='lg'
										className='bg-transparent hover:bg-transparent px-0 text-inherit'
										onClick={() => {
											if (user) {
												router.push("/test/mock");
											} else {
												setAuthModalOpen(true);
											}
										}}
									>
										<Zap className='mr-2 w-4 h-4' />
										Start Mock Test
										<ArrowRight className='ml-2 w-4 h-4' />
									</Button>
								</motion.div>
								<motion.div
									className='border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black bg-transparent backdrop-blur-sm font-semibold text-base transform hover:scale-105 transition-transform'
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										boxShadow: "0 4px 8px rgba(255,212,0,0.1)",
									}}
									whileHover={{ y: -2 }}
								>
									<Button
										size='lg'
										variant='outline'
										className='border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black bg-transparent px-6 text-inherit'
										onClick={() => {
											if (user) {
												router.push("/dashboard");
											} else {
												setAuthModalOpen(true);
											}
										}}
									>
										<LogIn className='mr-2 w-4 h-4' />
										{user ? "Go to Dashboard" : "Login / Sign Up"}
									</Button>
								</motion.div>
							</motion.div>

							<motion.div
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.8, delay: 0.6 }}
								className='grid grid-cols-3 gap-6 pt-8 border-t border-yellow-400/20'
								style={{ transformStyle: "preserve-3d" }}
							>
								{[
									{ value: "95%", label: "Success Rate" },
									{ value: "10,000+", label: "Certified Pilots" },
									{ value: "24/7", label: "Expert Support" },
								].map((stat, index) => (
									<motion.div
										key={stat.label}
										whileHover={{
											scale: 1.05,
											rotateY: 5,
											z: 20,
										}}
										style={{ transformStyle: "preserve-3d" }}
										className='transform transition-all duration-300'
									>
										<div
											className='text-2xl font-bold text-yellow-400 tabular-nums'
											style={{
												fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
											}}
										>
											{stat.value}
										</div>
										<div
											className='text-xs text-gray-400 font-medium tracking-wide uppercase'
											style={{
												fontFamily:
													"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
											}}
										>
											{stat.label}
										</div>
									</motion.div>
								))}
							</motion.div>
						</div>

						<motion.div
							className='relative'
							style={{ y: y2, transformStyle: "preserve-3d" }}
						>
							<motion.div
								initial={{ opacity: 0, scale: 0.8, rotateY: -30 }}
								animate={{ opacity: 1, scale: 1, rotateY: 0 }}
								transition={{ duration: 1, delay: 0.6 }}
								className='relative'
								style={{ transformStyle: "preserve-3d" }}
							>
								<Tilt3D
									className='relative h-96'
									intensity={0.9}
									maxTiltDeg={12}
									perspectivePx={1000}
								>
									<div style={{ transformStyle: "preserve-3d" }}>
										<WireframePlane />
									</div>
								</Tilt3D>

								{/* 3D Floating Cards */}
								<div className='absolute -top-8 -left-8 space-y-6'>
									<motion.div
										className='bg-black/80 backdrop-blur-sm border border-yellow-400/30 p-5 rounded-lg w-72'
										animate={{
											y: [0, -10, 0],
											rotateX: [0, 5, 0],
											rotateY: [0, -2, 0],
										}}
										transition={{
											duration: 3,
											repeat: Number.POSITIVE_INFINITY,
										}}
										style={{
											transformStyle: "preserve-3d",
											boxShadow:
												"0 20px 40px rgba(0,0,0,0.3), 0 0 20px rgba(255,212,0,0.1)",
										}}
										whileHover={{
											scale: 1.05,
											rotateY: 10,
											z: 30,
										}}
									>
										<div className='flex items-center justify-between mb-3'>
											<span
												className='text-yellow-400 text-sm font-bold border border-yellow-400/40 px-2 py-1 rounded tabular-nums'
												style={{
													fontFamily:
														"'JetBrains Mono', 'Fira Code', monospace",
												}}
											>
												01
											</span>
											<Target className='w-5 h-5 text-yellow-400' />
										</div>
										<h3
											className='text-white text-base font-semibold mb-2 tracking-wide'
											style={{
												fontFamily:
													"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
											}}
										>
											Real-time Performance Analytics
										</h3>
										<p
											className='text-gray-400 text-sm font-medium leading-relaxed'
											style={{
												fontFamily:
													"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
											}}
										>
											Advanced monitoring systems track progress across all DGCA
											subjects with precision insights
										</p>
									</motion.div>

									<motion.div
										className='bg-black/80 backdrop-blur-sm border border-yellow-400/30 p-5 rounded-lg w-72 ml-8'
										animate={{
											y: [0, 10, 0],
											rotateX: [0, -5, 0],
											rotateY: [0, 2, 0],
										}}
										transition={{
											duration: 3,
											repeat: Number.POSITIVE_INFINITY,
											delay: 1.5,
										}}
										style={{
											transformStyle: "preserve-3d",
											boxShadow:
												"0 20px 40px rgba(0,0,0,0.3), 0 0 20px rgba(255,212,0,0.1)",
										}}
										whileHover={{
											scale: 1.05,
											rotateY: -10,
											z: 30,
										}}
									>
										<div className='flex items-center justify-between mb-3'>
											<span
												className='text-yellow-400 text-sm font-bold border border-yellow-400/40 px-2 py-1 rounded tabular-nums'
												style={{
													fontFamily:
														"'JetBrains Mono', 'Fira Code', monospace",
												}}
											>
												02
											</span>
											<Zap className='w-5 h-5 text-yellow-400' />
										</div>
										<h3
											className='text-white text-base font-semibold mb-2 tracking-wide'
											style={{
												fontFamily:
													"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
											}}
										>
											AI-Powered Question Engine
										</h3>
										<p
											className='text-gray-400 text-sm font-medium leading-relaxed'
											style={{
												fontFamily:
													"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
											}}
										>
											Dynamic question generation and adaptive learning systems
											for continuous improvement
										</p>
									</motion.div>
								</div>
							</motion.div>
						</motion.div>
					</div>
				</motion.div>

				{/* 3D Gradient Overlay */}
				<div
					className='absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black to-transparent'
					style={{ transform: "translateZ(10px)" }}
				/>
			</section>

			{/* Auth Modal */}
			<AuthModal
				isOpen={authModalOpen}
				onClose={() => setAuthModalOpen(false)}
			/>
		</>
	);
}
