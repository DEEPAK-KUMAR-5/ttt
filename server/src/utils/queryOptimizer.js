const logger = require("./logger");

class QueryOptimizer {
	/**
	 * Optimize pagination parameters
	 * @param {object} options - Pagination options
	 * @returns {object} Optimized pagination parameters
	 */
	static optimizePagination(options = {}) {
		const { page = 1, limit = 10, maxLimit = 100, defaultLimit = 10 } = options;

		const optimizedPage = Math.max(1, parseInt(page) || 1);
		const optimizedLimit = Math.min(
			Math.max(1, parseInt(limit) || defaultLimit),
			maxLimit
		);

		return {
			page: optimizedPage,
			limit: optimizedLimit,
			skip: (optimizedPage - 1) * optimizedLimit,
		};
	}

	/**
	 * Optimize sort parameters
	 * @param {object} options - Sort options
	 * @param {array} allowedFields - Allowed sort fields
	 * @returns {object} Optimized sort parameters
	 */
	static optimizeSort(options = {}, allowedFields = []) {
		const { sort = "createdAt", order = "desc" } = options;

		// Validate sort field
		const sortField = allowedFields.includes(sort) ? sort : "createdAt";

		// Validate order
		const sortOrder = ["asc", "desc", "1", "-1"].includes(order)
			? order
			: "desc";

		// Convert to MongoDB sort format
		const sortObj = {};
		if (sortOrder === "desc" || sortOrder === "-1") {
			sortObj[sortField] = -1;
		} else {
			sortObj[sortField] = 1;
		}

		return sortObj;
	}

	/**
	 * Optimize filter parameters
	 * @param {object} filters - Filter options
	 * @param {array} allowedFields - Allowed filter fields
	 * @returns {object} Optimized filter object
	 */
	static optimizeFilters(filters = {}, allowedFields = []) {
		const optimizedFilters = {};

		Object.keys(filters).forEach((key) => {
			if (
				allowedFields.includes(key) &&
				filters[key] !== undefined &&
				filters[key] !== ""
			) {
				// Handle different filter types
				if (key.includes("Date") || key.includes("At")) {
					// Date range filters
					if (filters[key].from && filters[key].to) {
						optimizedFilters[key] = {
							$gte: new Date(filters[key].from),
							$lte: new Date(filters[key].to),
						};
					} else if (filters[key].from) {
						optimizedFilters[key] = { $gte: new Date(filters[key].from) };
					} else if (filters[key].to) {
						optimizedFilters[key] = { $lte: new Date(filters[key].to) };
					}
				} else if (Array.isArray(filters[key])) {
					// Array filters (e.g., multiple IDs)
					optimizedFilters[key] = { $in: filters[key] };
				} else if (
					typeof filters[key] === "string" &&
					filters[key].includes(",")
				) {
					// Comma-separated values
					optimizedFilters[key] = {
						$in: filters[key].split(",").map((v) => v.trim()),
					};
				} else {
					// Simple equality
					optimizedFilters[key] = filters[key];
				}
			}
		});

		return optimizedFilters;
	}

	/**
	 * Optimize search query
	 * @param {string} searchQuery - Search query
	 * @param {array} searchFields - Fields to search in
	 * @returns {object} MongoDB search query
	 */
	static optimizeSearch(searchQuery, searchFields = []) {
		if (!searchQuery || !searchFields.length) {
			return {};
		}

		// Escape special regex characters
		const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

		// Create case-insensitive regex
		const regex = new RegExp(escapedQuery, "i");

		// Create $or query for multiple fields
		const searchConditions = searchFields.map((field) => ({
			[field]: regex,
		}));

		return { $or: searchConditions };
	}

	/**
	 * Optimize projection (field selection)
	 * @param {string|array} fields - Fields to select
	 * @param {array} allowedFields - Allowed fields
	 * @returns {object} MongoDB projection object
	 */
	static optimizeProjection(fields, allowedFields = []) {
		if (!fields) {
			return {};
		}

		const fieldArray = Array.isArray(fields) ? fields : fields.split(",");
		const projection = {};

		fieldArray.forEach((field) => {
			const trimmedField = field.trim();
			if (allowedFields.includes(trimmedField)) {
				projection[trimmedField] = 1;
			}
		});

		return projection;
	}

	/**
	 * Optimize aggregation pipeline
	 * @param {array} pipeline - Aggregation pipeline
	 * @returns {array} Optimized pipeline
	 */
	static optimizeAggregation(pipeline = []) {
		const optimized = [...pipeline];

		// Add index hints if possible
		const matchStage = optimized.find((stage) => stage.$match);
		if (matchStage) {
			// Add compound index hint based on match conditions
			const matchFields = Object.keys(matchStage.$match);
			if (matchFields.length > 1) {
				optimized.push({ $hint: matchFields.join("_") });
			}
		}

		// Optimize sort stage
		const sortStage = optimized.find((stage) => stage.$sort);
		if (sortStage) {
			// Ensure sort is after match for better performance
			const sortIndex = optimized.findIndex((stage) => stage.$sort);
			const matchIndex = optimized.findIndex((stage) => stage.$match);

			if (sortIndex < matchIndex) {
				// Move sort after match
				const sortStageData = optimized.splice(sortIndex, 1)[0];
				optimized.splice(matchIndex, 0, sortStageData);
			}
		}

		return optimized;
	}

	/**
	 * Add query performance logging
	 * @param {string} operation - Operation name
	 * @param {object} query - Query object
	 * @param {number} executionTime - Execution time in ms
	 * @param {number} resultCount - Number of results
	 */
	static logQueryPerformance(operation, query, executionTime, resultCount) {
		if (executionTime > 1000) {
			// Log slow queries (>1s)
			logger.warn("Slow query detected", {
				operation,
				query: JSON.stringify(query),
				executionTime,
				resultCount,
				timestamp: new Date().toISOString(),
			});
		} else if (executionTime > 500) {
			// Log medium queries (>500ms)
			logger.info("Query performance", {
				operation,
				executionTime,
				resultCount,
				timestamp: new Date().toISOString(),
			});
		}
	}

	/**
	 * Optimize populate options
	 * @param {string|array} populate - Populate options
	 * @param {object} options - Additional options
	 * @returns {array} Optimized populate array
	 */
	static optimizePopulate(populate, options = {}) {
		if (!populate) {
			return [];
		}

		const { maxDepth = 2, selectFields = true } = options;

		// Convert string to array
		const populateArray = Array.isArray(populate) ? populate : [populate];

		return populateArray.map((pop) => {
			if (typeof pop === "string") {
				return {
					path: pop,
					select: selectFields ? undefined : "-__v",
				};
			}

			// Limit populate depth
			if (pop.populate && maxDepth <= 1) {
				delete pop.populate;
			}

			return pop;
		});
	}

	/**
	 * Create compound index suggestion
	 * @param {object} query - Query object
	 * @param {object} sort - Sort object
	 * @returns {string} Index suggestion
	 */
	static suggestIndex(query = {}, sort = {}) {
		const queryFields = Object.keys(query).sort();
		const sortFields = Object.keys(sort).sort();

		// Combine query and sort fields
		const allFields = [...new Set([...queryFields, ...sortFields])];

		// Create compound index suggestion
		const indexSuggestion = allFields
			.map((field) => {
				const sortOrder = sort[field] === -1 ? "-1" : "1";
				return `${field}_${sortOrder}`;
			})
			.join("_");

		return {
			fields: allFields,
			index: indexSuggestion,
			compound: allFields.length > 1,
		};
	}
}

module.exports = QueryOptimizer;




