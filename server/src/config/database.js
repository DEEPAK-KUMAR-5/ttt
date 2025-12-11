const mongoose = require("mongoose");
const logger = require("../utils/logger");

const connectDB = async () => {
	try {
		// Use a default MongoDB URI if not provided
		const mongoURI =
			process.env.MONGODB_URI || "mongodb://localhost:27017/altitude-prep";

		// Optimize connection options
		const options = {
			// Connection pool settings
			maxPoolSize: parseInt(process.env.MONGODB_MAX_POOL_SIZE) || 10, // Maximum number of connections
			minPoolSize: parseInt(process.env.MONGODB_MIN_POOL_SIZE) || 2, // Minimum number of connections
			maxIdleTimeMS: parseInt(process.env.MONGODB_MAX_IDLE_TIME) || 30000, // Close connections after 30 seconds of inactivity
			serverSelectionTimeoutMS:
				parseInt(process.env.MONGODB_SERVER_SELECTION_TIMEOUT) || 5000, // How long to try selecting a server
			socketTimeoutMS: parseInt(process.env.MONGODB_SOCKET_TIMEOUT) || 45000, // How long a send or receive on a socket can take
			// Retry settings
			retryWrites: true,
			retryReads: true,
			// Write concern
			writeConcern: {
				w: "majority",
				j: true,
				wtimeout: 10000,
			},
			// Read preference
			readPreference: "primaryPreferred",
		};

		const conn = await mongoose.connect(mongoURI, options);

		logger.info(`MongoDB Connected: ${conn.connection.host}`, {
			host: conn.connection.host,
			name: conn.connection.name,
			readyState: conn.connection.readyState,
			timestamp: new Date().toISOString(),
		});

		// Set up connection event listeners
		mongoose.connection.on("connected", () => {
			logger.info("MongoDB connection established");
		});

		mongoose.connection.on("error", (err) => {
			logger.error("MongoDB connection error:", err);
		});

		mongoose.connection.on("disconnected", () => {
			logger.warn("MongoDB disconnected");
		});

		// Graceful shutdown
		process.on("SIGINT", async () => {
			await mongoose.connection.close();
			logger.info("MongoDB connection closed through app termination");
			process.exit(0);
		});
	} catch (error) {
		logger.error("MongoDB connection error:", error);
		console.error("❌ MongoDB connection error:", error.message);

		// Provide more specific error messages
		if (error.message.includes("buffermaxentries")) {
			console.log("💡 MongoDB driver version issue - this should be fixed now");
		} else if (error.message.includes("ECONNREFUSED")) {
			console.log("💡 Make sure MongoDB is running locally on port 27017");
		} else if (error.message.includes("authentication failed")) {
			console.log("💡 Check your MongoDB credentials");
		} else {
			console.log(
				"💡 Make sure MongoDB is running or use a cloud MongoDB instance"
			);
		}

		console.log("💡 You can also set MONGODB_URI environment variable");
		process.exit(1);
	}
};

module.exports = connectDB;
