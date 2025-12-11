const mongoose = require("mongoose");

const bookmarkSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		question: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Question",
			required: true,
		},
		notes: {
			type: String,
			trim: true,
			maxlength: [500, "Notes cannot be more than 500 characters"],
		},
		tags: [
			{
				type: String,
				trim: true,
				maxlength: [50, "Tag cannot be more than 50 characters"],
			},
		],
		isActive: {
			type: Boolean,
			default: true,
		},
	},
	{
		timestamps: true,
	}
);

// Compound index to ensure unique user-question combination
bookmarkSchema.index({ user: 1, question: 1 }, { unique: true });

// Index for performance
bookmarkSchema.index({ user: 1, isActive: 1 });
bookmarkSchema.index({ createdAt: -1 });

// Static method to create bookmark
bookmarkSchema.statics.createBookmark = function (bookmarkData) {
	return this.create(bookmarkData);
};

// Static method to get user bookmarks
bookmarkSchema.statics.getUserBookmarks = function (userId, options = {}) {
	const {
		page = 1,
		limit = 20,
		subject,
		topic,
		difficulty,
		tags,
		search,
	} = options;

	const query = { user: userId, isActive: true };

	// Add filters
	if (subject) query["question.subject"] = subject;
	if (topic) query["question.topic"] = topic;
	if (difficulty) query["question.difficulty"] = difficulty;
	if (tags && tags.length > 0) query.tags = { $in: tags };
	if (search) {
		query.$or = [
			{ notes: { $regex: search, $options: "i" } },
			{ "question.prompt": { $regex: search, $options: "i" } },
		];
	}

	return this.find(query)
		.populate({
			path: "question",
			populate: [
				{ path: "subject", select: "name color" },
				{ path: "topic", select: "name" },
			],
		})
		.sort({ createdAt: -1 })
		.skip((page - 1) * limit)
		.limit(limit);
};

// Static method to check if question is bookmarked
bookmarkSchema.statics.isBookmarked = function (userId, questionId) {
	return this.findOne({
		user: userId,
		question: questionId,
		isActive: true,
	});
};

// Static method to toggle bookmark
bookmarkSchema.statics.toggleBookmark = async function (
	userId,
	questionId,
	bookmarkData = {}
) {
	const existingBookmark = await this.findOne({
		user: userId,
		question: questionId,
	});

	if (existingBookmark) {
		// Toggle active status
		existingBookmark.isActive = !existingBookmark.isActive;
		if (bookmarkData.notes) existingBookmark.notes = bookmarkData.notes;
		if (bookmarkData.tags) existingBookmark.tags = bookmarkData.tags;
		return existingBookmark.save();
	} else {
		// Create new bookmark
		return this.create({
			user: userId,
			question: questionId,
			notes: bookmarkData.notes || "",
			tags: bookmarkData.tags || [],
		});
	}
};

// Static method to update bookmark
bookmarkSchema.statics.updateBookmark = function (
	bookmarkId,
	userId,
	updateData
) {
	return this.findOneAndUpdate({ _id: bookmarkId, user: userId }, updateData, {
		new: true,
	}).populate({
		path: "question",
		populate: [
			{ path: "subject", select: "name color" },
			{ path: "topic", select: "name" },
		],
	});
};

// Static method to delete bookmark
bookmarkSchema.statics.deleteBookmark = function (bookmarkId, userId) {
	return this.findOneAndDelete({
		_id: bookmarkId,
		user: userId,
	});
};

// Static method to get bookmark count
bookmarkSchema.statics.getBookmarkCount = function (userId) {
	return this.countDocuments({ user: userId, isActive: true });
};

module.exports = mongoose.model("Bookmark", bookmarkSchema);





