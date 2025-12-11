const nodemailer = require("nodemailer");

/**
 * Email Service for sending verification and notification emails
 */
class EmailService {
	constructor() {
		this.transporter = null;
		this.initialized = false;
	}

	/**
	 * Initialize the email transporter
	 */
	initialize() {
		if (this.initialized) return;

		// Check if email is configured
		if (!process.env.EMAIL_USER || process.env.EMAIL_USER === "your-email@gmail.com") {
			console.warn("⚠️ Email service not configured. Set EMAIL_USER and EMAIL_PASS in .env");
			return;
		}

		this.transporter = nodemailer.createTransport({
			host: process.env.EMAIL_HOST || "smtp.gmail.com",
			port: parseInt(process.env.EMAIL_PORT || "587"),
			secure: process.env.EMAIL_PORT === "465", // true for 465, false for other ports
			auth: {
				user: process.env.EMAIL_USER,
				pass: process.env.EMAIL_PASS,
			},
		});

		this.initialized = true;
		console.log("✅ Email service initialized");
	}

	/**
	 * Send an email
	 */
	async sendEmail({ to, subject, html, text }) {
		this.initialize();

		if (!this.transporter) {
			console.warn("Email not sent - service not configured");
			return { success: false, error: "Email service not configured" };
		}

		try {
			const info = await this.transporter.sendMail({
				from: `"Altitude Prep" <${process.env.EMAIL_USER}>`,
				to,
				subject,
				text,
				html,
			});

			console.log(`📧 Email sent to ${to}: ${info.messageId}`);
			return { success: true, messageId: info.messageId };
		} catch (error) {
			console.error("Email send error:", error);
			return { success: false, error: error.message };
		}
	}

	/**
	 * Send email verification email
	 */
	async sendVerificationEmail(user, verificationToken) {
		const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

		const html = `
			<!DOCTYPE html>
			<html>
			<head>
				<style>
					body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
					.container { max-width: 600px; margin: 0 auto; padding: 20px; }
					.header { background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%); padding: 30px; text-align: center; }
					.header h1 { color: #fbbf24; margin: 0; }
					.content { background: #f9f9f9; padding: 30px; }
					.button { display: inline-block; background: #fbbf24; color: #000; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
					.footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
					.code { background: #e5e5e5; padding: 10px 20px; font-size: 24px; letter-spacing: 4px; font-family: monospace; display: inline-block; margin: 10px 0; }
				</style>
			</head>
			<body>
				<div class="container">
					<div class="header">
						<h1>✈️ Altitude Prep</h1>
					</div>
					<div class="content">
						<h2>Verify Your Email</h2>
						<p>Hi ${user.fullName || "Pilot"},</p>
						<p>Welcome to Altitude Prep! Please verify your email address to complete your registration and start your aviation journey.</p>
						<p style="text-align: center;">
							<a href="${verificationUrl}" class="button">Verify Email Address</a>
						</p>
						<p>Or copy and paste this link into your browser:</p>
						<p style="word-break: break-all; color: #666; font-size: 14px;">${verificationUrl}</p>
						<p>This link will expire in 24 hours.</p>
						<p>If you didn't create an account with Altitude Prep, you can safely ignore this email.</p>
					</div>
					<div class="footer">
						<p>© ${new Date().getFullYear()} Altitude Prep. All rights reserved.</p>
						<p>Helping pilots reach new heights.</p>
					</div>
				</div>
			</body>
			</html>
		`;

		const text = `
			Verify Your Email - Altitude Prep
			
			Hi ${user.fullName || "Pilot"},
			
			Welcome to Altitude Prep! Please verify your email address by clicking the link below:
			
			${verificationUrl}
			
			This link will expire in 24 hours.
			
			If you didn't create an account with Altitude Prep, you can safely ignore this email.
		`;

		return this.sendEmail({
			to: user.email,
			subject: "Verify Your Email - Altitude Prep",
			html,
			text,
		});
	}

