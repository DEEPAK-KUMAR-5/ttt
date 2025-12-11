const express = require("express");
const mongoose = require("mongoose");
const ApiResponse = require("../utils/response");

const router = express.Router();

// @desc    Basic health check
// @route   GET /api/health
// @access  Public
router.get("/", (req, res) => {
	ApiResponse.success(res, {
		status: "healthy",
		timestamp: new Date().toISOString(),
		uptime: process.uptime(),
		environment: process.env.NODE_ENV || "development",
		requestId: req.requestId,
	});
});

// @desc    Detailed health check
// @route   GET /api/health/detailed
// @access  Public
router.get("/detailed", async (req, res) => {
	try {
		const dbStatus =
			mongoose.connection.readyState === 1 ? "connected" : "disconnected";
		const memoryUsage = process.memoryUsage();

		ApiResponse.success(res, {
			status: "healthy",
			timestamp: new Date().toISOString(),
			uptime: process.uptime(),
			environment: process.env.NODE_ENV || "development",
			requestId: req.requestId,
			database: {
				status: dbStatus,
				host: mongoose.connection.host,
				name: mongoose.connection.name,
			},
			memory: {
				rss: `${Math.round(memoryUsage.rss / 1024 / 1024)} MB`,
				heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)} MB`,
				heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)} MB`,
				external: `${Math.round(memoryUsage.external / 1024 / 1024)} MB`,
			},
			version: process.version,
		});
	} catch (error) {
		ApiResponse.error(res, "Health check failed", 500, {
			error: error.message,
		});
	}
});

module.exports = router;
