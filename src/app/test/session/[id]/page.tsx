"use client";

import { useParams } from "next/navigation";
import TestInterface from "@/components/test/test-interface";
import { MainLayout } from "@/components/layout/main-layout";

export default function TestSessionPage() {
	const params = useParams();
	const testInstanceId = params.id as string;

	if (!testInstanceId) {
		return (
			<MainLayout showNavbar={false}>
				<div className='min-h-screen bg-black flex items-center justify-center'>
					<div className='text-white text-center'>
						<h1 className='text-2xl font-bold mb-4'>Invalid Test Session</h1>
						<p className='text-slate-300'>
							Test session ID is missing or invalid.
						</p>
					</div>
				</div>
			</MainLayout>
		);
	}

	return (
		<MainLayout showNavbar={false}>
			<TestInterface testInstanceId={testInstanceId} />
		</MainLayout>
	);
}
