import { Routes, Route, Link } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Listings from "./pages/Listings";
import ListingDetail from "./pages/ListingDetail";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import OwnerDashboard from "./pages/OwnerDashboard";

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <nav>
        <Link to="/" className="brand">
          PG Finder
        </Link>
        {user ? (
          <>
            {user.role === "owner" && <Link to="/dashboard">My PGs</Link>}
            <span>
              Hi, {user.name} ({user.role})
            </span>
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
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </>
  );
}