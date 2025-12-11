const User = require("../models/user/User");
const Test = require("../models/test/Test");
const Question = require("../models/question/Question");
const TestTemplate = require("../models/test/TestTemplate");
const Subscription = require("../models/subscription/Subscription");
const AuditLog = require("../models/audit/AuditLog");
const SystemSetting = require("../models/system/SystemSetting");
const Notification = require("../models/notification/Notification");
const Bookmark = require("../models/bookmark/Bookmark");
const ApiResponse = require("../utils/response");

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (Admin only)
const getDashboardStats = async (req, res) => {
	try {
		// Get user statistics
		const totalUsers = await User.countDocuments();
		const activeUsers = await User.countDocuments({
			lastLoginAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
		});
		const newUsersThisMonth = await User.countDocuments({
			createdAt: {
				$gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
			},
		});

		// Get test statistics
		const totalTests = await Test.countDocuments();
		const completedTests = await Test.countDocuments({ status: "completed" });
		const testsThisMonth = await Test.countDocuments({
			createdAt: {
				$gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
			},
		});

		// Get question statistics
		const totalQuestions = await Question.countDocuments();
		const activeQuestions = await Question.countDocuments({ isActive: true });
		const questionsByDifficulty = await Question.aggregate([
			{ $group: { _id: "$difficulty", count: { $sum: 1 } } },
			{ $sort: { _id: 1 } },
		]);

		// Get subscription statistics
		const totalSubscriptions = await Subscription.countDocuments();
		const activeSubscriptions = await Subscription.countDocuments({
			status: "active",
		});
		const subscriptionsByTier = await Subscription.aggregate([
			{ $group: { _id: "$tier", count: { $sum: 1 } } },
			{ $sort: { _id: 1 } },
		]);

		// Get revenue statistics (if applicable)
		const totalRevenue = await Subscription.aggregate([
			{ $match: { status: "active" } },
			{ $group: { _id: null, total: { $sum: "$price" } } },
		]);

		// Get recent activity
		const recentTests = await Test.find()
			.populate("user", "fullName email")
			.populate("template", "name type")
			.sort({ createdAt: -1 })
			.limit(10);

		const recentUsers = await User.find()
			.sort({ createdAt: -1 })
			.limit(10)
			.select("fullName email createdAt lastLoginAt");

		// Get performance metrics
		const averageTestScore = await Test.aggregate([
			{ $match: { status: "completed" } },
			{ $group: { _id: null, avgScore: { $avg: "$results.score" } } },
		]);

		const averageTestDuration = await Test.aggregate([
			{ $match: { status: "completed" } },
			{ $group: { _id: null, avgDuration: { $avg: "$results.totalTime" } } },
		]);

		res.json({
			success: true,
			data: {
				users: {
					total: totalUsers,
					active: activeUsers,
					newThisMonth: newUsersThisMonth,
				},
				tests: {
					total: totalTests,
					completed: completedTests,
					thisMonth: testsThisMonth,
					averageScore: averageTestScore[0]?.avgScore || 0,
					averageDuration: averageTestDuration[0]?.avgDuration || 0,
				},
				questions: {
					total: totalQuestions,
					active: activeQuestions,
					byDifficulty: questionsByDifficulty,
				},
				subscriptions: {
					total: totalSubscriptions,
					active: activeSubscriptions,
					byTier: subscriptionsByTier,
					totalRevenue: totalRevenue[0]?.total || 0,
				},
				recentActivity: {
					tests: recentTests,
					users: recentUsers,
				},
			},
		});
	} catch (error) {
		console.error("Get admin dashboard stats error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting dashboard statistics",
		});
	}
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin only)
const getAllUsers = async (req, res) => {
	try {
		const { page = 1, limit = 20, search, role, subscription } = req.query;

		// Build filter object
		const filter = {};
		if (search) {
			filter.$or = [
				{ fullName: { $regex: search, $options: "i" } },
				{ email: { $regex: search, $options: "i" } },
			];
		}
		if (role) filter.role = role;
		if (subscription) filter["subscription.tier"] = subscription;

		const users = await User.find(filter)
			.select("-password -refreshToken")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await User.countDocuments(filter);

		res.json({
			success: true,
			data: {
				users,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / limit),
					total,
				},
			},
		});
	} catch (error) {
		console.error("Get all users error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting users",
		});
	}
};

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private (Admin only)
const getUserById = async (req, res) => {
	try {
		// Fixed: Correct field name is "subscriptionId", not "subscription.subscriptionId"
		const user = await User.findById(req.params.id)
			.select("-password -refreshToken")
			.populate("subscriptionId");

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// Get user's test history
		const userTests = await Test.find({ user: user._id })
			.populate("template", "name type")
			.sort({ createdAt: -1 })
			.limit(20);

		res.json({
			success: true,
			data: {
				user,
				tests: userTests,
			},
		});
	} catch (error) {
		console.error("Get user by ID error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting user",
		});
	}
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private (Admin only)
const updateUserRole = async (req, res) => {
	try {
		const { role } = req.body;
		const userId = req.params.id;

		if (!["user", "admin", "moderator"].includes(role)) {
			return res.status(400).json({
				success: false,
				message: "Invalid role",
			});
		}

		const user = await User.findByIdAndUpdate(
			userId,
			{ role },
			{ new: true, runValidators: true }
		);

		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		res.json({
			success: true,
			message: "User role updated successfully",
			data: { user },
		});
	} catch (error) {
		console.error("Update user role error:", error);
		res.status(500).json({
			success: false,
			message: "Server error updating user role",
		});
	}
};

