import { useState, useEffect, useCallback } from "react";
import { AdminService, ApiError } from "@/lib/api-service";
import { useAuth } from "../contexts/auth-context";
import {
	AdminDashboard,
	AdminAuditLogEntry,
	SystemSettingData,
	ContentItem,
	User,
	Question,
} from "@/lib/api-types";

export function useAdminCheck() {
	const { user } = useAuth();
	const [isAdmin, setIsAdmin] = useState(false);
	const [loading, setLoading] = useState(true);
	const [adminRole, setAdminRole] = useState<string | null>(null);
	const [permissions, setPermissions] = useState<string[]>([]);

	useEffect(() => {
		const checkAdminStatus = async () => {
			if (!user) {
				setIsAdmin(false);
				setAdminRole(null);
				setPermissions([]);
				setLoading(false);
				return;
			}

			// Check user role first - only admin users can access admin features
			if (user.role !== "admin") {
				setIsAdmin(false);
				setAdminRole(user.role);
				setPermissions([]);
				setLoading(false);
				return;
			}

			try {
				const response = await AdminService.getDashboard();
				if (response.success && response.data) {
					// If we can access the dashboard, user is admin
					setIsAdmin(true);
					setAdminRole("admin");
					setPermissions([
						"dashboard",
						"users",
						"questions",
						"tests",
						"analytics",
					]);
				} else {
					setIsAdmin(false);
					setAdminRole(user.role);
					setPermissions([]);
				}
			} catch (error) {
				console.error("Error checking admin status:", error);
				// If there's an error, check if it's a 403 (forbidden) - user is not admin
				if (error instanceof ApiError && error.status === 403) {
					setIsAdmin(false);
					setAdminRole(user.role);
					setPermissions([]);
				} else {
					// For other errors, still set as non-admin but log the error
					setIsAdmin(false);
					setAdminRole(user.role);
					setPermissions([]);
				}
			} finally {
				setLoading(false);
			}
		};

		checkAdminStatus();
	}, [user]);

	const hasPermission = useCallback(
		(permission: string) => {
			return permissions.includes(permission);
		},
		[permissions]
	);

	return { isAdmin, adminRole, permissions, hasPermission, loading };
}

