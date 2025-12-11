const mongoose = require("mongoose");

// Database indexing configuration
const createIndexes = async () => {
	try {
		console.log("🔍 Creating database indexes...");

		// User collection indexes
		await createIndexIfNotExists(
			"users",
			{ email: 1 },
			{ unique: true, name: "email_1_unique" }
		);
		await createIndexIfNotExists(
			"users",
			{ "subscription.tier": 1 },
			{ name: "subscription_tier_1" }
		);
		await createIndexIfNotExists(
			"users",
			{ "subscription.status": 1 },
			{ name: "subscription_status_1" }
		);
		await createIndexIfNotExists("users", { role: 1 }, { name: "role_1" });
		await createIndexIfNotExists(
			"users",
			{ isActive: 1 },
			{ name: "isActive_1" }
		);
		await createIndexIfNotExists(
			"users",
			{ createdAt: -1 },
			{ name: "createdAt_-1" }
		);
		await createIndexIfNotExists(
			"users",
			{ lastLoginAt: -1 },
			{ name: "lastLoginAt_-1" }
		);

		// Test collection indexes
		await createIndexIfNotExists("tests", { user: 1 }, { name: "user_1" });
		await createIndexIfNotExists(
			"tests",
			{ template: 1 },
			{ name: "template_1" }
		);
		await createIndexIfNotExists("tests", { status: 1 }, { name: "status_1" });
		await createIndexIfNotExists(
			"tests",
			{ createdAt: -1 },
			{ name: "createdAt_-1" }
		);
		await createIndexIfNotExists(
			"tests",
			{ completedAt: -1 },
			{ name: "completedAt_-1" }
		);
		await createIndexIfNotExists(
			"tests",
			{ user: 1, status: 1 },
			{ name: "user_1_status_1" }
		);
		await createIndexIfNotExists(
			"tests",
			{ user: 1, createdAt: -1 },
			{ name: "user_1_createdAt_-1" }
		);

		// Question collection indexes
		await createIndexIfNotExists(
			"questions",
			{ subject: 1 },
			{ name: "subject_1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ topic: 1 },
			{ name: "topic_1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ difficulty: 1 },
			{ name: "difficulty_1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ isActive: 1 },
			{ name: "isActive_1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ createdAt: -1 },
			{ name: "createdAt_-1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ subject: 1, topic: 1, difficulty: 1 },
			{ name: "subject_1_topic_1_difficulty_1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ prompt: "text", explanation: "text" },
			{ name: "prompt_text_explanation_text" }
		);
		await createIndexIfNotExists(
			"questions",
			{ reviewStatus: 1 },
			{ name: "reviewStatus_1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ isActive: 1, reviewStatus: 1 },
			{ name: "isActive_1_reviewStatus_1" }
		);
		await createIndexIfNotExists(
			"questions",
			{ subject: 1, isActive: 1, reviewStatus: 1 },
			{ name: "subject_1_isActive_1_reviewStatus_1" }
		);

		// TestTemplate collection indexes
		await createIndexIfNotExists(
			"testtemplates",
			{ isPublic: 1 },
			{ name: "isPublic_1" }
		);
		await createIndexIfNotExists(
			"testtemplates",
			{ type: 1 },
			{ name: "type_1" }
		);
		await createIndexIfNotExists(
			"testtemplates",
			{ createdAt: -1 },
			{ name: "createdAt_-1" }
		);
		await createIndexIfNotExists(
			"testtemplates",
			{ "stats.totalAttempts": -1 },
			{ name: "stats_totalAttempts_-1" }
		);

		// Subject collection indexes
		await createIndexIfNotExists(
			"subjects",
			{ isActive: 1 },
			{ name: "isActive_1" }
		);
		await createIndexIfNotExists("subjects", { order: 1 }, { name: "order_1" });
		await createIndexIfNotExists("subjects", { name: 1 }, { name: "name_1" });

		// Topic collection indexes
		await createIndexIfNotExists(
			"topics",
			{ subject: 1 },
			{ name: "subject_1" }
		);
		await createIndexIfNotExists(
			"topics",
			{ isActive: 1 },
			{ name: "isActive_1" }
		);
		await createIndexIfNotExists("topics", { order: 1 }, { name: "order_1" });
		await createIndexIfNotExists("topics", { name: 1 }, { name: "name_1" });

		// Subscription collection indexes
		await createIndexIfNotExists(
			"subscriptions",
			{ user: 1 },
			{ unique: true, name: "user_1_unique" }
		);
		await createIndexIfNotExists(
			"subscriptions",
			{ tier: 1 },
			{ name: "tier_1" }
		);
		await createIndexIfNotExists(
			"subscriptions",
			{ status: 1 },
			{ name: "status_1" }
		);
		await createIndexIfNotExists(
			"subscriptions",
			{ createdAt: -1 },
			{ name: "createdAt_-1" }
		);
		await createIndexIfNotExists(
			"subscriptions",
			{ user: 1, status: 1 },
			{ name: "user_1_status_1" }
		);
		await createIndexIfNotExists(
			"subscriptions",
			{ endDate: 1 },
			{ name: "endDate_1" }
		);
		await createIndexIfNotExists(
			"subscriptions",
			{ trialEndDate: 1 },
			{ name: "trialEndDate_1" }
		);

		console.log("✅ Database indexes created successfully");
	} catch (error) {
		console.error("❌ Error creating database indexes:", error);
	}
};

// Helper function to create index if it doesn't exist
const createIndexIfNotExists = async (
	collectionName,
	indexSpec,
	options = {}
) => {
	try {
		const collection = mongoose.connection.db.collection(collectionName);
		const existingIndexes = await collection.indexes();
		const indexName =
			options.name ||
			Object.keys(indexSpec).join("_") +
				"_" +
				Object.values(indexSpec).join("_");

		// Check if index already exists
		const indexExists = existingIndexes.some(
			(index) => index.name === indexName
		);

		if (!indexExists) {
			await collection.createIndex(indexSpec, options);
			console.log(`  ✅ Created index: ${indexName} on ${collectionName}`);
		} else {
			console.log(
				`  ⏭️  Index already exists: ${indexName} on ${collectionName}`
			);
		}
	} catch (error) {
		// If it's a duplicate key error, that's okay
		if (error.code === 86 || error.codeName === "IndexKeySpecsConflict") {
			console.log(
				`  ⏭️  Index already exists: ${
					options.name || "unnamed"
				} on ${collectionName}`
			);
		} else {
			throw error;
		}
	}
};

// Remove indexes (for development/testing)
const removeIndexes = async () => {
	try {
		console.log("🗑️ Removing database indexes...");

		const collections = await mongoose.connection.db
			.listCollections()
			.toArray();

		for (const collection of collections) {
			await mongoose.connection.db.collection(collection.name).dropIndexes();
		}

		console.log("✅ Database indexes removed successfully");
	} catch (error) {
		console.error("❌ Error removing database indexes:", error);
	}
};

module.exports = {
	createIndexes,
	removeIndexes,
};
