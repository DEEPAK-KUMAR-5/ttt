import { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
	AtomicTestCompletion,
	SubmitAnswerData,
	TestCompletionResult,
} from "@/services/atomic-test-completion";

/**
 * Hook for handling atomic test completion with proper state management
 */
export function useAtomicTestCompletion(testInstanceId: string) {
	const router = useRouter();
	const [isCompleting, setIsCompleting] = useState(false);
	const [completionError, setCompletionError] = useState<string | null>(null);
	const [completionResult, setCompletionResult] =
		useState<TestCompletionResult | null>(null);
	const mountedRef = useRef(true);

	// Track mounted state to prevent memory leaks
	useEffect(() => {
		mountedRef.current = true;
		return () => {
			mountedRef.current = false;
			// Clear any locks when component unmounts
			try {
				AtomicTestCompletion.clearCompletionLock(testInstanceId);
			} catch (error) {
				console.error("Error clearing completion lock on unmount:", error);
			}
		};
	}, [testInstanceId]);

	const completeTest = useCallback(
		async (
			finalAnswer?: SubmitAnswerData
		): Promise<TestCompletionResult | null> => {
			// Prevent double completion attempts or execution after unmount
			if (
				!mountedRef.current ||
				isCompleting ||
				AtomicTestCompletion.isCompletionInProgress(testInstanceId)
			) {
				console.warn(
					"Test completion already in progress or component unmounted"
				);
				return null;
			}

			if (mountedRef.current) {
				setIsCompleting(true);
				setCompletionError(null);
				setCompletionResult(null);
			}

			try {
				const result = await AtomicTestCompletion.completeTestAtomically(
					testInstanceId,
					finalAnswer
				);

				// Only update state if component is still mounted
				if (mountedRef.current) {
					setCompletionResult(result);
					// Small delay to ensure database updates have propagated
					setTimeout(() => {
						if (mountedRef.current) {
							console.log(
								"Navigating to results page:",
								`/test/results/${testInstanceId}`
							);
							router.push(`/test/results/${testInstanceId}`);
						}
					}, 500);
				}

				return result;
			} catch (error) {
				// Only update state if component is still mounted
				if (mountedRef.current) {
					const errorMessage =
						error instanceof Error ? error.message : "Unknown error occurred";
					setCompletionError(errorMessage);
					console.error("Test completion failed:", error);
				}
				throw error;
			} finally {
				// Only update state if component is still mounted
				if (mountedRef.current) {
					setIsCompleting(false);
				}
			}
		},
		[testInstanceId, isCompleting, router]
	);

	const clearError = useCallback(() => {
		if (mountedRef.current) {
			setCompletionError(null);
		}
	}, []);

	const resetCompletion = useCallback(() => {
		if (mountedRef.current) {
			setIsCompleting(false);
			setCompletionError(null);
			setCompletionResult(null);
		}
		// Always clear the lock regardless of mounted state
		try {
			AtomicTestCompletion.clearCompletionLock(testInstanceId);
		} catch (error) {
			console.error("Error clearing completion lock:", error);
		}
	}, [testInstanceId]);

	return {
		completeTest,
		isCompleting,
		completionError,
		completionResult,
		clearError,
		resetCompletion,
		isCompletionInProgress:
			AtomicTestCompletion.isCompletionInProgress(testInstanceId),
	};
}
