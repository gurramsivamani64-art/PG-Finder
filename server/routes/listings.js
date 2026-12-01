const router = require("express").Router();
const Listing = require("../models/Listing");
const { protect, restrictTo } = require("../middleware/auth");

// CREATE: owners only
router.post("/", protect, restrictTo("owner"), async (req, res) => {
  try {
        const loc = req.body.location;
    if (loc && (Math.abs(loc.lat) > 90 || Math.abs(loc.lng) > 180))
      return res.status(400).json({ message: "Invalid latitude or longitude" });
    const listing = await Listing.create({ ...req.body, owner: req.user.id });
    res.status(201).json(listing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// READ ALL: public, with filters
router.get("/", async (req, res) => {
  try {
    const { area, minRent, maxRent, genderType, food } = req.query;
   const filter = { approved: true };
    if (area) filter.area = new RegExp(area, "i");
    if (genderType) filter.genderType = genderType;
    if (food === "true") filter.foodIncluded = true;
    if (minRent || maxRent) {
      filter.rent = {};
      if (minRent) filter.rent.$gte = Number(minRent);
      if (maxRent) filter.rent.$lte = Number(maxRent);
    }
    const listings = await Listing.find(filter)
      .populate("owner", "name")
      .sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});
// READ my own listings: owners only
router.get("/mine/list", protect, restrictTo("owner"), async (req, res) => {
  try {
    const listings = await Listing.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});
// READ ONE: public
router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate("owner", "name");
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json(listing);
  } catch (err) {
    res.status(400).json({ message: "Invalid id" });
  }
});

// UPDATE: only the owner who created it
router.put("/:id", protect, restrictTo("owner"), async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.owner.toString() !== req.user.id)
      return res.status(403).json({ message: "Not your listing" });

    Object.assign(listing, req.body, { owner: listing.owner });
    await listing.save();
    res.json(listing);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE: only the owner who created it
router.delete("/:id", protect, restrictTo("owner"), async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (listing.owner.toString() !== req.user.id)
      return res.status(403).json({ message: "Not your listing" });

    await listing.deleteOne();
    res.json({ message: "Listing deleted" });
  } catch (err) {
    res.status(400).json({ message: "Invalid id" });
  }
});

module.exports = router;