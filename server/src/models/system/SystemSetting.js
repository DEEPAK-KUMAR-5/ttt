const mongoose = require("mongoose");

const systemSettingSchema = new mongoose.Schema(
	{
		key: {
			type: String,
			required: true,
			unique: true,
			trim: true,
			maxlength: [100, "Key cannot be more than 100 characters"],
		},
		value: {
			type: mongoose.Schema.Types.Mixed,
			required: true,
		},
		type: {
			type: String,
			required: true,
			enum: ["string", "number", "boolean", "object", "array"],
		},
		category: {
			type: String,
			required: true,
			enum: [
				"general",
				"security",
				"notifications",
				"testing",
				"subscriptions",
				"features",
				"maintenance",
			],
		},
		description: {
			type: String,
			required: true,
			trim: true,
			maxlength: [500, "Description cannot be more than 500 characters"],
		},
		isPublic: {
			type: Boolean,
			default: false,
		},
		isEditable: {
			type: Boolean,
			default: true,
		},
		validation: {
			type: mongoose.Schema.Types.Mixed,
			default: {},
		},
		updatedBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: false,
		},
		version: {
			type: Number,
			default: 1,
		},
	},
	{
		timestamps: true,
	}
);

// Indexes
systemSettingSchema.index({ key: 1 });
systemSettingSchema.index({ category: 1 });
systemSettingSchema.index({ isPublic: 1 });

// Static method to get setting
systemSettingSchema.statics.getSetting = function (key) {
	return this.findOne({ key });
};

// Static method to set setting
systemSettingSchema.statics.setSetting = function (
	key,
	value,
	updatedBy = null
) {
	return this.findOneAndUpdate(
		{ key },
		{
			value,
			updatedBy,
			$inc: { version: 1 },
		},
		{ upsert: true, new: true }
	);
};

// Static method to get settings by category
systemSettingSchema.statics.getSettingsByCategory = function (category) {
	return this.find({ category });
};

// Static method to get public settings
systemSettingSchema.statics.getPublicSettings = function () {
	return this.find({ isPublic: true });
};

// Static method to get all settings
systemSettingSchema.statics.getAllSettings = function () {
	return this.find({});
};

// Static method to delete setting
systemSettingSchema.statics.deleteSetting = function (key) {
	return this.findOneAndDelete({ key });
};

// Method to validate value based on type and validation rules
systemSettingSchema.methods.validateValue = function (value) {
	const { type, validation } = this;

	switch (type) {
		case "string":
			if (typeof value !== "string") return false;
			if (validation.minLength && value.length < validation.minLength)
				return false;
			if (validation.maxLength && value.length > validation.maxLength)
				return false;
			if (validation.pattern && !new RegExp(validation.pattern).test(value))
				return false;
			break;

		case "number":
			if (typeof value !== "number") return false;
			if (validation.min !== undefined && value < validation.min) return false;
			if (validation.max !== undefined && value > validation.max) return false;
			break;

		case "boolean":
			if (typeof value !== "boolean") return false;
			break;

		case "object":
			if (typeof value !== "object" || Array.isArray(value)) return false;
			break;

		case "array":
			if (!Array.isArray(value)) return false;
			if (validation.minItems && value.length < validation.minItems)
				return false;
			if (validation.maxItems && value.length > validation.maxItems)
				return false;
			break;

		default:
			return false;
	}

	return true;
};

module.exports = mongoose.model("SystemSetting", systemSettingSchema);