// @desc    Get all questions
// @route   GET /api/admin/questions
// @access  Private (Admin only)
const getAllQuestions = async (req, res) => {
	try {
		const {
			page = 1,
			limit = 20,
			subject,
			topic,
			difficulty,
			status,
		} = req.query;

		// Build filter object
		const filter = {};
		if (subject) filter.subject = subject;
		if (topic) filter.topic = topic;
		if (difficulty) filter.difficulty = difficulty;
		if (status) filter.isActive = status === "active";

		const questions = await Question.find(filter)
			.populate("subject", "name icon color")
			.populate("topic", "name")
			.sort({ createdAt: -1 })
			.limit(limit * 1)
			.skip((page - 1) * limit);

		const total = await Question.countDocuments(filter);

		res.json({
			success: true,
			data: {
				questions,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / limit),
					total,
				},
			},
		});
	} catch (error) {
		console.error("Get all questions error:", error);
		res.status(500).json({
			success: false,
			message: "Server error getting questions",
		});
	}
};

// @desc    Create question
// @route   POST /api/admin/questions
// @access  Private (Admin only)
const createQuestion = async (req, res) => {
	try {
		const questionData = req.body;
		questionData.createdBy = req.user.id;

		const question = await Question.create(questionData);

		res.status(201).json({
			success: true,
			message: "Question created successfully",
			data: { question },
		});
	} catch (error) {
		console.error("Create question error:", error);
		res.status(500).json({
			success: false,
			message: "Server error creating question",
		});
	}
};

// @desc    Update question
// @route   PUT /api/admin/questions/:id
// @access  Private (Admin only)
const updateQuestion = async (req, res) => {
	try {
		const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
			new: true,
			runValidators: true,
		});

		if (!question) {
			return res.status(404).json({
				success: false,
				message: "Question not found",
			});
		}

		res.json({
			success: true,
			message: "Question updated successfully",
			data: { question },
		});
	} catch (error) {
		console.error("Update question error:", error);
		res.status(500).json({
			success: false,
			message: "Server error updating question",
		});
	}
};

