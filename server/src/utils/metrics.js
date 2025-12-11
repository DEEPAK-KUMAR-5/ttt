// Metrics middleware for monitoring API performance
const metricsMiddleware = (req, res, next) => {
	const startTime = Date.now();

	// Override res.end to capture response time
	const originalEnd = res.end;
	res.end = function (...args) {
		const responseTime = Date.now() - startTime;

		// Log metrics (in production, you'd send to a monitoring service)
		console.log(
			`[METRICS] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${responseTime}ms`
		);

		// Add response time header
		res.setHeader("X-Response-Time", `${responseTime}ms`);

		originalEnd.apply(this, args);
	};

	next();
};

// Error metrics middleware
const errorMetricsMiddleware = (err, req, res, next) => {
	const responseTime = Date.now() - (req.startTime || Date.now());

	// Log error metrics
	console.error(
		`[ERROR_METRICS] ${req.method} ${req.originalUrl} - ${
			err.statusCode || 500
		} - ${responseTime}ms - ${err.message}`
	);

	next(err);
};

module.exports = {
	metricsMiddleware,
	errorMetricsMiddleware,
};
