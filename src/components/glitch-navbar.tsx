"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useMemo, useState } from "react";
import { Menu, X, Plane, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlitchEffect } from "./glitch-effect";
import { useAuth } from "@/contexts/auth-context";
import { UserMenu } from "@/components/auth/user-menu";
import { AuthModal } from "@/components/auth/auth-modal";
import Link from "next/link";

export function GlitchNavbar() {
	const [isOpen, setIsOpen] = useState(false);
	const [isGlitching, setIsGlitching] = useState(false);
	const [authModalOpen, setAuthModalOpen] = useState(false);
	const { user, loading } = useAuth();

	const menuItems = [
		{ label: "Dashboard", href: "/dashboard" },
		{ label: "Mock Tests", href: "/coming-soon?feature=mock tests" },
		{ label: "Question Bank", href: "/questions" },
		{
			label: "Training Modules",
			href: "/coming-soon?feature=training modules",
		},
		{ label: "Resources", href: "/coming-soon?feature=resources" },
		{ label: "Store", href: "/coming-soon?feature=store" },
	];

	const handleMenuToggle = () => {
		if (!isOpen) {
			// Start glitch effect
			setIsGlitching(true);
			setTimeout(() => {
				setIsGlitching(false);
				setIsOpen(true);
			}, 500);
		} else {
			// Close menu
			setIsOpen(false);
		}
	};

	const floating = useMemo(() => {
		let s = 445566;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		return Array.from({ length: 5 }).map((_, i) => ({
			id: i,
			w: 100 + rnd() * 200,
			h: 100 + rnd() * 200,
			left: rnd() * 100,
			top: rnd() * 100,
			rot: rnd() * 360,
			dur: 20 + rnd() * 10,
			delay: rnd() * 5,
		}));
	}, []);

	// Link underline micro-interactions with CSS transitions
	const onItemEnter = (e: React.MouseEvent) => {
		const underline = (
			e.currentTarget as HTMLElement
		).parentElement?.querySelector(".js-underline") as HTMLElement | null;
		if (!underline) return;
		underline.style.transform = "scaleX(1)";
	};
	const onItemLeave = (e: React.MouseEvent) => {
		const underline = (
			e.currentTarget as HTMLElement
		).parentElement?.querySelector(".js-underline") as HTMLElement | null;
		if (!underline) return;
		underline.style.transform = "scaleX(0)";
	};

	return (
		<>
			<nav className='fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-md border-b border-yellow-400/10'>
				<div className='max-w-7xl mx-auto px-6 py-4'>
					<div className='flex items-center justify-between'>
						<div className='flex items-center space-x-2 text-yellow-400 text-xs font-semibold tracking-widest uppercase'>
							<div className='w-8 h-0.5 bg-yellow-400' />
							<span
								style={{
									fontFamily:
										"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
								}}
							>
								Excellence is part of our DNA
							</span>
						</div>

						<div className='flex items-center space-x-6'>
							<span
								className='text-white text-sm font-medium tracking-wide'
								style={{
									fontFamily:
										"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
								}}
							>
								Live the Experiences
							</span>

							{/* Authentication UI */}
							<div className='flex items-center space-x-4'>
								{loading ? (
									<div className='animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-400'></div>
								) : user ? (
									<UserMenu />
								) : (
									<Button
										variant='outline'
										size='sm'
										onClick={() => setAuthModalOpen(true)}
										className='border-yellow-400/30 text-yellow-400 hover:bg-yellow-400 hover:text-black transition-colors'
									>
										<LogIn className='w-4 h-4 mr-2' />
										Login / Sign Up
									</Button>
								)}
							</div>

							<button
								onClick={handleMenuToggle}
								className='text-white hover:text-yellow-400 transition-colors p-2'
							>
								<Menu className='w-5 h-5' />
							</button>
						</div>
					</div>
				</div>
			</nav>

			<AnimatePresence>
				{isGlitching && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className='fixed inset-0 z-40 bg-black'
					>
						<GlitchEffect isActive={isGlitching} />
					</motion.div>
				)}
			</AnimatePresence>

			<AnimatePresence>
				{isOpen && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						className='fixed inset-0 z-40 bg-black'
					>
						<div className='absolute inset-0'>
							<div className='absolute inset-0 opacity-20'>
								<svg
									className='absolute inset-0 w-full h-full text-yellow-400/20'
									fill='none'
									stroke='currentColor'
									strokeWidth='0.3'
								>
									<defs>
										<pattern
											id='menu-grid'
											width='60'
											height='60'
											patternUnits='userSpaceOnUse'
										>
											<path d='M 60 0 L 0 0 0 60' />
											<circle
												cx='0'
												cy='0'
												r='1'
												fill='currentColor'
												opacity='0.5'
											/>
										</pattern>
									</defs>
									<rect width='100%' height='100%' fill='url(#menu-grid)' />
								</svg>
							</div>

							<div className='absolute inset-0'>
								{floating.map((el) => (
									<motion.div
										key={el.id}
										className='absolute border border-yellow-400/10 shadow-[0_0_0_1px_rgba(255,212,0,0.06)]'
										style={{
											width: `${el.w}px`,
											height: `${el.h}px`,
											left: `${el.left}%`,
											top: `${el.top}%`,
										}}
										animate={{
											rotate: [0, 360],
											opacity: [0.12, 0.24, 0.12],
											scale: [1, 1.06, 1],
										}}
										transition={{
											duration: el.dur,
											repeat: Number.POSITIVE_INFINITY,
											delay: el.delay,
											ease: "easeInOut",
											repeatType: "reverse",
										}}
									/>
								))}
							</div>
						</div>

						<motion.button
							initial={{ opacity: 0, x: 20 }}
							animate={{ opacity: 1, x: 0 }}
							transition={{ delay: 0.3 }}
							onClick={() => setIsOpen(false)}
							className='absolute top-6 right-6 text-white hover:text-yellow-400 transition-colors z-50'
						>
							<div className='flex items-center space-x-4'>
								<span
									className='text-sm font-semibold tracking-widest uppercase'
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									}}
								>
									Close
								</span>
								<div className='w-8 h-px bg-white' />
								<X className='w-5 h-5' />
							</div>
						</motion.button>

						<div className='relative z-10 h-full flex items-center'>
							<div className='w-full max-w-7xl mx-auto px-6'>
								<div className='grid grid-cols-2 gap-12 items-center'>
									<motion.div
										initial={{ opacity: 0, x: -50 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ delay: 0.5 }}
										className='relative'
									>
										<svg
											width='400'
											height='300'
											viewBox='0 0 400 300'
											className='text-yellow-400/40'
											fill='none'
											stroke='currentColor'
											strokeWidth='0.5'
										>
											<path d='M50 150 L350 150 L330 130 L330 170 Z' />
											<path d='M150 150 L100 80 L250 80 L200 150' />
											<path d='M150 150 L100 220 L250 220 L200 150' />
											<path d='M330 150 L370 120 L380 140 L350 150' />
											<path d='M330 150 L370 180 L380 160 L350 150' />
											<circle cx='120' cy='100' r='8' />
											<circle cx='180' cy='100' r='8' />
											<circle cx='120' cy='200' r='8' />
											<circle cx='180' cy='200' r='8' />
										</svg>

										<motion.div
											className='absolute top-1/3 left-1/4 w-3 h-3 bg-yellow-400 rounded-full'
											animate={{
												scale: [1, 1.5, 1],
												opacity: [0.5, 1, 0.5],
											}}
											transition={{
												duration: 2,
												repeat: Number.POSITIVE_INFINITY,
											}}
										/>
									</motion.div>

									<div className='space-y-6'>
										{menuItems.map((item, index) => (
											<motion.div
												key={item.label}
												initial={{ opacity: 0, x: 40 }}
												animate={{ opacity: 1, x: 0 }}
												transition={{
													delay: index * 0.06,
													duration: 0.36,
													ease: "easeOut",
												}}
												className='flex items-center justify-between group'
											>
												<Link href={item.href}>
													<motion.div
														className='text-2xl lg:text-3xl font-bold text-white hover:text-yellow-400 transition-colors duration-300'
														style={{
															fontFamily:
																"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
														}}
														onClick={() => setIsOpen(false)}
														whileHover={{ x: 10 }}
														onMouseEnter={onItemEnter}
														onMouseLeave={onItemLeave}
													>
														{item.label}
													</motion.div>
												</Link>
												<motion.span
													className='text-yellow-400 text-sm font-bold border border-yellow-400/30 px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity tabular-nums'
													style={{
														fontFamily:
															"'JetBrains Mono', 'Fira Code', monospace",
													}}
													whileHover={{ scale: 1.1 }}
												>
													{String(index + 1).padStart(2, "0")}
												</motion.span>
											</motion.div>
										))}

										<motion.div
											initial={{ opacity: 0, y: 20 }}
											animate={{ opacity: 1, y: 0 }}
											transition={{
												delay: 0.4,
												duration: 0.3,
												ease: "easeOut",
											}}
											className='pt-6 border-t border-yellow-400/20'
										>
											<Button
												size='lg'
												className='bg-yellow-400 text-black hover:bg-yellow-500 px-6 py-3 font-semibold text-base'
												style={{
													fontFamily:
														"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
												}}
												onClick={() => setIsOpen(false)}
											>
												Start Learning
											</Button>
										</motion.div>
									</div>
								</div>
							</div>
						</div>

						<motion.div
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: 0.6 }}
							className='absolute bottom-6 left-0 right-0'
						>
							<div className='max-w-7xl mx-auto px-6 flex items-center justify-between'>
								<div className='flex items-center space-x-2'>
									<Plane className='w-6 h-6 text-yellow-400' />
									<span
										className='text-lg font-bold text-white'
										style={{
											fontFamily:
												"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										}}
									>
										AltitudePrep
									</span>
								</div>

								<div className='flex items-center space-x-6'>
									<div className='flex space-x-4'>
										<span
											className='text-yellow-400 text-sm font-semibold'
											style={{
												fontFamily:
													"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
											}}
										>
											EN
										</span>
										<span
											className='text-gray-500 text-sm font-semibold'
											style={{
												fontFamily:
													"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
											}}
										>
											FR
										</span>
									</div>
									<div className='w-px h-4 bg-yellow-400/30' />
									<span
										className='text-gray-400 text-sm font-medium'
										style={{
											fontFamily:
												"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										}}
									>
										Return to Altitude Group
									</span>
								</div>
							</div>
						</motion.div>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Auth Modal */}
			<AuthModal
				isOpen={authModalOpen}
				onClose={() => setAuthModalOpen(false)}
			/>
		</>
	);
}
