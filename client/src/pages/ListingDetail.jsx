import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [reviewData, setReviewData] = useState({ count: 0, average: 0, reviews: [] });
  const [form, setForm] = useState({ rating: 5, comment: "" });
  const [message, setMessage] = useState("");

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
      await api.post(`/reviews/${id}`, {
        rating: Number(form.rating),
        comment: form.comment,
      });
      setForm({ rating: 5, comment: "" });
      setMessage("Review submitted!");
      loadReviews();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not submit review");
    }
  };

  if (!listing) return <div className="container">Loading...</div>;

  return (
    <div className="container">
      <h2>{listing.title}</h2>
      <p>
        ₹{listing.rent}/month · {listing.area} · {listing.genderType}
        {listing.foodIncluded ? " · Food included" : ""}
      </p>
      {listing.description && <p>{listing.description}</p>}
      {listing.amenities?.length > 0 && (
        <p>Amenities: {listing.amenities.join(", ")}</p>
      )}
      <p>Listed by {listing.owner?.name}</p>

      {listing.images?.length > 0 && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {listing.images.map((src) => (
            <img key={src} src={src} alt="PG" style={{ height: 160, borderRadius: 8 }} />
          ))}
        </div>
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
          <span style={{ color: r.label === "Verified Tenant" ? "green" : "#666" }}>
            {r.label === "Verified Tenant" ? "✔ Verified Tenant" : "Tenant"}
          </span>
          <p>{r.comment}</p>
        </div>
      ))}

      {user?.role === "tenant" ? (
        <form
          className="card"
          onSubmit={submitReview}
          style={{ display: "flex", flexDirection: "column", gap: 8 }}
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