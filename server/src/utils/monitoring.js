const logger = require("./logger");

class MonitoringService {
	constructor() {
		this.metrics = {
			requests: {
				total: 0,
				successful: 0,
				failed: 0,
				byEndpoint: {},
				byMethod: {},
				byStatusCode: {},
			},
			performance: {
				responseTime: {
					min: Infinity,
					max: 0,
					avg: 0,
					p95: 0,
					p99: 0,
				},
				throughput: 0, // requests per second
				concurrent: 0,
			},
			errors: {
				total: 0,
				byType: {},
				byEndpoint: {},
				recent: [],
			},
			uptime: {
				startTime: Date.now(),
				lastRestart: Date.now(),
			},
			memory: {
				heapUsed: 0,
				heapTotal: 0,
				external: 0,
				rss: 0,
			},
			database: {
				connections: 0,
				queries: {
					total: 0,
					slow: 0,
					errors: 0,
				},
			},
		};

		this.responseTimes = [];
		this.errorHistory = [];
		this.maxHistorySize = 1000;
	}

	/**
	 * Record a request
	 * @param {object} req - Express request object
	 * @param {object} res - Express response object
	 * @param {number} responseTime - Response time in milliseconds
	 */
	recordRequest(req, res, responseTime) {
		const endpoint = req.route?.path || req.path;
		const method = req.method;
		const statusCode = res.statusCode;

		// Update total requests
		this.metrics.requests.total++;

		// Update by endpoint
		if (!this.metrics.requests.byEndpoint[endpoint]) {
			this.metrics.requests.byEndpoint[endpoint] = {
				total: 0,
				successful: 0,
				failed: 0,
			};
		}
		this.metrics.requests.byEndpoint[endpoint].total++;

		// Update by method
		if (!this.metrics.requests.byMethod[method]) {
			this.metrics.requests.byMethod[method] = {
				total: 0,
				successful: 0,
				failed: 0,
			};
		}
		this.metrics.requests.byMethod[method].total++;

		// Update by status code
		if (!this.metrics.requests.byStatusCode[statusCode]) {
			this.metrics.requests.byStatusCode[statusCode] = 0;
		}
		this.metrics.requests.byStatusCode[statusCode]++;

		// Update success/failure counts
		if (statusCode >= 200 && statusCode < 400) {
			this.metrics.requests.successful++;
			this.metrics.requests.byEndpoint[endpoint].successful++;
			this.metrics.requests.byMethod[method].successful++;
		} else {
			this.metrics.requests.failed++;
			this.metrics.requests.byEndpoint[endpoint].failed++;
			this.metrics.requests.byMethod[method].failed++;
		}

		// Record response time
		this.recordResponseTime(responseTime);

		// Update memory usage
		this.updateMemoryUsage();
	}

	/**
	 * Record response time
	 * @param {number} responseTime - Response time in milliseconds
	 */
	recordResponseTime(responseTime) {
		this.responseTimes.push(responseTime);

		// Keep only recent response times
		if (this.responseTimes.length > this.maxHistorySize) {
			this.responseTimes = this.responseTimes.slice(-this.maxHistorySize);
		}

		// Update performance metrics
		this.metrics.performance.responseTime.min = Math.min(
			this.metrics.performance.responseTime.min,
			responseTime
		);
		this.metrics.performance.responseTime.max = Math.max(
			this.metrics.performance.responseTime.max,
			responseTime
		);

		// Calculate average
		const sum = this.responseTimes.reduce((a, b) => a + b, 0);
		this.metrics.performance.responseTime.avg = sum / this.responseTimes.length;

		// Calculate percentiles
		const sorted = [...this.responseTimes].sort((a, b) => a - b);
		const p95Index = Math.floor(sorted.length * 0.95);
		const p99Index = Math.floor(sorted.length * 0.99);

		this.metrics.performance.responseTime.p95 = sorted[p95Index] || 0;
		this.metrics.performance.responseTime.p99 = sorted[p99Index] || 0;
	}

	/**
	 * Record an error
	 * @param {Error} error - Error object
	 * @param {object} req - Express request object
	 */
	recordError(error, req) {
		const endpoint = req.route?.path || req.path;
		const errorType = error.name || "UnknownError";

		// Update total errors
		this.metrics.errors.total++;

		// Update by type
		if (!this.metrics.errors.byType[errorType]) {
			this.metrics.errors.byType[errorType] = 0;
		}
		this.metrics.errors.byType[errorType]++;

		// Update by endpoint
		if (!this.metrics.errors.byEndpoint[endpoint]) {
			this.metrics.errors.byEndpoint[endpoint] = 0;
		}
		this.metrics.errors.byEndpoint[endpoint]++;

		// Add to recent errors
		this.errorHistory.push({
			timestamp: new Date().toISOString(),
			type: errorType,
			message: error.message,
			endpoint,
			stack: error.stack,
		});

		// Keep only recent errors
		if (this.errorHistory.length > this.maxHistorySize) {
			this.errorHistory = this.errorHistory.slice(-this.maxHistorySize);
		}

		this.metrics.errors.recent = this.errorHistory.slice(-10); // Last 10 errors
	}

