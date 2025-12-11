"use client";

import React from "react";
import {
	ErrorFallbackProps,
	getUserFriendlyMessage,
} from "@/lib/error-handler";

/**
 * Default error fallback component
 */
export function DefaultErrorFallback({
	error,
	resetError,
}: ErrorFallbackProps) {
	return (
		<div className='flex flex-col items-center justify-center min-h-screen p-4'>
			<div className='text-center max-w-md'>
				<h2 className='text-2xl font-bold text-red-600 mb-4'>
					Something went wrong
				</h2>
				<p className='text-gray-600 mb-6'>{getUserFriendlyMessage(error)}</p>
				<button
					onClick={resetError}
					className='px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors'
				>
					Try again
				</button>
			</div>
		</div>
	);
}

