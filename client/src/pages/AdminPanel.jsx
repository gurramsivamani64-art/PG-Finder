import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

export default function AdminPanel() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [reviews, setReviews] = useState([]);

  const load = async () => {
    const [l, r] = await Promise.all([
      api.get("/admin/listings"),
      api.get("/admin/reviews"),
    ]);
    setListings(l.data);
    setReviews(r.data);
  };

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [user]);

  if (!user || user.role !== "admin") return <Navigate to="/login" />;

  const approve = async (id) => {
    await api.patch(`/admin/listings/${id}/approve`);
    load();
  };

  const verify = async (id) => {
    await api.patch(`/reviews/${id}/verify`);
    load();
  };

  return (
    <div className="container">
      <h2>Admin panel</h2>

      <h3>Listings waiting for approval ({listings.length})</h3>
      {listings.length === 0 && <p>Nothing to approve.</p>}
      {listings.map((l) => (
        <div className="card" key={l._id}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {l.images?.[0] && (
              <img src={l.images[0]} alt="" style={{ height: 70, borderRadius: 6 }} />
            )}
            <div style={{ flex: 1 }}>
              <strong>{l.title}</strong>
              <div>₹{l.rent}/month · {l.area} · {l.genderType}</div>
              <small>Owner: {l.owner?.name} ({l.owner?.email})</small>
            </div>
            <button onClick={() => approve(l._id)}>Approve</button>
          </div>
        </div>
      ))}

      <h3>Reviews waiting for verification ({reviews.length})</h3>
      {reviews.length === 0 && <p>Nothing to verify.</p>}
      {reviews.map((r) => (
        <div className="card" key={r.id}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <strong>{r.listingTitle}</strong> · {"★".repeat(r.rating)}
              <div>{r.comment}</div>
              {r.proof ? (
                <a href={r.proof} target="_blank" rel="noreferrer">View proof</a>
              ) : (
                <small>No proof attached</small>
              )}
            </div>
            <button onClick={() => verify(r.id)}>Verify</button>
          </div>
        </div>
      ))}
    </div>
  );
}