const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const Review = require("../models/Review");

const router = express.Router();

// ==========================================
// GET: Fetch all reviews of logged-in user
// ==========================================
router.get("/", authMiddleware, async (req, res) => {
    try {
        const reviews = await Review.findAll({
            where: {
                userId: req.user.id,
            },

            attributes: [
                "id",
                "fileName",
                "language",
                "score",
                "overallAssessment",
                "severityCounts",
                "issues",
                "created_at",
            ],

            order: [["created_at", "DESC"]],
        });

        return res.status(200).json({
            success: true,
            count: reviews.length,
            reviews,
        });

    } catch (error) {
        console.error("Fetch reviews error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch review history.",
        });
    }
});


// ==========================================
// GET: Fetch one review by ID
// ==========================================
router.get("/:id", authMiddleware, async (req, res) => {
    try {
        const reviewId = Number(req.params.id);

        if (!Number.isInteger(reviewId) || reviewId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID.",
            });
        }

        const review = await Review.findOne({
            where: {
                id: reviewId,
                userId: req.user.id,
            },
        });

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found.",
            });
        }

        return res.status(200).json({
            success: true,
            review,
        });

    } catch (error) {
        console.error("Fetch review details error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch review details.",
        });
    }
});


// ==========================================
// DELETE: Delete one review by ID
// ==========================================
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const reviewId = Number(req.params.id);

        if (!Number.isInteger(reviewId) || reviewId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID.",
            });
        }

        const deletedCount = await Review.destroy({
            where: {
                id: reviewId,
                userId: req.user.id,
            },
        });

        if (deletedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "Review not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Review deleted successfully.",
        });

    } catch (error) {
        console.error("Delete review error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete review.",
        });
    }
});


module.exports = router;