const express = require("express");
const crypto = require("crypto");
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
const User = require("../models/user/User");
const { protect } = require("../middleware/auth");
const { validatePassword } = require("../middleware/passwordValidation");
const {
	generateToken,
	generateRefreshToken,
	verifyToken,
} = require("../utils/jwt");
const asyncHandler = require("../utils/asyncHandler");
const ApiResponse = require("../utils/response");
const emailService = require("../utils/emailService");

const router = express.Router();

// Rate limiting for login/register endpoints
// More lenient in development, stricter in production
const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	max: process.env.NODE_ENV === 'development' ? 100 : 5, // 100 in dev, 5 in prod
	message: "Too many authentication attempts from this IP, please try again after 15 minutes.",
	standardHeaders: true,
	legacyHeaders: false,
	skipSuccessfulRequests: false,
});

// Very strict rate limiting for password reset (3 requests per hour)
const passwordLimiter = rateLimit({
	windowMs: 60 * 60 * 1000, // 1 hour
	max: 3, // 3 requests per hour
	message: "Too many password reset attempts from this IP, please try again after 1 hour.",
	standardHeaders: true,
	legacyHeaders: false,
});

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
router.post(
	"/register",
	authLimiter, // Apply strict rate limiting
	[
		body("email")
			.isEmail()
			.normalizeEmail()
			.withMessage("Please provide a valid email"),
		body("password")
			.isLength({ min: 6 })
			.withMessage("Password must be at least 6 characters long"),
		body("fullName")
			.trim()
			.isLength({ min: 2, max: 50 })
			.withMessage("Full name must be between 2 and 50 characters"),
		validatePassword,
	],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { email, password, fullName } = req.body;

		// Check if user already exists
		const existingUser = await User.findOne({ email });
		if (existingUser) {
			return ApiResponse.error(res, "User already exists with this email", 400);
		}

		// Use transaction to ensure atomic registration
		const mongoose = require("mongoose");
		const session = await mongoose.startSession();

		let user;
		let token;
		let refreshTokenValue;

		try {
			await session.withTransaction(async () => {
				// Create user within transaction
				const [createdUser] = await User.create(
					[
						{
							email,
							password,
							fullName,
						},
					],
					{ session }
				);

				user = createdUser;

				// Create default subscription for user
				const Subscription = require("../models/subscription/Subscription");
				const [subscription] = await Subscription.create(
					[
						{
							user: user._id,
							tier: "free",
							status: "trial",
						},
					],
					{ session }
				);

				// Generate tokens
				token = generateToken(user._id);
				refreshTokenValue = generateRefreshToken(user._id);

				// Update user with subscription reference and tokens in one operation
				user.subscriptionId = subscription._id;
				user.lastLoginAt = new Date();
				user.refreshToken = refreshTokenValue;
				await user.save({ session });
			});
		} finally {
			await session.endSession();
		}

	// Populate subscription for response (outside transaction)
	await user.populate("subscriptionId");

	// Await the async canTakeTest method
	const canTakeTestResult = await user.canTakeTest();

	ApiResponse.success(
		res,
		{
			user: {
				id: user._id,
				email: user.email,
				fullName: user.fullName,
				role: user.role,
				emailVerified: user.emailVerified,
				subscriptionId: user.subscriptionId?._id,
				subscription: user.subscriptionId,
				stats: user.stats,
				isInTrial: user.isInTrialPeriod(),
				canTakeTest: canTakeTestResult,
			},
			token,
			refreshToken: refreshTokenValue,
		},
		"User registered successfully",
		201
	);
	})
);

