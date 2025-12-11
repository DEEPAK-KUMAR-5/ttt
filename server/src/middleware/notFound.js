const ApiResponse = require("../utils/response");

// 404 handler
const notFound = (req, res, next) => {
	ApiResponse.notFound(res, `Route ${req.originalUrl} not found`);
};

module.exports = notFound;
