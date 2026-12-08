import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        Mountain Chalet
      </Link>

      <div className="nav-links">
        {user ? (
          <>
            {profile?.role === "guest" && (
              <Link to="/my-bookings">My bookings</Link>
            )}
            <span>
              {profile?.fullName} ({profile?.role})
            </span>
            <button onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register">Create account</Link>
          </>
        )}
      </div>
    </nav>
  );
}