// @desc    Delete question
// @route   DELETE /api/admin/questions/:id
// @access  Private (Admin only)
const deleteQuestion = async (req, res) => {
	try {
		const question = await Question.findByIdAndDelete(req.params.id);

		if (!question) {
			return res.status(404).json({
				success: false,
				message: "Question not found",
			});
		}

		res.json({
			success: true,
			message: "Question deleted successfully",
		});
	} catch (error) {
		console.error("Delete question error:", error);
		res.status(500).json({
			success: false,
			message: "Server error deleting question",
		});
	}
};

// @desc    Get audit logs
// @route   GET /api/admin/audit-logs
// @access  Private (Admin only)
const getAuditLogs = async (req, res) => {
	try {
		const {
			page = 1,
			limit = 50,
			startDate,
			endDate,
			action,
			resource,
			severity,
			status,
			userId,
		} = req.query;

		const filters = {
			startDate,
			endDate,
			action,
			resource,
			severity,
			status,
			userId,
		};

		const options = {
			page: parseInt(page),
			limit: parseInt(limit),
		};

		const auditLogs = await AuditLog.getAuditLogs(filters, options);
		const total = await AuditLog.countDocuments(filters);

		res.json(
			ApiResponse.success("Audit logs retrieved successfully", {
				auditLogs,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / parseInt(limit)),
					total,
					limit: parseInt(limit),
				},
			})
		);
	} catch (error) {
		console.error("Get audit logs error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving audit logs"));
	}
};

// @desc    Get audit statistics
// @route   GET /api/admin/audit-stats
// @access  Private (Admin only)
const getAuditStats = async (req, res) => {
	try {
		const { startDate, endDate } = req.query;
		const filters = { startDate, endDate };

		const stats = await AuditLog.getAuditStats(filters);

		res.json(
			ApiResponse.success("Audit statistics retrieved successfully", {
				stats: stats[0] || {
					totalLogs: 0,
					successCount: 0,
					failureCount: 0,
					warningCount: 0,
					criticalCount: 0,
					successRate: 0,
				},
			})
		);
	} catch (error) {
		console.error("Get audit stats error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving audit statistics"));
	}
};

// @desc    Get system settings
// @route   GET /api/admin/settings
// @access  Private (Admin only)
const getSystemSettings = async (req, res) => {
	try {
		const { category } = req.query;

		let settings;
		if (category) {
			settings = await SystemSetting.getSettingsByCategory(category);
		} else {
			settings = await SystemSetting.getAllSettings();
		}

		res.json(
			ApiResponse.success("System settings retrieved successfully", {
				settings,
			})
		);
	} catch (error) {
		console.error("Get system settings error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving system settings"));
	}
};

// @desc    Update system setting
// @route   PUT /api/admin/settings/:key
// @access  Private (Admin only)
const updateSystemSetting = async (req, res) => {
	try {
		const { key } = req.params;
		const { value } = req.body;
		const updatedBy = req.user.id;

		const setting = await SystemSetting.getSetting(key);
		if (!setting) {
			return res.status(404).json(ApiResponse.error("Setting not found"));
		}

		// Validate value
		if (!setting.validateValue(value)) {
			return res
				.status(400)
				.json(ApiResponse.error("Invalid value for this setting"));
		}

		const updatedSetting = await SystemSetting.setSetting(
			key,
			value,
			updatedBy
		);

		// Log the change
		await AuditLog.createLog({
			user: updatedBy,
			action: "admin_action",
			resource: "system",
			resourceId: updatedSetting._id,
			description: `Updated system setting: ${key}`,
			details: {
				key,
				oldValue: setting.value,
				newValue: value,
			},
			severity: "medium",
		});

		res.json(
			ApiResponse.success("System setting updated successfully", {
				setting: updatedSetting,
			})
		);
	} catch (error) {
		console.error("Update system setting error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error updating system setting"));
	}
};

