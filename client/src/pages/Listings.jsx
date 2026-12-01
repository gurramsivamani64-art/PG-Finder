import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    area: "",
    maxRent: "",
    genderType: "",
    food: false,
  });

  useEffect(() => {
    const params = {};
    if (filters.area) params.area = filters.area;
    if (filters.maxRent) params.maxRent = filters.maxRent;
    if (filters.genderType) params.genderType = filters.genderType;
    if (filters.food) params.food = "true";
    setLoading(true);
    api
      .get("/listings", { params })
      .then((res) => setListings(res.data))
      .finally(() => setLoading(false));
  }, [filters]);

  return (
    <>
      <div className="hero">
        <h1>Find a PG you can trust</h1>
        <p>Verified reviews from real tenants. No brokers.</p>
      </div>

      <div className="container">
        <div className="filters">
          <input
            placeholder="Search area (e.g. Benz Circle)"
            value={filters.area}
            onChange={(e) => setFilters({ ...filters, area: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max rent ₹"
            value={filters.maxRent}
            onChange={(e) => setFilters({ ...filters, maxRent: e.target.value })}
          />
          <select
            value={filters.genderType}
            onChange={(e) => setFilters({ ...filters, genderType: e.target.value })}
          >
            <option value="">Any gender</option>
            <option value="boys">Boys</option>
            <option value="girls">Girls</option>
          </select>
          <label>
            <input
              type="checkbox"
              checked={filters.food}
              onChange={(e) => setFilters({ ...filters, food: e.target.checked })}
            />
            Food included
          </label>
        </div>

        {loading && <p>Loading PGs...</p>}
        {!loading && listings.length === 0 && (
          <p>No PGs found. Try changing your filters.</p>
        )}

        <div className="grid">
          {listings.map((l) => (
            <Link to={`/listing/${l._id}`} className="listing-card" key={l._id}>
              {l.images?.[0] ? (
                <img src={l.images[0]} alt={l.title} />
              ) : (
                <div className="placeholder">🏠</div>
              )}
              <div className="body">
                <h3>{l.title}</h3>
                <div className="price">
                  ₹{l.rent} <small>/ month</small>
                </div>
                <div className="area">📍 {l.area}</div>
                <div className="badges">
                  <span className={`badge ${l.genderType === "girls" ? "pink" : ""}`}>
                    {l.genderType === "any"
                      ? "Boys & Girls"
                      : l.genderType === "boys"
                      ? "Boys"
                      : "Girls"}
                  </span>
                  {l.foodIncluded && <span className="badge green">Food included</span>}
                  {l.amenities?.slice(0, 2).map((a) => (
                    <span className="badge" key={a}>
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}