// Environment variable validation
const requiredEnvVars = ["MONGODB_URI", "JWT_SECRET", "JWT_REFRESH_SECRET"];

const validateEnvironment = () => {
	const missingVars = [];

	requiredEnvVars.forEach((varName) => {
		if (!process.env[varName]) {
			missingVars.push(varName);
		}
	});

	if (missingVars.length > 0) {
		console.error("❌ Missing required environment variables:");
		missingVars.forEach((varName) => {
			console.error(`   - ${varName}`);
		});
		console.error(
			"\n💡 Please check your .env file or environment configuration"
		);
		process.exit(1);
	}

	// Validate JWT secrets are different
	if (process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
		console.error("❌ JWT_SECRET and JWT_REFRESH_SECRET must be different");
		process.exit(1);
	}

	// Validate JWT secrets are strong enough
	const minSecretLength = 32;
	if (process.env.JWT_SECRET.length < minSecretLength) {
		console.error(
			`❌ JWT_SECRET must be at least ${minSecretLength} characters long`
		);
		process.exit(1);
	}

	if (process.env.JWT_REFRESH_SECRET.length < minSecretLength) {
		console.error(
			`❌ JWT_REFRESH_SECRET must be at least ${minSecretLength} characters long`
		);
		process.exit(1);
	}

	// Validate MongoDB URI format
	if (
		!process.env.MONGODB_URI.startsWith("mongodb://") &&
		!process.env.MONGODB_URI.startsWith("mongodb+srv://")
	) {
		console.error("❌ MONGODB_URI must be a valid MongoDB connection string");
		process.exit(1);
	}

	// Set default NODE_ENV if not provided
	if (!process.env.NODE_ENV) {
		process.env.NODE_ENV = "development";
		console.log("ℹ️  NODE_ENV not set, defaulting to 'development'");
	}

	// Validate NODE_ENV
	const validEnvs = ["development", "production", "test"];
	if (!validEnvs.includes(process.env.NODE_ENV)) {
		console.error(`❌ NODE_ENV must be one of: ${validEnvs.join(", ")}`);
		process.exit(1);
	}

	// Validate PORT range
	const port = parseInt(process.env.PORT || "5000");
	if (port < 1024 || port > 65535) {
		console.error("❌ PORT must be between 1024 and 65535");
		process.exit(1);
	}

	console.log("✅ Environment variables validated successfully");
};

module.exports = { validateEnvironment };
