"use client";
import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import {
	Shield,
	AlertTriangle,
	Eye,
	Clock,
	User,
	Loader2,
	AlertCircle,
	CheckCircle,
	XCircle,
	Info,
} from "lucide-react";
// Removed Supabase import - using API service instead

interface TestSecurityMonitorProps {
	testInstanceId: string;
	onSecurityAlert?: (alert: unknown) => void;
	showDetails?: boolean;
	className?: string;
}

interface SecurityLog {
	id: string;
	test_instance_id: string;
	event_type: string;
	severity: "low" | "medium" | "high" | "critical";
	description: string;
	metadata?: Record<string, unknown>;
	timestamp: string;
	user_id?: string;
}

export function TestSecurityMonitor({
	testInstanceId,
	onSecurityAlert,
	showDetails = true,
	className = "",
}: TestSecurityMonitorProps) {
	const { user } = useAuth();
	const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [criticalAlerts, setCriticalAlerts] = useState<SecurityLog[]>([]);

	useEffect(() => {
		if (!testInstanceId || !user) return;

		// Initial load
		const loadSecurityLogs = async () => {
			try {
				setLoading(true);
				setError(null);

				// Mock security logs for now - would be replaced with actual API call
				const logs: {
					id: string;
					timestamp: string;
					event_type: string;
					severity: string;
					description: string;
					user_id?: string;
					ip_address?: string;
				}[] = [];
				setSecurityLogs(logs);

				// Check for critical alerts
				const critical = logs.filter((log) => log.severity === "critical");
				setCriticalAlerts(critical);

				// Notify parent component of critical alerts
				critical.forEach((alert) => {
					onSecurityAlert?.(alert);
				});
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to load security logs"
				);
			} finally {
				setLoading(false);
			}
		};

		// Set up polling (fallback)
		const logsInterval = setInterval(loadSecurityLogs, 30000); // Every 30 seconds

		return () => {
			clearInterval(logsInterval);
		};
	}, [testInstanceId, user, onSecurityAlert]);

	const getSeverityColor = (severity: string) => {
		switch (severity) {
			case "critical":
				return "bg-red-100 text-red-800 border-red-200";
			case "high":
				return "bg-orange-100 text-orange-800 border-orange-200";
			case "medium":
				return "bg-yellow-100 text-yellow-800 border-yellow-200";
			case "low":
				return "bg-blue-100 text-blue-800 border-blue-200";
			default:
				return "bg-gray-100 text-gray-800 border-gray-200";
		}
	};

	const getEventIcon = (eventType: string) => {
		switch (eventType) {
			case "tab_switch":
				return Eye;
			case "timeout":
				return Clock;
			case "multiple_answers":
				return AlertTriangle;
			case "suspicious_activity":
				return Shield;
			default:
				return Info;
		}
	};

	const formatTimestamp = (timestamp: string) => {
		return new Date(timestamp).toLocaleTimeString();
	};

	if (loading && securityLogs.length === 0) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-6'>
					<Loader2 className='h-6 w-6 animate-spin' />
					<span className='ml-2'>Loading security monitor...</span>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className={className}>
			{error && (
				<Alert className='mb-4'>
					<AlertCircle className='h-4 w-4' />
					<AlertDescription>{error}</AlertDescription>
				</Alert>
			)}

			{criticalAlerts.length > 0 && (
				<Alert className='mb-4 border-red-200 bg-red-50'>
					<AlertTriangle className='h-4 w-4 text-red-600' />
					<AlertDescription className='text-red-800'>
						{criticalAlerts.length} critical security alert
						{criticalAlerts.length > 1 ? "s" : ""} detected
					</AlertDescription>
				</Alert>
			)}

			<Card>
				<CardHeader>
					<CardTitle className='flex items-center'>
						<Shield className='h-5 w-5 mr-2' />
						Test Security Monitor
						{securityLogs.length > 0 && (
							<Badge variant='outline' className='ml-2'>
								{securityLogs.length} events
							</Badge>
						)}
					</CardTitle>
				</CardHeader>
				<CardContent>
					{securityLogs.length === 0 ? (
						<div className='text-center py-8 text-gray-500'>
							<Shield className='h-12 w-12 mx-auto mb-4 text-gray-300' />
							<p>No security events detected</p>
							<p className='text-sm'>Test security is being monitored</p>
						</div>
					) : (
						<div className='space-y-3 max-h-96 overflow-y-auto'>
							{securityLogs.map((log) => {
								const EventIcon = getEventIcon(log.event_type);
								return (
									<div
										key={log.id}
										className={`p-3 rounded-lg border ${getSeverityColor(
											log.severity
										)}`}
									>
										<div className='flex items-start justify-between'>
											<div className='flex items-start space-x-3'>
												<EventIcon className='h-4 w-4 mt-0.5' />
												<div className='flex-1'>
													<div className='flex items-center space-x-2 mb-1'>
														<span className='font-medium capitalize'>
															{log.event_type.replace("_", " ")}
														</span>
														<Badge
															variant='outline'
															className={`text-xs ${getSeverityColor(
																log.severity
															)}`}
														>
															{log.severity}
														</Badge>
													</div>
													<p className='text-sm'>{log.description}</p>
													{showDetails && log.metadata && (
														<div className='mt-2 text-xs opacity-75'>
															{Object.entries(log.metadata).map(
																([key, value]) => (
																	<div key={key}>
																		<span className='font-medium'>{key}:</span>{" "}
																		{String(value)}
																	</div>
																)
															)}
														</div>
													)}
												</div>
											</div>
											<div className='text-xs opacity-75'>
												{formatTimestamp(log.timestamp)}
											</div>
										</div>
									</div>
								);
							})}
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

export function CompactTestSecurityMonitor({
	testInstanceId,
	onSecurityAlert,
	className = "",
}: TestSecurityMonitorProps) {
	const { user } = useAuth();
	const [criticalCount, setCriticalCount] = useState(0);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!testInstanceId || !user) return;

		const loadCriticalCount = async () => {
			try {
				// Mock critical count for now - would be replaced with actual API call
				setCriticalCount(0);
			} catch (err) {
				console.error("Failed to load critical alerts:", err);
			} finally {
				setLoading(false);
			}
		};

		loadCriticalCount();

		return () => {
			// Cleanup if needed
		};
	}, [testInstanceId, user, onSecurityAlert]);

	if (loading) {
		return (
			<div className={`flex items-center justify-center p-2 ${className}`}>
				<Loader2 className='h-4 w-4 animate-spin' />
			</div>
		);
	}

	return (
		<div className={`flex items-center space-x-2 ${className}`}>
			<Shield className='h-4 w-4' />
			<span className='text-sm'>Security Monitor</span>
			{criticalCount > 0 && (
				<Badge variant='destructive' className='text-xs'>
					{criticalCount} critical
				</Badge>
			)}
		</div>
	);
}
