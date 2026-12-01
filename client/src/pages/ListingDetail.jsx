import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";
import ListingMap from "../components/ListingMap";

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviewData, setReviewData] = useState({ count: 0, average: 0, reviews: [] });
  const [form, setForm] = useState({ rating: 5, comment: "" });
  const [message, setMessage] = useState("");
  const [proofFile, setProofFile] = useState(null);

  const loadReviews = () =>
    api.get(`/reviews/${id}`).then((res) => setReviewData(res.data));

  useEffect(() => {
    api.get(`/listings/${id}`).then((res) => setListing(res.data));
    loadReviews();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      let proof = "";
      if (proofFile) {
        const data = new FormData();
        data.append("proof", proofFile);
        const up = await api.post("/upload/proof", data);
        proof = up.data.url;
      }

      await api.post(`/reviews/${id}`, {
        rating: Number(form.rating),
        comment: form.comment,
        proof,
      });

      e.target.reset();
      setProofFile(null);
      setForm({ rating: 5, comment: "" });
      setMessage("Review submitted! It shows as 'Verified Tenant' after an admin checks your proof.");
      loadReviews();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not submit review");
    }
  };

  if (!listing) return <div className="container">Loading...</div>;

  const hasLocation = listing.location?.lat && listing.location?.lng;

  return (
    <div className="container">
      <h2>{listing.title}</h2>
      <div className="price" style={{ fontSize: 24 }}>
        ₹{listing.rent} <small>/ month</small>
      </div>
      <p className="area">
        📍 {listing.area}
        {listing.address ? ` · ${listing.address}` : ""}
      </p>

      <div className="badges" style={{ marginBottom: 12 }}>
        <span className={`badge ${listing.genderType === "girls" ? "pink" : ""}`}>
          {listing.genderType === "any"
            ? "Boys & Girls"
            : listing.genderType === "boys"
            ? "Boys"
            : "Girls"}
        </span>
        {listing.foodIncluded && <span className="badge green">Food included</span>}
        {listing.amenities?.map((a) => (
          <span className="badge" key={a}>
            {a}
          </span>
        ))}
      </div>

      {listing.description && <p>{listing.description}</p>}
      <p className="area">Listed by {listing.owner?.name}</p>

      {listing.images?.length > 0 && (
        <div className="gallery">
          {listing.images.map((src) => (
            <img key={src} src={src} alt="PG" />
          ))}
        </div>
      )}

      {hasLocation && (
        <ListingMap
          lat={listing.location.lat}
          lng={listing.location.lng}
          title={listing.title}
        />
      )}

      <h3>
        Reviews ({reviewData.count})
        {reviewData.count > 0 && ` · ★ ${reviewData.average}`}
      </h3>

      {reviewData.reviews.length === 0 && <p>No reviews yet.</p>}
      {reviewData.reviews.map((r) => (
        <div className="card" key={r.id}>
          <strong>
            {"★".repeat(r.rating)}
            {"☆".repeat(5 - r.rating)}
          </strong>{" "}
          <span
            className={`badge ${r.label === "Verified Tenant" ? "green" : ""}`}
            style={{ marginLeft: 6 }}
          >
            {r.label === "Verified Tenant" ? "✔ Verified Tenant" : "Tenant"}
          </span>
          <p>{r.comment}</p>
        </div>
      ))}

      {user?.role === "tenant" ? (
        <form
          className="card"
          onSubmit={submitReview}
          style={{ display: "flex", flexDirection: "column", gap: 10 }}
        >
          <h4>Write a review (posted anonymously)</h4>
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} stars
              </option>
            ))}
          </select>
          <textarea
            rows={3}
            placeholder="Share your experience..."
            value={form.comment}
            onChange={(e) => setForm({ ...form, comment: e.target.value })}
          />
          <label>
            Proof of stay (optional, e.g. rent receipt photo):{" "}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setProofFile(e.target.files[0] || null)}
            />
          </label>
          <button type="submit">Submit review</button>
          {message && <div>{message}</div>}
        </form>
      ) : (
        <p>
          <em>Log in as a tenant to write a review.</em>
        </p>
      )}
    </div>
  );
}