const router = require("express").Router();
const Listing = require("../models/Listing");
const Review = require("../models/Review");
const { protect, restrictTo } = require("../middleware/auth");

// Every route in this file is admin-only
router.use(protect, restrictTo("admin"));

// Listings waiting for approval
router.get("/listings", async (req, res) => {
  try {
    const listings = await Listing.find({ approved: false })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Approve a listing
router.patch("/listings/:id/approve", async (req, res) => {
  try {
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { approved: true },
      { new: true }
    );
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json({ id: listing._id, approved: listing.approved });
  } catch (err) {
    res.status(400).json({ message: "Invalid id" });
  }
});

// Reviews waiting for verification
router.get("/reviews", async (req, res) => {
  try {
    const reviews = await Review.find({ verified: false })
      .populate("listing", "title")
      .sort({ createdAt: -1 });
    res.json(
      reviews.map((r) => ({
        id: r._id,
        listingTitle: r.listing?.title,
        rating: r.rating,
        comment: r.comment,
        proof: r.proof,
        createdAt: r.createdAt,
      }))
    );
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;