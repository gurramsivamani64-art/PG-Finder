const router = require("express").Router();
const Review = require("../models/Review");
const Listing = require("../models/Listing");
const { protect, restrictTo } = require("../middleware/auth");

// CREATE a review: tenants only
router.post("/:listingId", protect, restrictTo("tenant"), async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.listingId);
    if (!listing) return res.status(404).json({ message: "Listing not found" });

    const { rating, comment, proof } = req.body;
    const review = await Review.create({
      listing: listing._id,
      user: req.user.id,
      rating,
      comment,
      proof,
    });
    res.status(201).json({ id: review._id, message: "Review submitted" });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: "You already reviewed this PG" });
    res.status(400).json({ message: err.message });
  }
});

// READ reviews of a listing: public and anonymous
router.get("/:listingId", async (req, res) => {
  try {
    const reviews = await Review.find({ listing: req.params.listingId }).sort({ createdAt: -1 });

    const average = reviews.length
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    res.json({
      count: reviews.length,
      average: Math.round(average * 10) / 10,
      reviews: reviews.map((r) => ({
        id: r._id,
        rating: r.rating,
        comment: r.comment,
        label: r.verified ? "Verified Tenant" : "Tenant",
        createdAt: r.createdAt,
      })),
    });
  } catch (err) {
    res.status(400).json({ message: "Invalid id" });
  }
});

// VERIFY a review: admin only
router.patch("/:id/verify", protect, restrictTo("admin"), async (req, res) => {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { verified: true },
      { new: true }
    );
    if (!review) return res.status(404).json({ message: "Review not found" });
    res.json({ id: review._id, verified: review.verified });
  } catch (err) {
    res.status(400).json({ message: "Invalid id" });
  }
});

module.exports = router;