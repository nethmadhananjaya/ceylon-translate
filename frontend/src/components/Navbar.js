import { useEffect, useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import axios from "axios";
import "./navbar.css";
import BrandLogo from "./BrandLogo";

export default function Navbar() {
  const role = localStorage.getItem("role");
  const userId = localStorage.getItem("userid");
  const [me, setMe] = useState({});
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (userId) axios.post("http://localhost:3017/auth/profile", { userId }).then((r) => setMe(r.data)).catch(() => {});
  }, [userId]);
  const logout = () => {
    localStorage.clear();
    sessionStorage.setItem("flash", "You have logged out");
    window.location.href = "/login";
  };
  const links = role === "admin" ? [["/getUsers", "User Management"]]
    : role === "user" ? [["/home", "Translate"], ["/pdf-Translation", "PDF"], ["/imageRecognition", "Image"], ["/voicetotexttage", "Text to Speech"], ["/translatorhistory", "History"]] : [];
  const name = `${me.firstname || ""} ${me.lastname || ""}`.trim() || "My account";
  return (
    <header className="topbar">
      <Link to={role === "admin" ? "/getUsers" : role === "user" ? "/home" : "/login"} className="brand"><BrandLogo showName /></Link>
      <nav>{links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}</nav>
      {role ? (
        <div className="account">
          <button className="avatar" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu">{name[0].toUpperCase()}</button>
          {open && (
            <div className="menu">
              <strong>{name}</strong><small>{me.email}</small>
              <Link to="/profile">Profile</Link>
              <Link to="/resetPassword">Change password</Link>
              <button onClick={logout}>Log out</button>
            </div>
          )}
        </div>
      ) : (<div className="account"><Link to="/login">Log in</Link><Link to="/register">Register</Link></div>)}
    </header>
  );
}
