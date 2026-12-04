import { Link } from "react-router-dom";
import "./Navbar.css";
export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-logo">
        CleanConnect
      </div>

      <div className="navbar-links">
        <Link to="/user/home">Home</Link>
        <Link to="/my-complaints">My Complaints</Link>
        <Link to="/profile">Profile</Link>
      </div>
    </nav>
  );
}