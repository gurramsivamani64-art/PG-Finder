import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function App() {
  const [listings, setListings] = useState([]);

  useEffect(() => {
    axios.get(`${API}/listings`).then((res) => setListings(res.data));
  }, []);

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: 20 }}>
      <h1>PG Finder</h1>
      {listings.map((l) => (
        <div key={l._id} style={{ border: "1px solid #ccc", borderRadius: 8, padding: 12, marginBottom: 12 }}>
          <h3>{l.title}</h3>
          <p>
            ₹{l.rent}/month · {l.area} · {l.genderType}
            {l.foodIncluded ? " · Food included" : ""}
          </p>
        </div>
      ))}
    </div>
  );
}