// @desc    Create system setting
// @route   POST /api/admin/settings
// @access  Private (Admin only)
const createSystemSetting = async (req, res) => {
	try {
		const settingData = req.body;
		settingData.updatedBy = req.user.id;

		const setting = await SystemSetting.create(settingData);

		// Log the creation
		await AuditLog.createLog({
			user: req.user.id,
			action: "admin_action",
			resource: "system",
			resourceId: setting._id,
			description: `Created system setting: ${setting.key}`,
			details: {
				key: setting.key,
				value: setting.value,
				category: setting.category,
			},
			severity: "medium",
		});

		res.status(201).json(
			ApiResponse.success("System setting created successfully", {
				setting,
			})
		);
	} catch (error) {
		console.error("Create system setting error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error creating system setting"));
	}
};

// @desc    Delete system setting
// @route   DELETE /api/admin/settings/:key
// @access  Private (Admin only)
const deleteSystemSetting = async (req, res) => {
	try {
		const { key } = req.params;

		const setting = await SystemSetting.deleteSetting(key);
		if (!setting) {
			return res.status(404).json(ApiResponse.error("Setting not found"));
		}

		// Log the deletion
		await AuditLog.createLog({
			user: req.user.id,
			action: "admin_action",
			resource: "system",
			description: `Deleted system setting: ${key}`,
			details: {
				key,
				value: setting.value,
			},
			severity: "high",
		});

		res.json(ApiResponse.success("System setting deleted successfully"));
	} catch (error) {
		console.error("Delete system setting error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error deleting system setting"));
	}
};

// @desc    Get analytics data
// @route   GET /api/admin/analytics
// @access  Private (Admin only)
const getAnalytics = async (req, res) => {
	try {
		const { period = "30d", type = "overview" } = req.query;

		// Calculate date range
		const endDate = new Date();
		const startDate = new Date();
		switch (period) {
			case "7d":
				startDate.setDate(endDate.getDate() - 7);
				break;
			case "30d":
				startDate.setDate(endDate.getDate() - 30);
				break;
			case "90d":
				startDate.setDate(endDate.getDate() - 90);
				break;
			case "1y":
				startDate.setFullYear(endDate.getFullYear() - 1);
				break;
			default:
				startDate.setDate(endDate.getDate() - 30);
		}

		let analytics = {};

		switch (type) {
			case "overview":
				analytics = await getOverviewAnalytics(startDate, endDate);
				break;
			case "users":
				analytics = await getUserAnalytics(startDate, endDate);
				break;
			case "tests":
				analytics = await getTestAnalytics(startDate, endDate);
				break;
			case "questions":
				analytics = await getQuestionAnalytics(startDate, endDate);
				break;
			case "revenue":
				analytics = await getRevenueAnalytics(startDate, endDate);
				break;
			default:
				analytics = await getOverviewAnalytics(startDate, endDate);
		}

		res.json(
			ApiResponse.success("Analytics data retrieved successfully", {
				analytics,
				period,
				dateRange: { startDate, endDate },
			})
		);
	} catch (error) {
		console.error("Get analytics error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving analytics"));
	}
};

// Helper function for overview analytics
const getOverviewAnalytics = async (startDate, endDate) => {
	const [
		userStats,
		testStats,
		questionStats,
		subscriptionStats,
		recentActivity,
	] = await Promise.all([
		User.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					count: { $sum: 1 },
				},
			},
			{ $sort: { _id: 1 } },
		]),
		Test.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					count: { $sum: 1 },
					completed: {
						$sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
					},
				},
			},
			{ $sort: { _id: 1 } },
		]),
		Question.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					count: { $sum: 1 },
				},
			},
			{ $sort: { _id: 1 } },
		]),
		Subscription.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					count: { $sum: 1 },
					revenue: { $sum: "$price" },
				},
			},
			{ $sort: { _id: 1 } },
		]),
		AuditLog.find({
			createdAt: { $gte: startDate, $lte: endDate },
		})
			.populate("user", "fullName email")
			.sort({ createdAt: -1 })
			.limit(20),
	]);

	return {
		userStats,
		testStats,
		questionStats,
		subscriptionStats,
		recentActivity,
	};
};

