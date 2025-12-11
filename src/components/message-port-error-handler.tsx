"use client";

import { useEffect } from "react";

export function MessagePortErrorHandler() {
	useEffect(() => {
		// Handle message port errors that commonly occur with browser extensions
		const handleMessagePortError = (event: ErrorEvent) => {
			if (event.message && event.message.includes("message port closed")) {
				// This is a common error with browser extensions, not critical
				console.debug(
					"Message port error (likely browser extension):",
					event.message
				);
				return;
			}
		};

		// Handle unhandled promise rejections related to message ports
		const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
			if (
				event.reason &&
				typeof event.reason === "string" &&
				event.reason.includes("message port")
			) {
				// This is a common error with browser extensions, not critical
				console.debug(
					"Message port rejection (likely browser extension):",
					event.reason
				);
				event.preventDefault(); // Prevent the error from being logged
				return;
			}
		};

		// Handle runtime errors
		const handleRuntimeError = (event: ErrorEvent) => {
			if (
				event.error &&
				event.error.message &&
				event.error.message.includes("message port")
			) {
				// This is a common error with browser extensions, not critical
				console.debug(
					"Runtime message port error (likely browser extension):",
					event.error.message
				);
				return;
			}
		};

		// Add event listeners
		window.addEventListener("error", handleMessagePortError);
		window.addEventListener("unhandledrejection", handleUnhandledRejection);
		window.addEventListener("error", handleRuntimeError);

		// Cleanup
		return () => {
			window.removeEventListener("error", handleMessagePortError);
			window.removeEventListener(
				"unhandledrejection",
				handleUnhandledRejection
			);
			window.removeEventListener("error", handleRuntimeError);
		};
	}, []);

	// This component doesn&apos;t render anything
	return null;
}

