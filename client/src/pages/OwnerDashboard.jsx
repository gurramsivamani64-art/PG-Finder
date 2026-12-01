import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../AuthContext";

const emptyForm = {
  title: "",
  description: "",
  rent: "",
  area: "",
  address: "",
  lat: "",
  lng: "",
  genderType: "any",
  foodIncluded: false,
  amenities: "",
};

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [myListings, setMyListings] = useState([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadMine = () =>
    api.get("/listings/mine/list").then((res) => setMyListings(res.data));

  useEffect(() => {
    if (user?.role === "owner") loadMine();
  }, [user]);

  if (!user || user.role !== "owner") return <Navigate to="/login" />;

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      // 1. Upload photos first (if any)
      let images = [];
      if (files.length > 0) {
        const data = new FormData();
        files.forEach((f) => data.append("images", f));
        const res = await api.post("/upload", data);
        images = res.data.urls;
      }

      // 2. Create the listing with the photo links
      await api.post("/listings", {
        title: form.title,
        description: form.description,
        rent: Number(form.rent),
        area: form.area,
        address: form.address,
                location: form.lat && form.lng ? { lat: Number(form.lat), lng: Number(form.lng) } : undefined,
        genderType: form.genderType,
        foodIncluded: form.foodIncluded,
        amenities: form.amenities
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),
        images,
      });

      setForm(emptyForm);
      setFiles([]);
      e.target.reset();
      setMessage("Listing added! It will appear publicly after admin approval.");
      loadMine();
    } catch (err) {
      setMessage(err.response?.data?.message || "Could not add listing");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this listing?")) return;
    await api.delete(`/listings/${id}`);
    loadMine();
  };

  const set = (key) => (e) =>
    setForm({ ...form, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="container">
      <h2>Owner dashboard</h2>

      <form className="card" onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <h3>Add a PG</h3>
        <input placeholder="PG name" value={form.title} onChange={set("title")} required />
        <textarea rows={3} placeholder="Description" value={form.description} onChange={set("description")} />
        <input type="number" placeholder="Monthly rent (₹)" value={form.rent} onChange={set("rent")} required />
        <input placeholder="Area (e.g. Benz Circle)" value={form.area} onChange={set("area")} required />
        <input placeholder="Full address" value={form.address} onChange={set("address")} />
                <input type="number" step="any" placeholder="Latitude (e.g. 16.4985)" value={form.lat} onChange={set("lat")} />
        <input type="number" step="any" placeholder="Longitude (e.g. 80.6558)" value={form.lng} onChange={set("lng")} />
        <select value={form.genderType} onChange={set("genderType")}>
          <option value="any">Any</option>
          <option value="boys">Boys</option>
          <option value="girls">Girls</option>
        </select>
        <label>
          <input type="checkbox" checked={form.foodIncluded} onChange={set("foodIncluded")} /> Food included
        </label>
        <input placeholder="Amenities, comma separated (WiFi, Laundry)" value={form.amenities} onChange={set("amenities")} />
        <label>
          Photos (up to 5):{" "}
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 5))}
          />
        </label>
        <button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Add listing"}
        </button>
        {message && <div>{message}</div>}
      </form>

      <h3>My listings ({myListings.length})</h3>
      {myListings.length === 0 && <p>You haven't added any PGs yet.</p>}
      {myListings.map((l) => (
        <div className="card" key={l._id}>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            {l.images?.[0] && (
              <img src={l.images[0]} alt="" style={{ height: 70, borderRadius: 6 }} />
            )}
            <div style={{ flex: 1 }}>
              <strong>{l.title}</strong>{" "}
<small style={{ color: l.approved ? "green" : "orange" }}>
  {l.approved ? "Live" : "Waiting for approval"}
</small>
              <div>₹{l.rent}/month · {l.area} · {l.genderType}</div>
            </div>
            <button onClick={() => remove(l._id)} style={{ background: "#c00" }}>
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}