	/**
	 * Update memory usage
	 */
	updateMemoryUsage() {
		const usage = process.memoryUsage();
		this.metrics.memory = {
			heapUsed: Math.round(usage.heapUsed / 1024 / 1024), // MB
			heapTotal: Math.round(usage.heapTotal / 1024 / 1024), // MB
			external: Math.round(usage.external / 1024 / 1024), // MB
			rss: Math.round(usage.rss / 1024 / 1024), // MB
		};
	}

	/**
	 * Record database query
	 * @param {string} operation - Database operation
	 * @param {number} duration - Query duration in milliseconds
	 * @param {boolean} isSlow - Whether query is slow
	 * @param {boolean} hasError - Whether query had error
	 */
	recordDatabaseQuery(operation, duration, isSlow = false, hasError = false) {
		this.metrics.database.queries.total++;

		if (isSlow) {
			this.metrics.database.queries.slow++;
		}

		if (hasError) {
			this.metrics.database.queries.errors++;
		}

		// Log slow queries
		if (isSlow) {
			logger.warn("Slow database query detected", {
				operation,
				duration,
				timestamp: new Date().toISOString(),
			});
		}
	}

	/**
	 * Get current metrics
	 * @returns {object} Current metrics
	 */
	getMetrics() {
		const uptime = Date.now() - this.metrics.uptime.startTime;

		return {
			...this.metrics,
			uptime: {
				...this.metrics.uptime,
				current: uptime,
				formatted: this.formatUptime(uptime),
			},
			timestamp: new Date().toISOString(),
		};
	}

	/**
	 * Get health status
	 * @returns {object} Health status
	 */
	getHealthStatus() {
		const metrics = this.getMetrics();
		const errorRate =
			metrics.requests.total > 0
				? (metrics.requests.failed / metrics.requests.total) * 100
				: 0;
		const avgResponseTime = metrics.performance.responseTime.avg;
		const memoryUsage =
			(metrics.memory.heapUsed / metrics.memory.heapTotal) * 100;

		let status = "healthy";
		let issues = [];

		// Check error rate
		if (errorRate > 10) {
			status = "unhealthy";
			issues.push(`High error rate: ${errorRate.toFixed(2)}%`);
		} else if (errorRate > 5) {
			status = "degraded";
			issues.push(`Elevated error rate: ${errorRate.toFixed(2)}%`);
		}

		// Check response time
		if (avgResponseTime > 2000) {
			status = "unhealthy";
			issues.push(`High response time: ${avgResponseTime.toFixed(2)}ms`);
		} else if (avgResponseTime > 1000) {
			status = "degraded";
			issues.push(`Elevated response time: ${avgResponseTime.toFixed(2)}ms`);
		}

		// Check memory usage
		if (memoryUsage > 90) {
			status = "unhealthy";
			issues.push(`High memory usage: ${memoryUsage.toFixed(2)}%`);
		} else if (memoryUsage > 80) {
			status = "degraded";
			issues.push(`Elevated memory usage: ${memoryUsage.toFixed(2)}%`);
		}

		return {
			status,
			issues,
			metrics: {
				errorRate: errorRate.toFixed(2),
				avgResponseTime: avgResponseTime.toFixed(2),
				memoryUsage: memoryUsage.toFixed(2),
				uptime: metrics.uptime.formatted,
			},
		};
	}

	/**
	 * Format uptime in human readable format
	 * @param {number} ms - Uptime in milliseconds
	 * @returns {string} Formatted uptime
	 */
	formatUptime(ms) {
		const seconds = Math.floor(ms / 1000);
		const minutes = Math.floor(seconds / 60);
		const hours = Math.floor(minutes / 60);
		const days = Math.floor(hours / 24);

		if (days > 0) {
			return `${days}d ${hours % 24}h ${minutes % 60}m ${seconds % 60}s`;
		} else if (hours > 0) {
			return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
		} else if (minutes > 0) {
			return `${minutes}m ${seconds % 60}s`;
		} else {
			return `${seconds}s`;
		}
	}

	/**
	 * Reset metrics
	 */
	reset() {
		this.metrics = {
			requests: {
				total: 0,
				successful: 0,
				failed: 0,
				byEndpoint: {},
				byMethod: {},
				byStatusCode: {},
			},
			performance: {
				responseTime: {
					min: Infinity,
					max: 0,
					avg: 0,
					p95: 0,
					p99: 0,
				},
				throughput: 0,
				concurrent: 0,
			},
			errors: {
				total: 0,
				byType: {},
				byEndpoint: {},
				recent: [],
			},
			uptime: {
				startTime: Date.now(),
				lastRestart: Date.now(),
			},
			memory: {
				heapUsed: 0,
				heapTotal: 0,
				external: 0,
				rss: 0,
			},
			database: {
				connections: 0,
				queries: {
					total: 0,
					slow: 0,
					errors: 0,
				},
			},
		};

		this.responseTimes = [];
		this.errorHistory = [];
	}
}

// Create singleton instance
const monitoringService = new MonitoringService();

module.exports = monitoringService;