	/**
	 * Send password reset email
	 */
	async sendPasswordResetEmail(user, resetToken) {
		const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

		const html = `
			<!DOCTYPE html>
			<html>
			<head>
				<style>
					body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
					.container { max-width: 600px; margin: 0 auto; padding: 20px; }
					.header { background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%); padding: 30px; text-align: center; }
					.header h1 { color: #fbbf24; margin: 0; }
					.content { background: #f9f9f9; padding: 30px; }
					.button { display: inline-block; background: #fbbf24; color: #000; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
					.footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
				</style>
			</head>
			<body>
				<div class="container">
					<div class="header">
						<h1>✈️ Altitude Prep</h1>
					</div>
					<div class="content">
						<h2>Reset Your Password</h2>
						<p>Hi ${user.fullName || "Pilot"},</p>
						<p>We received a request to reset your password. Click the button below to create a new password:</p>
						<p style="text-align: center;">
							<a href="${resetUrl}" class="button">Reset Password</a>
						</p>
						<p>Or copy and paste this link into your browser:</p>
						<p style="word-break: break-all; color: #666; font-size: 14px;">${resetUrl}</p>
						<p>This link will expire in 1 hour.</p>
						<p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
					</div>
					<div class="footer">
						<p>© ${new Date().getFullYear()} Altitude Prep. All rights reserved.</p>
					</div>
				</div>
			</body>
			</html>
		`;

		const text = `
			Reset Your Password - Altitude Prep
			
			Hi ${user.fullName || "Pilot"},
			
			We received a request to reset your password. Click the link below to create a new password:
			
			${resetUrl}
			
			This link will expire in 1 hour.
			
			If you didn't request a password reset, you can safely ignore this email.
		`;

		return this.sendEmail({
			to: user.email,
			subject: "Reset Your Password - Altitude Prep",
			html,
			text,
		});
	}

	/**
	 * Send welcome email after verification
	 */
	async sendWelcomeEmail(user) {
		const html = `
			<!DOCTYPE html>
			<html>
			<head>
				<style>
					body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
					.container { max-width: 600px; margin: 0 auto; padding: 20px; }
					.header { background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%); padding: 30px; text-align: center; }
					.header h1 { color: #fbbf24; margin: 0; }
					.content { background: #f9f9f9; padding: 30px; }
					.button { display: inline-block; background: #fbbf24; color: #000; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
					.footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
					.feature { padding: 10px 0; border-bottom: 1px solid #ddd; }
					.feature:last-child { border-bottom: none; }
				</style>
			</head>
			<body>
				<div class="container">
					<div class="header">
						<h1>✈️ Welcome to Altitude Prep!</h1>
					</div>
					<div class="content">
						<h2>Your Email is Verified! 🎉</h2>
						<p>Hi ${user.fullName || "Pilot"},</p>
						<p>Congratulations! Your email has been verified and your account is now fully activated.</p>
						<p>Here's what you can do now:</p>
						<div class="feature">📝 Take practice tests for your pilot exams</div>
						<div class="feature">📊 Track your progress and identify weak areas</div>
						<div class="feature">🔖 Bookmark questions for later review</div>
						<div class="feature">📈 View detailed analytics of your performance</div>
						<p style="text-align: center;">
							<a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a>
						</p>
						<p>You have a ${process.env.TRIAL_PERIOD_DAYS || 7}-day free trial to explore all features!</p>
					</div>
					<div class="footer">
						<p>© ${new Date().getFullYear()} Altitude Prep. All rights reserved.</p>
						<p>Clear skies ahead! ✈️</p>
					</div>
				</div>
			</body>
			</html>
		`;

		return this.sendEmail({
			to: user.email,
			subject: "Welcome to Altitude Prep! ✈️",
			html,
			text: `Welcome to Altitude Prep, ${user.fullName}! Your email is verified and you're ready to start your aviation journey.`,
		});
	}
}

// Export singleton instance
module.exports = new EmailService();
