"use client";

import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import {
	Plane,
	Mail,
	Phone,
	MapPin,
	Facebook,
	Twitter,
	Linkedin,
	Instagram,
	Award,
	Shield,
	Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tilt3D } from "./tilt-3d";
import Link from "next/link";

export function Footer() {
	const [isMounted, setIsMounted] = useState(false);
	useEffect(() => setIsMounted(true), []);
	const currentYear = new Date().getFullYear();

	const footerLinks = {
		platform: [
			{ label: "Dashboard", href: "/dashboard" },
			{ label: "Mock Tests", href: "/coming-soon?feature=mock tests" },
			{ label: "Question Bank", href: "/questions" },
			{
				label: "Performance Analytics",
				href: "/coming-soon?feature=performance analytics",
			},
		],
		resources: [
			{
				label: "Study Materials",
				href: "/coming-soon?feature=study materials",
			},
			{
				label: "Video Tutorials",
				href: "/coming-soon?feature=video tutorials",
			},
			{
				label: "Practice Papers",
				href: "/coming-soon?feature=practice papers",
			},
			{
				label: "Instructor Support",
				href: "/coming-soon?feature=instructor support",
			},
		],
		company: [
			{ label: "About Us", href: "/coming-soon?feature=about us" },
			{ label: "Our Team", href: "/coming-soon?feature=our team" },
			{ label: "Careers", href: "/coming-soon?feature=careers" },
			{ label: "Press Kit", href: "/coming-soon?feature=press kit" },
		],
		legal: [
			{ label: "Privacy Policy", href: "/coming-soon?feature=privacy policy" },
			{
				label: "Terms of Service",
				href: "/coming-soon?feature=terms of service",
			},
			{ label: "Cookie Policy", href: "/coming-soon?feature=cookie policy" },
			{ label: "Refund Policy", href: "/coming-soon?feature=refund policy" },
		],
	};

	const socialLinks = [
		{
			icon: Facebook,
			href: "/coming-soon?feature=facebook",
			label: "Facebook",
		},
		{ icon: Twitter, href: "/coming-soon?feature=twitter", label: "Twitter" },
		{
			icon: Linkedin,
			href: "/coming-soon?feature=linkedin",
			label: "LinkedIn",
		},
		{
			icon: Instagram,
			href: "/coming-soon?feature=instagram",
			label: "Instagram",
		},
	];

	const certifications = [
		{ icon: Award, label: "DGCA Certified" },
		{ icon: Shield, label: "ISO 9001:2015" },
		{ icon: Star, label: "5-Star Rated" },
	];

	const floating = useMemo(() => {
		if (!isMounted)
			return [] as Array<{
				id: number;
				w: number;
				h: number;
				left: number;
				top: number;
				dur: number;
				delay: number;
			}>;
		let s = 112233;
		const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
		return Array.from({ length: 8 }).map((_, i) => ({
			id: i,
			w: 40 + rnd() * 60,
			h: 40 + rnd() * 60,
			left: rnd() * 100,
			top: rnd() * 100,
			dur: 20 + rnd() * 10,
			delay: rnd() * 5,
		}));
	}, [isMounted]);

	return (
		<footer className='relative bg-black border-t border-yellow-400/20 overflow-hidden'>
			{/* Background Pattern */}
			<div className='absolute inset-0 opacity-5'>
				<svg
					className='absolute inset-0 w-full h-full text-yellow-400'
					fill='none'
					stroke='currentColor'
					strokeWidth='0.5'
				>
					<defs>
						<pattern
							id='footer-grid'
							width='60'
							height='60'
							patternUnits='userSpaceOnUse'
						>
							<path d='M 60 0 L 0 0 0 60' />
							<circle cx='0' cy='0' r='1' fill='currentColor' opacity='0.3' />
						</pattern>
					</defs>
					<rect width='100%' height='100%' fill='url(#footer-grid)' />
				</svg>
			</div>

			{/* 3D Floating Elements */}
			<div className='absolute inset-0 pointer-events-none'>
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
						}}
						animate={{
							rotateX: [0, 360],
							rotateY: [0, 360],
							rotateZ: [0, 360],
							opacity: [0.1, 0.2, 0.1],
						}}
						transition={{
							duration: el.dur,
							repeat: Number.POSITIVE_INFINITY,
							delay: el.delay,
						}}
					/>
				))}
			</div>

			<div className='relative z-10 max-w-7xl mx-auto px-6 py-16'>
				{/* Main Footer Content */}
				<div className='grid lg:grid-cols-6 gap-12 mb-12'>
					{/* Brand Section */}
					<div className='lg:col-span-2 space-y-6'>
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.6 }}
							viewport={{ once: true }}
							className='flex items-center space-x-3'
						>
							<div className='relative'>
								<Plane className='w-8 h-8 text-yellow-400' />
								<div className='absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-pulse' />
							</div>
							<span
								className='text-2xl font-bold text-white'
								style={{
									fontFamily:
										"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
								}}
							>
								AltitudePrep
							</span>
						</motion.div>

						<motion.p
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.6, delay: 0.1 }}
							viewport={{ once: true }}
							className='text-gray-400 text-sm leading-relaxed max-w-sm'
							style={{
								fontFamily:
									"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
							}}
						>
							India&apos;s most advanced DGCA preparation platform, trusted by
							over 10,000 aviation professionals. Master your CPL and AME
							examinations with precision-engineered learning technology.
						</motion.p>

						{/* Contact Info */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.6, delay: 0.2 }}
							viewport={{ once: true }}
							className='space-y-3'
						>
							<div className='flex items-center space-x-3 text-gray-400 text-sm'>
								<Mail className='w-4 h-4 text-yellow-400' />
								<span
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									}}
								>
									support@altitudeprep.com
								</span>
							</div>
							<div className='flex items-center space-x-3 text-gray-400 text-sm'>
								<Phone className='w-4 h-4 text-yellow-400' />
								<span
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									}}
								>
									+91 98765 43210
								</span>
							</div>
							<div className='flex items-center space-x-3 text-gray-400 text-sm'>
								<MapPin className='w-4 h-4 text-yellow-400' />
								<span
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									}}
								>
									Mumbai, Maharashtra, India
								</span>
							</div>
						</motion.div>

						{/* Certifications */}
						<motion.div
							initial={{ opacity: 0, y: 20 }}
							whileInView={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.6, delay: 0.3 }}
							viewport={{ once: true }}
							className='flex flex-wrap gap-4'
						>
							{certifications.map((cert, index) => (
								<div
									key={cert.label}
									className='flex items-center space-x-2 bg-yellow-400/10 border border-yellow-400/20 px-3 py-2 rounded-lg'
								>
									<cert.icon className='w-4 h-4 text-yellow-400' />
									<span
										className='text-yellow-400 text-xs font-semibold'
										style={{
											fontFamily:
												"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
										}}
									>
										{cert.label}
									</span>
								</div>
							))}
						</motion.div>
					</div>

					{/* Links Sections */}
					{Object.entries(footerLinks).map(
						([category, links], categoryIndex) => (
							<motion.div
								key={category}
								initial={{ opacity: 0, y: 20 }}
								whileInView={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.6, delay: 0.1 * (categoryIndex + 1) }}
								viewport={{ once: true }}
								className='space-y-4'
							>
								<h3
									className='text-white font-semibold text-sm uppercase tracking-wider'
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									}}
								>
									{category.replace(/([A-Z])/g, " $1").trim()}
								</h3>
								<ul className='space-y-3'>
									{links.map((link) => (
										<li key={link.label}>
											<Link
												href={link.href}
												className='text-gray-400 hover:text-yellow-400 transition-colors text-sm'
												style={{
													fontFamily:
														"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
												}}
											>
												{link.label}
											</Link>
										</li>
									))}
								</ul>
							</motion.div>
						)
					)}
				</div>

				{/* Newsletter Section */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, delay: 0.4 }}
					viewport={{ once: true }}
					className='border-t border-yellow-400/20 pt-8 mb-8'
				>
					<div className='flex flex-col md:flex-row items-center justify-between gap-6'>
						<div>
							<h3
								className='text-white font-semibold text-lg mb-2'
								style={{
									fontFamily:
										"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
								}}
							>
								Stay Updated with Aviation Insights
							</h3>
							<p
								className='text-gray-400 text-sm'
								style={{
									fontFamily:
										"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
								}}
							>
								Get the latest DGCA updates, study tips, and aviation industry
								news delivered to your inbox.
							</p>
						</div>
						<Tilt3D className='flex gap-3' intensity={0.6} maxTiltDeg={8}>
							<div className='flex gap-3'>
								<input
									type='email'
									placeholder='Enter your email'
									className='bg-black/50 border border-yellow-400/30 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-yellow-400/50 min-w-[250px]'
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									}}
								/>
								<Button
									className='bg-yellow-400 text-black hover:bg-yellow-500 px-6 font-semibold'
									style={{
										fontFamily:
											"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
									}}
								>
									Subscribe
								</Button>
							</div>
						</Tilt3D>
					</div>
				</motion.div>

				{/* Bottom Section */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					whileInView={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, delay: 0.5 }}
					viewport={{ once: true }}
					className='border-t border-yellow-400/20 pt-8 flex flex-col md:flex-row items-center justify-between gap-6'
				>
					<div className='flex items-center space-x-6'>
						<p
							className='text-gray-400 text-sm'
							style={{
								fontFamily:
									"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
							}}
						>
							© {currentYear} AltitudePrep. All rights reserved.
						</p>
						<div className='flex items-center space-x-2 text-yellow-400 text-xs font-semibold tracking-widest uppercase'>
							<div className='w-4 h-0.5 bg-yellow-400' />
							<span
								style={{
									fontFamily:
										"'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
								}}
							>
								DGCA Certified Platform
							</span>
						</div>
					</div>

					{/* Social Links */}
					<div className='flex items-center space-x-4'>
						{socialLinks.map((social) => (
							<Link key={social.label} href={social.href}>
								<motion.div
									className='text-gray-400 hover:text-yellow-400 transition-colors p-2 rounded-lg border border-transparent hover:border-yellow-400/20'
									whileHover={{ scale: 1.1, rotateY: 10 }}
									style={{ transformStyle: "preserve-3d" }}
								>
									<social.icon className='w-5 h-5' />
								</motion.div>
							</Link>
						))}
					</div>
				</motion.div>
			</div>
		</footer>
	);
}