// @desc    Google OAuth login/register
// @route   POST /api/auth/google
// @access  Public
router.post(
	"/google",
	[
		body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email"),
		body("fullName").trim().isLength({ min: 1 }).withMessage("Full name is required"),
		body("googleId").notEmpty().withMessage("Google ID is required"),
	],
	asyncHandler(async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { email, fullName, googleId, avatar } = req.body;

		// Check if user exists
		let user = await User.findOne({ email });

		if (user) {
			// User exists - update Google ID if not set
			if (!user.googleId) {
				user.googleId = googleId;
				if (avatar) user.avatar = avatar;
				await user.save();
			}
		} else {
			// Create new user with Google OAuth
			const mongoose = require("mongoose");
			const session = await mongoose.startSession();

			try {
				await session.withTransaction(async () => {
					const [createdUser] = await User.create(
						[{
							email,
							fullName,
							googleId,
							avatar,
							password: require("crypto").randomBytes(32).toString("hex"), // Random password for OAuth users
							emailVerified: true, // Google emails are verified
						}],
						{ session }
					);

					user = createdUser;

					// Create default subscription
					const Subscription = require("../models/subscription/Subscription");
					const [subscription] = await Subscription.create(
						[{ user: user._id, tier: "free", status: "trial" }],
						{ session }
					);

					user.subscriptionId = subscription._id;
					await user.save({ session });
				});
			} finally {
				await session.endSession();
			}
		}

		// Generate tokens
		const token = generateToken(user._id);
		const refreshToken = generateRefreshToken(user._id);

		user.lastLoginAt = new Date();
		user.refreshToken = refreshToken;
		await user.save();

		await user.populate("subscriptionId");
		const canTakeTestResult = await user.canTakeTest();

		ApiResponse.success(res, {
			user: {
				id: user._id,
				email: user.email,
				fullName: user.fullName,
				role: user.role,
				emailVerified: user.emailVerified,
				subscription: user.subscriptionId,
				stats: user.stats,
				isInTrial: user.isInTrialPeriod(),
				canTakeTest: canTakeTestResult,
			},
			token,
			refreshToken,
		}, user ? "Login successful" : "User registered successfully");
	})
);

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
router.post(
	"/login",
	authLimiter, // Apply strict rate limiting
	[
		body("email")
			.isEmail()
			.normalizeEmail()
			.withMessage("Please provide a valid email"),
		body("password").notEmpty().withMessage("Password is required"),
	],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { email, password } = req.body;

		// Check for user
		const user = await User.findOne({ email }).select("+password");
		if (!user) {
			return ApiResponse.unauthorized(res, "Invalid credentials");
		}

		// Check if user is active
		if (!user.isActive) {
			return ApiResponse.unauthorized(res, "Account is deactivated");
		}

		// Check if password matches
		const isMatch = await user.matchPassword(password);
		if (!isMatch) {
			return ApiResponse.unauthorized(res, "Invalid credentials");
		}

		// Generate tokens
		const token = generateToken(user._id);
		const refreshToken = generateRefreshToken(user._id);

		// Update last login and refresh token
		user.lastLoginAt = new Date();
		user.refreshToken = refreshToken;
		await user.save();

		// Populate subscription for response
		await user.populate("subscriptionId");

		// Await the async canTakeTest method
		const canTakeTestResult = await user.canTakeTest();

		ApiResponse.success(
			res,
			{
				user: {
					id: user._id,
					email: user.email,
					fullName: user.fullName,
					role: user.role,
					emailVerified: user.emailVerified,
					subscriptionId: user.subscriptionId?._id,
					subscription: user.subscriptionId,
					stats: user.stats,
					isInTrial: user.isInTrialPeriod(),
					canTakeTest: canTakeTestResult,
				},
				token,
				refreshToken,
			},
			"Login successful"
		);
	})
);

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
router.get(
	"/me",
	protect,
	asyncHandler(async (req, res) => {
		const user = await User.findById(req.user.id).populate("subscriptionId");

		// Await the async canTakeTest method
		const canTakeTestResult = await user.canTakeTest();

		ApiResponse.success(res, {
			user: {
				id: user._id,
				email: user.email,
				fullName: user.fullName,
				avatar: user.avatar,
				role: user.role,
				emailVerified: user.emailVerified,
				subscriptionId: user.subscriptionId?._id,
				subscription: user.subscriptionId,
				preferences: user.preferences,
				stats: user.stats,
				isInTrial: user.isInTrialPeriod(),
				canTakeTest: canTakeTestResult,
			},
		});
	})
);

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
router.put(
	"/profile",
	protect,
	[
		body("fullName")
			.optional()
			.trim()
			.isLength({ min: 2, max: 50 })
			.withMessage("Full name must be between 2 and 50 characters"),
		body("avatar").optional().isURL().withMessage("Avatar must be a valid URL"),
	],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { fullName, avatar } = req.body;
		const updateData = {};

		if (fullName) updateData.fullName = fullName;
		if (avatar) updateData.avatar = avatar;

		const user = await User.findByIdAndUpdate(req.user.id, updateData, {
			new: true,
			runValidators: true,
		}).populate("subscriptionId");

		// Await the async canTakeTest method
		const canTakeTestResult = await user.canTakeTest();

		ApiResponse.success(
			res,
			{
				user: {
					id: user._id,
					email: user.email,
					fullName: user.fullName,
					avatar: user.avatar,
					role: user.role,
					emailVerified: user.emailVerified,
					subscriptionId: user.subscriptionId?._id,
					subscription: user.subscriptionId,
					preferences: user.preferences,
					stats: user.stats,
					isInTrial: user.isInTrialPeriod(),
					canTakeTest: canTakeTestResult,
				},
			},
			"Profile updated successfully"
		);
	})
);

// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
router.put(
	"/change-password",
	protect,
	[
		body("currentPassword")
			.notEmpty()
			.withMessage("Current password is required"),
		body("newPassword")
			.isLength({ min: 6 })
			.withMessage("New password must be at least 6 characters long"),
		validatePassword,
	],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { currentPassword, newPassword } = req.body;

		// Get user with password
		const user = await User.findById(req.user.id).select("+password");

		// Check current password
		const isMatch = await user.matchPassword(currentPassword);
		if (!isMatch) {
			return ApiResponse.error(res, "Current password is incorrect", 400);
		}

		// Update password
		user.password = newPassword;
		await user.save();

		ApiResponse.success(res, null, "Password updated successfully");
	})
);

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Public
router.post(
	"/refresh",
	[body("refreshToken").notEmpty().withMessage("Refresh token is required")],
	asyncHandler(async (req, res) => {
		// Check for validation errors
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { refreshToken } = req.body;

		// Verify refresh token
		const decoded = verifyToken(refreshToken, process.env.JWT_REFRESH_SECRET);
		if (!decoded) {
			return ApiResponse.unauthorized(res, "Invalid refresh token");
		}

		const user = await User.findById(decoded.id);

		if (!user || !user.isActive) {
			return ApiResponse.unauthorized(res, "Invalid refresh token");
		}

		// Verify that the refresh token matches the one stored for the user
		if (user.refreshToken !== refreshToken) {
			return ApiResponse.unauthorized(res, "Invalid refresh token");
		}

		// Generate new tokens
		const token = generateToken(user._id);
		const newRefreshToken = generateRefreshToken(user._id);

		// Save new refresh token to user
		user.refreshToken = newRefreshToken;
		await user.save();

		ApiResponse.success(res, {
			token,
			refreshToken: newRefreshToken,
		});
	})
);

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
router.post(
	"/logout",
	protect,
	asyncHandler(async (req, res) => {
		// Clear refresh token from user
		await User.findByIdAndUpdate(req.user.id, { refreshToken: null });

		ApiResponse.success(res, null, "Logged out successfully");
	})
);

// @desc    Send email verification
// @route   POST /api/auth/send-verification
// @access  Private
router.post(
	"/send-verification",
	protect,
	asyncHandler(async (req, res) => {
		const user = await User.findById(req.user.id);

		if (!user) {
			return ApiResponse.error(res, "User not found", 404);
		}

		if (user.emailVerified) {
			return ApiResponse.error(res, "Email is already verified", 400);
		}

		// Generate verification token
		const verificationToken = crypto.randomBytes(32).toString("hex");
		const hashedToken = crypto
			.createHash("sha256")
			.update(verificationToken)
			.digest("hex");

		// Save hashed token to user (expires in 24 hours)
		user.emailVerificationToken = hashedToken;
		user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000;
		await user.save();

		// Send verification email
		const result = await emailService.sendVerificationEmail(user, verificationToken);

		if (!result.success) {
			console.error("Email send failed:", result.error);
			// Provide more helpful error message
			const errorMsg = result.error === "Email service not configured" 
				? "Email service is not configured. Please contact support."
				: `Failed to send verification email: ${result.error}`;
			return ApiResponse.error(res, errorMsg, 500);
		}

		ApiResponse.success(res, null, "Verification email sent successfully");
	})
);

