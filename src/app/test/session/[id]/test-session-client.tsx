"use client";

import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import TestInterface from "@/components/test/test-interface";

interface TestSessionClientProps {
	testId: string;
}

export function TestSessionClient({ testId }: TestSessionClientProps) {
	const { user, loading } = useAuth();
	const router = useRouter();

	useEffect(() => {
		if (!loading && !user) {
			router.push("/");
		}
	}, [user, loading, router]);

	if (loading) {
		return null;
	}

	if (!user) {
		return null;
	}

	return <TestInterface testInstanceId={testId} />;
}