// Helper function for user analytics
const getUserAnalytics = async (startDate, endDate) => {
	const [userGrowth, userActivity, userRoles] = await Promise.all([
		User.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					newUsers: { $sum: 1 },
				},
			},
			{ $sort: { _id: 1 } },
		]),
		User.aggregate([
			{
				$match: {
					lastLoginAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$lastLoginAt" },
					},
					activeUsers: { $sum: 1 },
				},
			},
			{ $sort: { _id: 1 } },
		]),
		User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
	]);

	return {
		userGrowth,
		userActivity,
		userRoles,
	};
};

// Helper function for test analytics
const getTestAnalytics = async (startDate, endDate) => {
	const [testStats, testPerformance, testSubjects] = await Promise.all([
		Test.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					totalTests: { $sum: 1 },
					completedTests: {
						$sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
					},
					abandonedTests: {
						$sum: { $cond: [{ $eq: ["$status", "abandoned"] }, 1, 0] },
					},
				},
			},
			{ $sort: { _id: 1 } },
		]),
		Test.aggregate([
			{
				$match: {
					status: "completed",
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: null,
					avgScore: { $avg: "$results.score" },
					avgDuration: { $avg: "$results.totalTime" },
					totalTests: { $sum: 1 },
				},
			},
		]),
		Test.aggregate([
			{
				$match: {
					status: "completed",
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$lookup: {
					from: "testtemplates",
					localField: "template",
					foreignField: "_id",
					as: "templateData",
				},
			},
			{ $unwind: "$templateData" },
			{
				$group: {
					_id: "$templateData.name",
					count: { $sum: 1 },
					avgScore: { $avg: "$results.score" },
				},
			},
			{ $sort: { count: -1 } },
			{ $limit: 10 },
		]),
	]);

	return {
		testStats,
		testPerformance: testPerformance[0] || {
			avgScore: 0,
			avgDuration: 0,
			totalTests: 0,
		},
		testSubjects,
	};
};

// Helper function for question analytics
const getQuestionAnalytics = async (startDate, endDate) => {
	const [questionStats, difficultyStats, subjectStats] = await Promise.all([
		Question.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					newQuestions: { $sum: 1 },
				},
			},
			{ $sort: { _id: 1 } },
		]),
		Question.aggregate([
			{ $group: { _id: "$difficulty", count: { $sum: 1 } } },
		]),
		Question.aggregate([
			{
				$lookup: {
					from: "subjects",
					localField: "subject",
					foreignField: "_id",
					as: "subjectData",
				},
			},
			{ $unwind: "$subjectData" },
			{
				$group: {
					_id: "$subjectData.name",
					count: { $sum: 1 },
				},
			},
			{ $sort: { count: -1 } },
		]),
	]);

	return {
		questionStats,
		difficultyStats,
		subjectStats,
	};
};

// Helper function for revenue analytics
const getRevenueAnalytics = async (startDate, endDate) => {
	const [revenueStats, subscriptionStats] = await Promise.all([
		Subscription.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
					status: "active",
				},
			},
			{
				$group: {
					_id: {
						$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
					},
					dailyRevenue: { $sum: "$price" },
					subscriptions: { $sum: 1 },
				},
			},
			{ $sort: { _id: 1 } },
		]),
		Subscription.aggregate([
			{
				$match: {
					createdAt: { $gte: startDate, $lte: endDate },
				},
			},
			{
				$group: {
					_id: "$tier",
					count: { $sum: 1 },
					revenue: { $sum: "$price" },
				},
			},
		]),
	]);

	return {
		revenueStats,
		subscriptionStats,
	};
};

module.exports = {
	getDashboardStats,
	getAllUsers,
	getUserById,
	updateUserRole,
	getAllQuestions,
	createQuestion,
	updateQuestion,
	deleteQuestion,
	getAuditLogs,
	getAuditStats,
	getSystemSettings,
	updateSystemSetting,
	createSystemSetting,
	deleteSystemSetting,
	getAnalytics,
};