// @desc    Verify email with token
// @route   POST /api/auth/verify-email
// @access  Public
router.post(
	"/verify-email",
	[body("token").notEmpty().withMessage("Verification token is required")],
	asyncHandler(async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { token } = req.body;

		// Hash the token to compare with stored hash
		const hashedToken = crypto
			.createHash("sha256")
			.update(token)
			.digest("hex");

		// Find user with matching token that hasn't expired
		const user = await User.findOne({
			emailVerificationToken: hashedToken,
			emailVerificationExpires: { $gt: Date.now() },
		});

		if (!user) {
			return ApiResponse.error(res, "Invalid or expired verification token", 400);
		}

		// Mark email as verified
		user.emailVerified = true;
		user.emailVerificationToken = null;
		user.emailVerificationExpires = null;
		await user.save();

		// Send welcome email
		await emailService.sendWelcomeEmail(user);

		ApiResponse.success(res, { emailVerified: true }, "Email verified successfully");
	})
);

// @desc    Request password reset
// @route   POST /api/auth/forgot-password
// @access  Public
router.post(
	"/forgot-password",
	passwordLimiter,
	[body("email").isEmail().normalizeEmail().withMessage("Please provide a valid email")],
	asyncHandler(async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { email } = req.body;
		const user = await User.findOne({ email });

		// Always return success to prevent email enumeration
		if (!user) {
			return ApiResponse.success(res, null, "If an account exists with this email, a password reset link has been sent");
		}

		// Generate reset token
		const resetToken = crypto.randomBytes(32).toString("hex");
		const hashedToken = crypto
			.createHash("sha256")
			.update(resetToken)
			.digest("hex");

		// Save hashed token to user (expires in 1 hour)
		user.passwordResetToken = hashedToken;
		user.passwordResetExpires = Date.now() + 60 * 60 * 1000;
		await user.save();

		// Send password reset email
		const result = await emailService.sendPasswordResetEmail(user, resetToken);

		if (!result.success) {
			user.passwordResetToken = null;
			user.passwordResetExpires = null;
			await user.save();
			return ApiResponse.error(res, "Failed to send password reset email", 500);
		}

		ApiResponse.success(res, null, "If an account exists with this email, a password reset link has been sent");
	})
);

// @desc    Reset password with token
// @route   POST /api/auth/reset-password
// @access  Public
router.post(
	"/reset-password",
	[
		body("token").notEmpty().withMessage("Reset token is required"),
		body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
		validatePassword,
	],
	asyncHandler(async (req, res) => {
		const errors = validationResult(req);
		if (!errors.isEmpty()) {
			return ApiResponse.validationError(res, errors.array());
		}

		const { token, password } = req.body;

		// Hash the token to compare with stored hash
		const hashedToken = crypto
			.createHash("sha256")
			.update(token)
			.digest("hex");

		// Find user with matching token that hasn't expired
		const user = await User.findOne({
			passwordResetToken: hashedToken,
			passwordResetExpires: { $gt: Date.now() },
		});

		if (!user) {
			return ApiResponse.error(res, "Invalid or expired reset token", 400);
		}

		// Update password and clear reset token
		user.password = password;
		user.passwordResetToken = null;
		user.passwordResetExpires = null;
		user.refreshToken = null; // Invalidate all sessions
		await user.save();

		ApiResponse.success(res, null, "Password reset successfully. Please login with your new password.");
	})
);

module.exports = router;
