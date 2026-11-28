const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    rent: { type: Number, required: true },
    area: { type: String, required: true },
    address: { type: String, default: "" },
    genderType: { type: String, enum: ["boys", "girls", "any"], default: "any" },
    foodIncluded: { type: Boolean, default: false },
    amenities: [String],
    images: [String],
    location: { lat: Number, lng: Number },
    approved: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Listing", listingSchema);