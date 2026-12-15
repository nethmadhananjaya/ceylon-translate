import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import BrandLogo from "./BrandLogo";
import illustration from "../images/auth-illustration.svg";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoginError("");
    setSubmitting(true);
    try {
      const response = await axios.post("http://localhost:3017/auth/login", { email, password });
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("role", response.data.role);
      localStorage.setItem("userid", response.data.userIdd);
      sessionStorage.setItem("flash", "Logged in successfully");
      window.location.reload();
    } catch (error) {
      const status = error.response?.status;
      const message = status === 400 || status === 401
        ? "The email address or password is incorrect. Please check both and try again."
        : status >= 500
          ? "The server could not process your login. Please try again later."
          : "Unable to connect to the server. Make sure the backend is running.";
      setLoginError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    const role = localStorage.getItem("role");
    if (role === "admin") navigate("/getUsers", { replace: true });
    else if (role === "user") navigate("/home", { replace: true });
  }, [navigate]);

  return (
    <section className="auth-page">
      <div className="auth-card">
        <aside className="auth-visual">
          <img className="auth-illustration" src={illustration} alt="Two languages being translated" />
          <h2>Welcome back</h2>
          <p>Connect across languages with Ceylon Translate.</p>
        </aside>
        <div className="auth-content">
          <div className="auth-brand">
            <BrandLogo />
            <h1>Ceylon Translate</h1>
            <p>Translate with confidence</p>
          </div>
          <div className="auth-title">
            <h2>Log in</h2>
            <p>Enter your account details to continue.</p>
          </div>
          {loginError && <div className="auth-error" role="alert">{loginError}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label htmlFor="login-email">Email Address</label>
              <input id="login-email" type="email" className="form-control" placeholder="Enter your email address" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>
            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="auth-password-wrap">
                <input id="login-password" type={showPassword ? "text" : "password"} className="form-control" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
                <button type="button" className="auth-password-toggle" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <FaEyeSlash /> : <FaEye />}</button>
              </div>
            </div>
            <button type="submit" className="btn auth-primary-btn" disabled={submitting}>{submitting ? "Signing in..." : "Log in"}</button>
            <Link to="/register" className="btn auth-secondary-btn">Create an account</Link>
          </form>
          <div className="auth-links"><span>Forgot your password?</span> <Link to="/fogotPassword">Reset password</Link></div>
        </div>
      </div>
    </section>
  );
}
