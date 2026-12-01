import { Routes, Route, Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Listings from "./pages/Listings";
import ListingDetail from "./pages/ListingDetail";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import OwnerDashboard from "./pages/OwnerDashboard";
import AdminPanel from "./pages/AdminPanel";

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <nav>
        <Link to="/" className="brand">🏠 PG Finder</Link>
        {user ? (
          <>
            {user.role === "owner" && <Link to="/dashboard">My PGs</Link>}
            {user.role === "admin" && <Link to="/admin">Admin</Link>}
            <span className="user-chip">{user.name} · {user.role}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign up</Link>
          </>
        )}
      </nav>
      <Routes>
        <Route path="/" element={<Listings />} />
        <Route path="/listing/:id" element={<ListingDetail />} />
        <Route path="/dashboard" element={<OwnerDashboard />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
      <footer>Built with React, Node.js, Express and MongoDB</footer>
    </>
  );
}