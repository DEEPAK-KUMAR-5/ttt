const Bookmark = require("../models/bookmark/Bookmark");
const ApiResponse = require("../utils/response");

// @desc    Get user bookmarks
// @route   GET /api/bookmarks
// @access  Private
const getBookmarks = async (req, res) => {
	try {
		const userId = req.user.id;
		const {
			page = 1,
			limit = 20,
			subject,
			topic,
			difficulty,
			tags,
			search,
		} = req.query;

		const options = {
			page: parseInt(page),
			limit: parseInt(limit),
			subject,
			topic,
			difficulty,
			tags: tags ? tags.split(",") : undefined,
			search,
		};

		const bookmarks = await Bookmark.getUserBookmarks(userId, options);
		const total = await Bookmark.countDocuments({
			user: userId,
			isActive: true,
			...(subject && { "question.subject": subject }),
			...(topic && { "question.topic": topic }),
			...(difficulty && { "question.difficulty": difficulty }),
			...(tags && { tags: { $in: tags.split(",") } }),
			...(search && {
				$or: [
					{ notes: { $regex: search, $options: "i" } },
					{ "question.prompt": { $regex: search, $options: "i" } },
				],
			}),
		});

		res.json(
			ApiResponse.success("Bookmarks retrieved successfully", {
				bookmarks,
				pagination: {
					current: parseInt(page),
					pages: Math.ceil(total / parseInt(limit)),
					total,
					limit: parseInt(limit),
				},
			})
		);
	} catch (error) {
		console.error("Get bookmarks error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving bookmarks"));
	}
};

// @desc    Check if question is bookmarked
// @route   GET /api/bookmarks/check/:questionId
// @access  Private
const checkBookmark = async (req, res) => {
	try {
		const userId = req.user.id;
		const { questionId } = req.params;

		const bookmark = await Bookmark.isBookmarked(userId, questionId);

		res.json(
			ApiResponse.success("Bookmark status retrieved", {
				isBookmarked: !!bookmark,
				bookmark: bookmark || null,
			})
		);
	} catch (error) {
		console.error("Check bookmark error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error checking bookmark status"));
	}
};

// @desc    Toggle bookmark
// @route   POST /api/bookmarks/toggle
// @access  Private
const toggleBookmark = async (req, res) => {
	try {
		const userId = req.user.id;
		const { questionId, notes, tags } = req.body;

		if (!questionId) {
			return res.status(400).json(ApiResponse.error("Question ID is required"));
		}

		const bookmark = await Bookmark.toggleBookmark(userId, questionId, {
			notes,
			tags,
		});

		res.json(
			ApiResponse.success(
				bookmark.isActive ? "Question bookmarked" : "Bookmark removed",
				{ bookmark }
			)
		);
	} catch (error) {
		console.error("Toggle bookmark error:", error);
		res.status(500).json(ApiResponse.error("Server error toggling bookmark"));
	}
};

// @desc    Update bookmark
// @route   PUT /api/bookmarks/:id
// @access  Private
const updateBookmark = async (req, res) => {
	try {
		const userId = req.user.id;
		const { id } = req.params;
		const { notes, tags } = req.body;

		const bookmark = await Bookmark.updateBookmark(id, userId, {
			notes,
			tags,
		});

		if (!bookmark) {
			return res.status(404).json(ApiResponse.error("Bookmark not found"));
		}

		res.json(
			ApiResponse.success("Bookmark updated successfully", { bookmark })
		);
	} catch (error) {
		console.error("Update bookmark error:", error);
		res.status(500).json(ApiResponse.error("Server error updating bookmark"));
	}
};

// @desc    Delete bookmark
// @route   DELETE /api/bookmarks/:id
// @access  Private
const deleteBookmark = async (req, res) => {
	try {
		const userId = req.user.id;
		const { id } = req.params;

		const bookmark = await Bookmark.deleteBookmark(id, userId);

		if (!bookmark) {
			return res.status(404).json(ApiResponse.error("Bookmark not found"));
		}

		res.json(ApiResponse.success("Bookmark deleted successfully"));
	} catch (error) {
		console.error("Delete bookmark error:", error);
		res.status(500).json(ApiResponse.error("Server error deleting bookmark"));
	}
};

// @desc    Get bookmark count
// @route   GET /api/bookmarks/count
// @access  Private
const getBookmarkCount = async (req, res) => {
	try {
		const userId = req.user.id;
		const count = await Bookmark.getBookmarkCount(userId);

		res.json(ApiResponse.success("Bookmark count retrieved", { count }));
	} catch (error) {
		console.error("Get bookmark count error:", error);
		res
			.status(500)
			.json(ApiResponse.error("Server error retrieving bookmark count"));
	}
};

module.exports = {
	getBookmarks,
	checkBookmark,
	toggleBookmark,
	updateBookmark,
	deleteBookmark,
	getBookmarkCount,
};





