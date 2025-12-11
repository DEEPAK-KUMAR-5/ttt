const express = require("express");
const {
	getBookmarks,
	checkBookmark,
	toggleBookmark,
	updateBookmark,
	deleteBookmark,
	getBookmarkCount,
} = require("../controllers/bookmarkController");
const { protect } = require("../middleware/auth");
const { validateBookmark } = require("../middleware/validation");

const router = express.Router();

// @route   GET /api/bookmarks
// @desc    Get user bookmarks
// @access  Private
router.get("/", protect, getBookmarks);

// @route   GET /api/bookmarks/check/:questionId
// @desc    Check if question is bookmarked
// @access  Private
router.get("/check/:questionId", protect, checkBookmark);

// @route   POST /api/bookmarks/toggle
// @desc    Toggle bookmark
// @access  Private
router.post("/toggle", protect, validateBookmark("toggle"), toggleBookmark);

// @route   PUT /api/bookmarks/:id
// @desc    Update bookmark
// @access  Private
router.put("/:id", protect, validateBookmark("update"), updateBookmark);

// @route   DELETE /api/bookmarks/:id
// @desc    Delete bookmark
// @access  Private
router.delete("/:id", protect, deleteBookmark);

// @route   GET /api/bookmarks/count
// @desc    Get bookmark count
// @access  Private
router.get("/count", protect, getBookmarkCount);

module.exports = router;





