import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Listings() {
  const [listings, setListings] = useState([]);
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
    api.get("/listings", { params }).then((res) => setListings(res.data));
  }, [filters]);

  return (
    <div className="container">
      <h2>Find your PG</h2>
      <div className="filters">
        <input
          placeholder="Area (e.g. Benz Circle)"
          value={filters.area}
          onChange={(e) => setFilters({ ...filters, area: e.target.value })}
        />
        <input
          type="number"
          placeholder="Max rent"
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
          />{" "}
          Food included
        </label>
      </div>

      {listings.length === 0 && <p>No PGs found.</p>}
      {listings.map((l) => (
        <div className="card" key={l._id}>
            {l.images?.[0] && (
  <img src={l.images[0]} alt="" style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: 6 }} />
)}
          <h3>
            <Link to={`/listing/${l._id}`}>{l.title}</Link>
          </h3>
          <p>
            ₹{l.rent}/month · {l.area} · {l.genderType}
            {l.foodIncluded ? " · Food included" : ""}
          </p>
        </div>
      ))}
    </div>
  );
}