export function useAdminDashboard(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [dashboardData, setDashboardData] = useState<AdminDashboard | null>(
		null
	);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user || user.role !== "admin") return;

		let refreshTimer: NodeJS.Timeout;

		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				const response = await AdminService.getDashboard();
				if (response.success && response.data) {
					setDashboardData((response.data as { dashboard: AdminDashboard }).dashboard);
					setLastUpdated(new Date());
				} else {
					setError(response.message || "Failed to load dashboard data");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to load dashboard data"
				);
			} finally {
				setLoading(false);
			}
		};

		refreshTimer = setInterval(loadData, refreshInterval);
		loadData();

		return () => {
			clearInterval(refreshTimer);
		};
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user || user.role !== "admin") return;
		try {
			setLoading(true);
			const response = await AdminService.getDashboard();
			if (response.success && response.data) {
				setDashboardData((response.data as { dashboard: AdminDashboard }).dashboard);
				setLastUpdated(new Date());
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to refresh dashboard"
			);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		dashboardData,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

export function useAdminAuditLogs(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user || user.role !== "admin") return;

		let refreshTimer: NodeJS.Timeout;

		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				const response = await AdminService.getAuditLogs();
				if (response.success && response.data) {
					setAuditLogs((response.data as { auditLogs: AdminAuditLogEntry[] }).auditLogs || []);
					setLastUpdated(new Date());
				} else {
					setError(response.message || "Failed to load audit logs");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to load audit logs"
				);
			} finally {
				setLoading(false);
			}
		};

		refreshTimer = setInterval(loadData, refreshInterval);
		loadData();

		return () => {
			clearInterval(refreshTimer);
		};
	}, [user, refreshInterval]);

	const refresh = useCallback(async () => {
		if (!user || user.role !== "admin") return;
		try {
			setLoading(true);
			const response = await AdminService.getAuditLogs();
			if (response.success && response.data) {
				setAuditLogs((response.data as { auditLogs: AdminAuditLogEntry[] }).auditLogs || []);
				setLastUpdated(new Date());
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to refresh audit logs"
			);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		auditLogs,
		loading,
		error,
		lastUpdated,
		refresh,
	};
}

export function useAdminSystemSettings(refreshInterval: number = 60000) {
	const { user } = useAuth();
	const [settings, setSettings] = useState<SystemSettingData[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user || user.role !== "admin") return;

		let refreshTimer: NodeJS.Timeout;

		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				const response = await AdminService.getSystemSettings();
				if (response.success && response.data) {
					setSettings((response.data as { settings: SystemSettingData[] }).settings || []);
					setLastUpdated(new Date());
				} else {
					setError(response.message || "Failed to load system settings");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to load system settings"
				);
			} finally {
				setLoading(false);
			}
		};

		refreshTimer = setInterval(loadData, refreshInterval);
		loadData();

		return () => {
			clearInterval(refreshTimer);
		};
	}, [user, refreshInterval]);

	const updateSetting = useCallback(
		async (
			settingKey: string,
			settingValue: string,
			dataType: "string" | "number" | "boolean" | "json" = "string",
			description?: string,
			isPublic: boolean = false
		) => {
			if (!user || user.role !== "admin") return;

			try {
				setError(null);
				const response = await AdminService.updateSystemSetting(
					settingKey,
					settingValue
				);

				if (response.success && response.data) {
					setSettings((prev) =>
						prev.map((s) =>
							s.key === settingKey ? (response.data as { setting: SystemSettingData }).setting : s
						)
					);
					return response.data;
				} else {
					throw new Error(response.message || "Failed to update setting");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to update setting"
				);
				throw err;
			}
		},
		[user]
	);

	const deleteSetting = useCallback(
		async (settingKey: string) => {
			if (!user || user.role !== "admin") return;

			try {
				setError(null);
				const response = await AdminService.deleteSystemSetting(settingKey);

				if (response.success) {
					setSettings((prev) =>
						prev.filter((s) => s.key !== settingKey)
					);
				} else {
					throw new Error(response.message || "Failed to delete setting");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to delete setting"
				);
				throw err;
			}
		},
		[user]
	);

	const refresh = useCallback(async () => {
		if (!user || user.role !== "admin") return;
		try {
			setLoading(true);
			const response = await AdminService.getSystemSettings();
			if (response.success && response.data) {
				setSettings((response.data as { settings: SystemSettingData[] }).settings || []);
				setLastUpdated(new Date());
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to refresh system settings"
			);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		settings,
		loading,
		error,
		lastUpdated,
		updateSetting,
		deleteSetting,
		refresh,
	};
}

export function useAdminContentManager(refreshInterval: number = 30000) {
	const { user } = useAuth();
	const [contentItems, setContentItems] = useState<ContentItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

	useEffect(() => {
		if (!user || user.role !== "admin") return;

		let refreshTimer: NodeJS.Timeout;

		const loadData = async () => {
			try {
				setLoading(true);
				setError(null);

				const response = await AdminService.getContentItems();
				if (response.success && response.data) {
					setContentItems((response.data as { contentItems: ContentItem[] }).contentItems || []);
					setLastUpdated(new Date());
				} else {
					setError(response.message || "Failed to load content items");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to load content items"
				);
			} finally {
				setLoading(false);
			}
		};

		refreshTimer = setInterval(loadData, refreshInterval);
		loadData();

		return () => {
			clearInterval(refreshTimer);
		};
	}, [user, refreshInterval]);

	const createContent = useCallback(
		async (contentData: {
			title: string;
			content: string;
			type: "announcement" | "help" | "policy" | "guide";
			status: "draft" | "published" | "archived";
		}) => {
			if (!user || user.role !== "admin") return;

			try {
				setError(null);
				const response = await AdminService.createContentItem(contentData);

				if (response.success && response.data) {
					const newItem = (response.data as { contentItem: ContentItem }).contentItem;
					setContentItems((prev) => [newItem, ...prev]);
					return newItem;
				} else {
					throw new Error(response.message || "Failed to create content");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to create content"
				);
				throw err;
			}
		},
		[user]
	);

	const updateContent = useCallback(
		async (contentId: string, updates: Partial<ContentItem>) => {
			if (!user || user.role !== "admin") return;

			try {
				setError(null);
				const response = await AdminService.updateContentItem(
					contentId,
					updates
				);

				if (response.success && response.data) {
					setContentItems((prev) =>
						prev.map((item) =>
							item.id === contentId ? (response.data as { contentItem: ContentItem }).contentItem : item
						)
					);
					return response.data;
				} else {
					throw new Error(response.message || "Failed to update content");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to update content"
				);
				throw err;
			}
		},
		[user]
	);

	const deleteContent = useCallback(
		async (contentId: string) => {
			if (!user || user.role !== "admin") return;

			try {
				setError(null);
				const response = await AdminService.deleteContentItem(contentId);

				if (response.success) {
					setContentItems((prev) =>
						prev.filter((item) => item.id !== contentId)
					);
				} else {
					throw new Error(response.message || "Failed to delete content");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to delete content"
				);
				throw err;
			}
		},
		[user]
	);

	const refresh = useCallback(async () => {
		if (!user || user.role !== "admin") return;
		try {
			setLoading(true);
			const response = await AdminService.getContentItems();
			if (response.success && response.data) {
				setContentItems((response.data as { contentItems: ContentItem[] }).contentItems || []);
				setLastUpdated(new Date());
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to refresh content items"
			);
		} finally {
			setLoading(false);
		}
	}, [user]);

	return {
		contentItems,
		loading,
		error,
		lastUpdated,
		createContent,
		updateContent,
		deleteContent,
		refresh,
	};
}

export function useAdminUsers() {
	const [users, setUsers] = useState<any[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchUsers = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await AdminService.getUsers();
			if (response.success && response.data) {
				setUsers((response.data as { users: User[] }).users || []);
			} else {
				setError(response.message || "Failed to fetch users");
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to fetch users");
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchUsers();
	}, [fetchUsers]);

	const updateUserRole = async (userId: string, role: string) => {
		try {
			setError(null);
			const response = await AdminService.updateUserRole(userId, role);

			if (response.success) {
				await fetchUsers(); // Refresh users list
			} else {
				throw new Error(response.message || "Failed to update user role");
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to update user role"
			);
			throw err;
		}
	};

	const promoteToAdmin = async (userEmail: string, roleName?: string) => {
		try {
			setError(null);
			const response = await AdminService.promoteUserToAdmin(userEmail);

			if (response.success) {
				await fetchUsers(); // Refresh users list
				return response;
			} else {
				throw new Error(response.message || "Failed to promote user to admin");
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to promote user to admin"
			);
			throw err;
		}
	};

	return {
		users,
		loading,
		error,
		updateUserRole,
		promoteToAdmin,
		refetch: fetchUsers,
	};
}

export function useAdminRoles() {
	const [roles, setRoles] = useState<any[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchRoles = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await AdminService.getRoles();
			if (response.success && response.data) {
				setRoles((response.data as { roles: Array<{ id: string; name: string; permissions: string[] }> }).roles || []);
			} else {
				setError(response.message || "Failed to fetch roles");
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to fetch roles");
		} finally {
			setLoading(false);
		}
	}, []);

	useEffect(() => {
		fetchRoles();
	}, [fetchRoles]);

	const createRole = async (roleData: {
		role_name: string;
		permissions: unknown;
	}) => {
		try {
			setError(null);
			const response = await AdminService.createRole(roleData);

			if (response.success && response.data) {
				setRoles((prev) => [response.data!, ...prev]);
				return response;
			} else {
				throw new Error(response.message || "Failed to create role");
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to create role");
			throw err;
		}
	};

	const updateRole = async (
		roleId: string,
		updates: { role_name?: string; permissions?: unknown }
	) => {
		try {
			setError(null);
			const response = await AdminService.updateRole(roleId, updates);

			if (response.success && response.data) {
				setRoles((prev) =>
					prev.map((role) => (role.id === roleId ? response.data! : role))
				);
				return response;
			} else {
				throw new Error(response.message || "Failed to update role");
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to update role");
			throw err;
		}
	};

	const deleteRole = async (roleId: string) => {
		try {
			setError(null);
			const response = await AdminService.deleteRole(roleId);

			if (response.success) {
				setRoles((prev) => prev.filter((role) => role.id !== roleId));
			} else {
				throw new Error(response.message || "Failed to delete role");
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Failed to delete role");
			throw err;
		}
	};

	return {
		roles,
		loading,
		error,
		createRole,
		updateRole,
		deleteRole,
		refetch: fetchRoles,
	};
}

export function useAdminQuestions() {
	const [questions, setQuestions] = useState<any[]>([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const fetchQuestions = useCallback(
		async (
			filters: {
				review_status?: string;
				subject_id?: string;
				page?: number;
				limit?: number;
			} = {}
		) => {
			try {
				setLoading(true);
				setError(null);

				const response = await AdminService.getQuestions(filters);
				if (response.success && response.data) {
					setQuestions((response.data as { questions: Question[] }).questions || []);
				} else {
					setError(response.message || "Failed to fetch questions");
				}
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to fetch questions"
				);
			} finally {
				setLoading(false);
			}
		},
		[]
	);

	useEffect(() => {
		fetchQuestions();
	}, [fetchQuestions]);

	const updateQuestionStatus = async (questionId: string, status: string) => {
		try {
			setError(null);
			const response = await AdminService.updateQuestionStatus(
				questionId,
				status
			);

			if (response.success) {
				setQuestions((prev) =>
					prev.map((question) =>
						question.id === questionId
							? { ...question, review_status: status }
							: question
					)
				);
			} else {
				throw new Error(response.message || "Failed to update question status");
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to update question status"
			);
			throw err;
		}
	};

	const deleteQuestion = async (questionId: string) => {
		try {
			setError(null);
			const response = await AdminService.deleteQuestion(questionId);

			if (response.success) {
				setQuestions((prev) =>
					prev.filter((question) => question.id !== questionId)
				);
			} else {
				throw new Error(response.message || "Failed to delete question");
			}
		} catch (err) {
			setError(
				err instanceof Error ? err.message : "Failed to delete question"
			);
			throw err;
		}
	};

	return {
		questions,
		loading,
		error,
		fetchQuestions,
		updateQuestionStatus,
		deleteQuestion,
	};
}
