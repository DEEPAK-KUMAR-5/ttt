"use client";

import { motion } from "framer-motion";
import { Suspense } from "react";
import {
	Plane,
	Compass,
	Clock,
	CheckCircle,
	Star,
	Users,
	BookOpen,
	TrendingUp,
	ArrowLeft,
	Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";

function ComingSoonContent() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const feature = searchParams.get("feature") || "exciting feature";

	const upcomingFeatures = [
		{
			icon: BookOpen,
			title: "Advanced Question Bank",
			description:
				"Comprehensive collection of DGCA questions with detailed explanations and solutions.",
			status: "In Development",
			eta: "2 weeks",
		},
		{
			icon: TrendingUp,
			title: "Performance Analytics",
			description:
				"Detailed insights into your learning progress with subject-wise performance tracking.",
			status: "Coming Soon",
			eta: "3 weeks",
		},
		{
			icon: Users,
			title: "Study Groups",
			description:
				"Connect with fellow aviation students and form collaborative study groups.",
			status: "Planned",
			eta: "1 month",
		},
		{
			icon: Star,
			title: "Mock Examinations",
			description:
				"Full-length practice exams that simulate the actual DGCA testing environment.",
			status: "In Development",
			eta: "2 weeks",
		},
		{
			icon: Compass,
			title: "Personalized Learning Path",
			description:
				"AI-powered recommendations for optimal study sequences based on your progress.",
			status: "Research Phase",
			eta: "6 weeks",
		},
		{
			icon: Rocket,
			title: "Mobile Application",
			description:
				"Study on-the-go with our native mobile app for iOS and Android.",
			status: "Planned",
			eta: "2 months",
		},
	];

	const getStatusColor = (status: string) => {
		switch (status) {
			case "In Development":
				return "bg-yellow-400/10 text-yellow-400 border-yellow-400/30";
			case "Coming Soon":
				return "bg-blue-400/10 text-blue-400 border-blue-400/30";
			case "Planned":
				return "bg-purple-400/10 text-purple-400 border-purple-400/30";
			case "Research Phase":
				return "bg-orange-400/10 text-orange-400 border-orange-400/30";
			default:
				return "bg-slate-400/10 text-slate-400 border-slate-400/30";
		}
	};

	return (
		<div className='min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950'>
			{/* Animated background elements */}
			<div className='absolute inset-0 overflow-hidden'>
				<motion.div
					animate={{
						rotate: 360,
					}}
					transition={{
						duration: 60,
						repeat: Infinity,
						ease: "linear",
					}}
					className='absolute top-20 left-10 w-32 h-32 border border-yellow-400/10 rounded-full'
				/>
				<motion.div
					animate={{
						rotate: -360,
					}}
					transition={{
						duration: 80,
						repeat: Infinity,
						ease: "linear",
					}}
					className='absolute top-40 right-20 w-24 h-24 border border-blue-400/10 rounded-full'
				/>
				<motion.div
					animate={{
						y: [-20, 20, -20],
					}}
					transition={{
						duration: 4,
						repeat: Infinity,
						ease: "easeInOut",
					}}
					className='absolute bottom-20 left-1/4 w-16 h-16 border border-purple-400/10 rounded-full'
				/>
			</div>

			<div className='relative z-10 container mx-auto px-4 py-12'>
				{/* Header */}
				<motion.div
					initial={{ opacity: 0, y: -20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6 }}
					className='text-center mb-12'
				>
					<div className='flex items-center justify-center mb-4'>
						<motion.div
							animate={{
								rotate: [0, 10, 0, -10, 0],
							}}
							transition={{
								duration: 3,
								repeat: Infinity,
								ease: "easeInOut",
							}}
						>
							<Plane className='w-16 h-16 text-yellow-400 mr-4' />
						</motion.div>
						<h1 className='text-4xl md:text-6xl font-bold bg-gradient-to-r from-yellow-400 to-blue-400 bg-clip-text text-transparent'>
							Altitude Prep
						</h1>
					</div>
					<p className='text-xl text-slate-300 mb-6'>
						Preparing for takeoff...
					</p>
					<Badge
						variant='outline'
						className='text-lg px-4 py-2 border-yellow-400/30 text-yellow-400'
					>
						{feature.charAt(0).toUpperCase() + feature.slice(1)} Coming Soon
					</Badge>
				</motion.div>

				{/* Main Content */}
				<motion.div
					initial={{ opacity: 0, scale: 0.95 }}
					animate={{ opacity: 1, scale: 1 }}
					transition={{ duration: 0.6, delay: 0.2 }}
					className='max-w-4xl mx-auto mb-16'
				>
					<Card className='bg-slate-900/50 border-slate-700 backdrop-blur-sm'>
						<CardHeader className='text-center'>
							<CardTitle className='text-2xl text-white mb-4'>
								🚀 This Feature is Under Construction
							</CardTitle>
							<p className='text-lg text-slate-300 leading-relaxed'>
								We&apos;re working hard to bring you the best aviation training
								experience. The{" "}
								<strong className='text-yellow-400'>{feature}</strong> feature
								is currently being developed by our team of aviation experts and
								engineers.
							</p>
						</CardHeader>
						<CardContent>
							<div className='flex items-center justify-center gap-8 py-6'>
								<div className='flex items-center gap-2 text-green-400'>
									<CheckCircle className='w-5 h-5' />
									<span>Database Ready</span>
								</div>
								<div className='flex items-center gap-2 text-yellow-400'>
									<Clock className='w-5 h-5' />
									<span>UI in Progress</span>
								</div>
								<div className='flex items-center gap-2 text-blue-400'>
									<Compass className='w-5 h-5' />
									<span>Testing Phase</span>
								</div>
							</div>
						</CardContent>
					</Card>
				</motion.div>

				{/* Upcoming Features */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, delay: 0.4 }}
					className='mb-16'
				>
					<h2 className='text-3xl font-bold text-white text-center mb-8'>
						What&apos;s Coming Next
					</h2>
					<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
						{upcomingFeatures.map((feature, index) => (
							<motion.div
								key={feature.title}
								initial={{ opacity: 0, y: 20 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.6, delay: 0.1 * index }}
							>
								<Card className='bg-slate-900/30 border-slate-700 hover:border-yellow-400/30 transition-all duration-300 h-full'>
									<CardHeader>
										<div className='flex items-center justify-between mb-2'>
											<feature.icon className='w-8 h-8 text-yellow-400' />
											<Badge
												variant='outline'
												className={`text-xs ${getStatusColor(feature.status)}`}
											>
												{feature.status}
											</Badge>
										</div>
										<CardTitle className='text-white text-lg'>
											{feature.title}
										</CardTitle>
									</CardHeader>
									<CardContent>
										<p className='text-slate-300 text-sm mb-4'>
											{feature.description}
										</p>
										<div className='flex items-center gap-2 text-yellow-400'>
											<Clock className='w-4 h-4' />
											<span className='text-sm font-medium'>
												ETA: {feature.eta}
											</span>
										</div>
									</CardContent>
								</Card>
							</motion.div>
						))}
					</div>
				</motion.div>

				{/* Newsletter Signup */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, delay: 0.6 }}
					className='max-w-2xl mx-auto mb-12'
				>
					<Card className='bg-gradient-to-r from-yellow-400/10 to-blue-400/10 border-yellow-400/30'>
						<CardHeader className='text-center'>
							<CardTitle className='text-xl text-white'>
								Get Notified When Features Launch
							</CardTitle>
							<p className='text-slate-300'>
								Be the first to know when new features become available
							</p>
						</CardHeader>
						<CardContent>
							<div className='flex flex-col sm:flex-row gap-4'>
								<input
									type='email'
									placeholder='Enter your email address'
									className='flex-1 px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:border-yellow-400'
								/>
								<Button className='bg-yellow-400 text-black hover:bg-yellow-500 px-8'>
									Notify Me
								</Button>
							</div>
						</CardContent>
					</Card>
				</motion.div>

				{/* Action Buttons */}
				<motion.div
					initial={{ opacity: 0, y: 20 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.6, delay: 0.8 }}
					className='flex flex-col sm:flex-row gap-4 justify-center items-center'
				>
					<Button
						onClick={() => router.back()}
						variant='outline'
						className='border-slate-600 text-slate-300 hover:border-yellow-400 hover:text-yellow-400'
					>
						<ArrowLeft className='w-4 h-4 mr-2' />
						Go Back
					</Button>
					<Button
						onClick={() => router.push("/dashboard")}
						className='bg-yellow-400 text-black hover:bg-yellow-500'
					>
						<Plane className='w-4 h-4 mr-2' />
						Continue Training
					</Button>
				</motion.div>

				{/* Progress Indicator */}
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ duration: 1, delay: 1 }}
					className='text-center mt-16'
				>
					<p className='text-slate-400 text-sm mb-4'>
						Platform Development Progress
					</p>
					<div className='max-w-md mx-auto bg-slate-800 rounded-full h-2'>
						<motion.div
							initial={{ width: 0 }}
							animate={{ width: "75%" }}
							transition={{ duration: 2, delay: 1 }}
							className='bg-gradient-to-r from-yellow-400 to-blue-400 h-2 rounded-full'
						/>
					</div>
					<p className='text-yellow-400 text-sm mt-2 font-medium'>
						75% Complete
					</p>
				</motion.div>
			</div>
		</div>
	);
}

export default function ComingSoonPage() {
	return (
		<Suspense
			fallback={
				<div className='min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center'>
					<div className='text-center'>
						<div className='animate-spin rounded-full h-32 w-32 border-b-2 border-yellow-400 mx-auto mb-4'></div>
						<p className='text-yellow-400 text-xl'>Loading...</p>
					</div>
				</div>
			}
		>
			<ComingSoonContent />
		</Suspense>
	);
}
