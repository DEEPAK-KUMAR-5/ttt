const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const mongoSanitize = require("express-mongo-sanitize");
const hpp = require("hpp");
const xss = require("xss-clean");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const { validateEnvironment } = require("./config/env");
const connectDB = require("./config/database");
const { createIndexes } = require("./config/indexes");
const errorHandler = require("./middleware/errorHandler");
const notFound = require("./middleware/notFound");
const {
	sanitizeBody,
	sanitizeQuery,
	sanitizeParams,
} = require("./middleware/sanitize");
const {
	requestLogger,
	errorLogger,
	securityLogger,
} = require("./middleware/requestLogger");
const {
	metricsMiddleware,
	errorMetricsMiddleware,
} = require("./utils/metrics");

// Import routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const testRoutes = require("./routes/test");
const questionRoutes = require("./routes/question");
const subscriptionRoutes = require("./routes/subscription");
const adminRoutes = require("./routes/admin");
const notificationRoutes = require("./routes/notification");
const bookmarkRoutes = require("./routes/bookmark");
const healthRoutes = require("./routes/health");

const app = express();

// Connect to MongoDB and create indexes
const initializeDatabase = async () => {
	try {
		await connectDB();
		await createIndexes();
		console.log("✅ Database and indexes initialized successfully");
		return true;
	} catch (error) {
		console.error("❌ Database initialization failed:", error);
		throw error;
	}
};

// Security middleware
app.use(helmet());
// Fixed: Explicit CORS configuration with whitelisted methods and headers
app.use(
	cors({
		origin: process.env.FRONTEND_URL || "http://localhost:3000",
		credentials: true,
		methods: ["GET", "POST", "PUT", "DELETE", "PATCH"], // Explicitly allow only these methods
		allowedHeaders: [
			"Content-Type",
			"Authorization",
			"X-Requested-With",
			"X-Request-ID",
			"X-Request-Time",
		], // Explicitly allow only these headers
		exposedHeaders: ["X-Request-ID"], // Headers that frontend can access
		maxAge: 86400, // Cache preflight requests for 24 hours
	})
);

// Rate limiting
const limiter = rateLimit({
	windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
	max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
	message: "Too many requests from this IP, please try again later.",
});
app.use("/api/", limiter);

// Body parsing middleware
const maxFileSize = process.env.MAX_FILE_SIZE || "10mb";
app.use(express.json({ limit: maxFileSize }));
app.use(express.urlencoded({ extended: true, limit: maxFileSize }));
app.use(cookieParser());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Prevent parameter pollution
app.use(hpp());

// Data sanitization against XSS
app.use(xss());

// Input sanitization
app.use(sanitizeBody);
app.use(sanitizeQuery);
app.use(sanitizeParams);

// Compression middleware
app.use(compression());

// Logging middleware
if (process.env.NODE_ENV === "development") {
	app.use(morgan("dev"));
} else {
	app.use(morgan("combined"));
}

// Request logging and metrics
app.use(requestLogger);
app.use(securityLogger);
app.use(metricsMiddleware);

// Health check endpoint
app.get("/health", (req, res) => {
	res.status(200).json({
		status: "success",
		message: "Altitude Prep API is running",
		timestamp: new Date().toISOString(),
		environment: process.env.NODE_ENV || "development",
	});
});

// API routes with versioning
// Fixed: Removed duplicate legacy routes to reduce attack surface and memory usage
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/tests", testRoutes);
app.use("/api/v1/questions", questionRoutes);
app.use("/api/v1/subscriptions", subscriptionRoutes);
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1/bookmarks", bookmarkRoutes);
app.use("/api/v1/admin", adminRoutes);

// Error handling middleware
app.use(errorMetricsMiddleware);
app.use(errorLogger);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start server only after database initialization
const startServer = async () => {
	try {
		// Validate environment variables first
		validateEnvironment();

		await initializeDatabase();

		const server = app.listen(PORT, () => {
			console.log(
				`🚀 Server running in ${
					process.env.NODE_ENV || "development"
				} mode on port ${PORT}`
			);
			console.log(`📊 Health check: http://localhost:${PORT}/health`);
		});

		return server;
	} catch (error) {
		console.error("❌ Failed to start server:", error);
		process.exit(1);
	}
};

// Start the server
startServer()
	.then((server) => {
		// Server started successfully
	})
	.catch((error) => {
		console.error("❌ Failed to start server:", error);
		process.exit(1);
	});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
	console.error(`❌ Unhandled Rejection: ${err.message}`);
	console.error("Stack:", err.stack);

	// Log the error for monitoring
	if (process.env.NODE_ENV === "production") {
		// In production, you might want to send this to a logging service
		console.error("Unhandled rejection in production:", err);
	}

	// Don't exit immediately, let the server continue running
	// Only exit if it's a critical error
	if (err.code === "EADDRINUSE" || err.code === "EACCES") {
		process.exit(1);
	}
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
	console.error(`❌ Uncaught Exception: ${err.message}`);
	console.error("Stack:", err.stack);

	// Log the error for monitoring
	if (process.env.NODE_ENV === "production") {
		console.error("Uncaught exception in production:", err);
	}

	// For uncaught exceptions, we should exit as the process is in an undefined state
	process.exit(1);
});

// Handle SIGTERM for graceful shutdown
process.on("SIGTERM", () => {
	console.log("SIGTERM received, shutting down gracefully");
	process.exit(0);
});

// Handle SIGINT for graceful shutdown
process.on("SIGINT", () => {
	console.log("SIGINT received, shutting down gracefully");
	process.exit(0);
});

module.exports = app;
