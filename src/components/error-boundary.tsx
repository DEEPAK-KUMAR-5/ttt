"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AppError, handleError } from "../lib/error-handler";
import { DefaultErrorFallback } from "../components/error-fallback";

interface Props {
	children: ReactNode;
	fallback?: React.ComponentType<{ error: AppError; resetError: () => void }>;
	onError?: (error: AppError, errorInfo: ErrorInfo) => void;
}

interface State {
	hasError: boolean;
	error: AppError | null;
}

export class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error: Error): State {
		// Convert the error to an AppError
		const appError = handleError(error);

		return {
			hasError: true,
			error: appError,
		};
	}

	componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		const appError = handleError(error);

		// Log the error
		console.error("ErrorBoundary caught an error:", appError, errorInfo);

		// Call the onError callback if provided
		if (this.props.onError) {
			this.props.onError(appError, errorInfo);
		}
	}

	resetError = () => {
		this.setState({ hasError: false, error: null });
	};

	render() {
		if (this.state.hasError && this.state.error) {
			const FallbackComponent = this.props.fallback || DefaultErrorFallback;

			return (
				<FallbackComponent
					error={this.state.error}
					resetError={this.resetError}
				/>
			);
		}

		return this.props.children;
	}
}

// Hook for functional components to handle errors
export function useErrorHandler() {
	const handleErrorInComponent = (error: unknown) => {
		const appError = handleError(error);
		console.error("Component error:", appError);
		return appError;
	};

	return { handleError: handleErrorInComponent };
}
