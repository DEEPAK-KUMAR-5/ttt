"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../contexts/auth-context";
import { useAdminCheck } from "../../hooks/use-admin";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../ui/table";
import {
	Search,
	Download,
	RefreshCw,
	Loader2,
	AlertCircle,
	Eye,
	Clock,
	User,
	Shield,
} from "lucide-react";
import { AdminService } from "../../lib/api-service";

interface AuditLogViewerProps {
	className?: string;
	refreshInterval?: number;
}

interface AuditLogEntry {
	id: string;
	admin_id: string;
	action_type: string;
	resource_type: string;
	resource_id: string;
	details: unknown;
	ip_address: string;
	created_at: string;
	admin?: {
		full_name: string;
		email: string;
	};
}

export function AuditLogViewer({
	className = "",
	refreshInterval = 30000,
}: AuditLogViewerProps) {
	const { user } = useAuth();
	const { isAdmin, hasPermission, loading: adminLoading } = useAdminCheck();
	const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [searchTerm, setSearchTerm] = useState("");
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	const fetchAuditLogs = async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await AdminService.getAuditLogs({
				page: 1,
				limit: 100,
				// search: searchTerm, // Remove as it's not in the interface
			});

			if (response.success && response.data) {
				setAuditLogs((response.data.auditLogs as AuditLogEntry[]) || []);
				setLastUpdated(new Date());
			} else {
				throw new Error("Failed to fetch audit logs");
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to fetch audit logs"
			);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchAuditLogs();
	}, [searchTerm]);

	useEffect(() => {
		const interval = setInterval(fetchAuditLogs, refreshInterval);
		return () => clearInterval(interval);
	}, [refreshInterval]);

	const handleRefresh = () => {
		fetchAuditLogs();
	};

	const handleSearch = () => {
		fetchAuditLogs();
	};

	const getActionBadgeVariant = (actionType: string) => {
		switch (actionType) {
			case "create":
				return "default";
			case "update":
				return "secondary";
			case "delete":
				return "destructive";
			case "view":
				return "outline";
			default:
				return "outline";
		}
	};

	if (!hasPermission("view_audit_logs")) {
		return (
			<Alert variant='destructive' className={className}>
				<AlertCircle className='h-4 w-4' />
				<AlertDescription>
					You don&apos;t have permission to view audit logs.
				</AlertDescription>
			</Alert>
		);
	}

	if (adminLoading) {
		return (
			<Card className={className}>
				<CardContent className='flex items-center justify-center p-12'>
					<Loader2 className='h-8 w-8 animate-spin' />
					<span className='ml-3'>Loading...</span>
				</CardContent>
			</Card>
		);
	}

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Header */}
			<div className='flex justify-between items-center'>
				<div>
					<h1 className='text-3xl font-bold'>Audit Logs</h1>
					<p className='text-muted-foreground'>
						Track all administrative actions and system changes
					</p>
				</div>
				<div className='flex items-center gap-2'>
					{lastUpdated && (
						<span className='text-sm text-muted-foreground'>
							Last updated: {lastUpdated.toLocaleTimeString()}
						</span>
					)}
					<Button
						variant='outline'
						size='sm'
						onClick={handleRefresh}
						disabled={loading}
					>
						{loading ? (
							<Loader2 className='h-4 w-4 animate-spin' />
						) : (
							<RefreshCw className='h-4 w-4' />
						)}
					</Button>
				</div>
			</div>

			{/* Search */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Search className='h-5 w-5' />
						Search Logs
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className='flex gap-4'>
						<div className='flex-1 relative'>
							<Search className='absolute left-3 top-3 h-4 w-4 text-muted-foreground' />
							<Input
								placeholder='Search by action type or resource type...'
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								onKeyPress={(e) => e.key === "Enter" && handleSearch()}
								className='pl-10'
							/>
						</div>
						<Button onClick={handleSearch} disabled={loading}>
							Search
						</Button>
					</div>
				</CardContent>
			</Card>

			{/* Audit Logs Table */}
			<Card>
				<CardHeader>
					<CardTitle className='flex items-center gap-2'>
						<Shield className='h-5 w-5' />
						Audit Log Entries ({auditLogs.length})
					</CardTitle>
				</CardHeader>
				<CardContent>
					{error && (
						<Alert variant='destructive' className='mb-4'>
							<AlertCircle className='h-4 w-4' />
							<AlertDescription>{error}</AlertDescription>
						</Alert>
					)}

					{loading ? (
						<div className='flex items-center justify-center p-12'>
							<Loader2 className='h-8 w-8 animate-spin' />
							<span className='ml-3'>Loading audit logs...</span>
						</div>
					) : auditLogs.length === 0 ? (
						<div className='text-center py-12'>
							<Shield className='h-12 w-12 text-gray-400 mx-auto mb-4' />
							<p className='text-gray-600'>No audit logs found</p>
							<p className='text-sm text-muted-foreground'>
								Try adjusting your search terms
							</p>
						</div>
					) : (
						<div className='overflow-x-auto'>
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Date</TableHead>
										<TableHead>Admin</TableHead>
										<TableHead>Action</TableHead>
										<TableHead>Resource</TableHead>
										<TableHead>IP Address</TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{auditLogs.map((log) => (
										<TableRow key={log.id}>
											<TableCell>
												<div className='flex items-center gap-2'>
													<Clock className='h-4 w-4 text-muted-foreground' />
													<div>
														<div className='font-medium'>
															{new Date(log.created_at).toLocaleDateString()}
														</div>
														<div className='text-sm text-muted-foreground'>
															{new Date(log.created_at).toLocaleTimeString()}
														</div>
													</div>
												</div>
											</TableCell>
											<TableCell>
												<div className='flex items-center gap-2'>
													<User className='h-4 w-4 text-muted-foreground' />
													<div>
														<div className='font-medium'>
															{log.admin?.full_name || "Unknown"}
														</div>
														<div className='text-sm text-muted-foreground'>
															{log.admin?.email || "No email"}
														</div>
													</div>
												</div>
											</TableCell>
											<TableCell>
												<Badge variant={getActionBadgeVariant(log.action_type)}>
													{log.action_type}
												</Badge>
											</TableCell>
											<TableCell>
												<div className='flex items-center gap-2'>
													<span className='font-medium'>
														{log.resource_type}
													</span>
													{log.resource_id && (
														<Badge variant='outline' className='text-xs'>
															{log.resource_id}
														</Badge>
													)}
												</div>
											</TableCell>
											<TableCell>
												<span className='font-mono text-sm'>
													{log.ip_address || "Unknown"}
												</span>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	);
}

// Compact version for smaller spaces
export function CompactAuditLogViewer({
	className = "",
}: Omit<AuditLogViewerProps, "refreshInterval">) {
	const { user } = useAuth();
	const { isAdmin, hasPermission, loading: adminLoading } = useAdminCheck();
	const [recentLogs, setRecentLogs] = useState<AuditLogEntry[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const fetchRecentLogs = async () => {
			try {
				const response = await AdminService.getAuditLogs({
					page: 1,
					limit: 5,
				});

				if (response.success && response.data) {
					setRecentLogs((response.data.auditLogs as AuditLogEntry[]) || []);
				}
			} catch (err) {
				console.error("Failed to fetch recent audit logs:", err);
			} finally {
				setLoading(false);
			}
		};

		if (hasPermission("view_audit_logs")) {
			fetchRecentLogs();
		}
	}, [hasPermission]);

	if (!hasPermission("view_audit_logs")) {
		return (
			<div className={`text-center p-4 ${className}`}>
				<AlertCircle className='h-8 w-8 text-gray-400 mx-auto mb-2' />
				<p className='text-sm text-gray-500'>No permission</p>
			</div>
		);
	}

	if (adminLoading || loading) {
		return (
			<div className={`flex items-center justify-center p-4 ${className}`}>
				<Loader2 className='h-6 w-6 animate-spin' />
			</div>
		);
	}

	return (
		<div className={`space-y-3 ${className}`}>
			<div className='flex items-center justify-between'>
				<h3 className='font-semibold'>Recent Audit Logs</h3>
				<Shield className='h-4 w-4 text-muted-foreground' />
			</div>
			{recentLogs.length === 0 ? (
				<div className='text-center py-4 text-gray-500'>
					<p className='text-sm'>No recent activity</p>
				</div>
			) : (
				<div className='space-y-2'>
					{recentLogs.map((log) => (
						<div
							key={log.id}
							className='flex items-center justify-between p-2 bg-muted rounded-lg'
						>
							<div className='flex items-center gap-2'>
								<User className='h-3 w-3 text-muted-foreground' />
								<span className='text-sm font-medium'>
									{log.admin?.full_name || "Unknown"}
								</span>
								<Badge variant='outline' className='text-xs'>
									{log.action_type}
								</Badge>
							</div>
							<span className='text-xs text-muted-foreground'>
								{new Date(log.created_at).toLocaleTimeString()}
							</span>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
