import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import BrandLogo from "./BrandLogo";
import illustration from "../images/auth-illustration.svg";

export default function Register() {
  const navigate = useNavigate();
  const [firstname, setFirstName] = useState("");
  const [lastname, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [dob, setDob] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const role = "user";

  const validatePasswordStrength = (value) =>
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{10,128}$/.test(value);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!firstname.trim() || !lastname.trim() || !email.trim() || !age || !dob || !password) {
      setError("Please complete all fields.");
      return;
    }
    if (!validatePasswordStrength(password)) {
      setError("Password must be at least 10 characters and include uppercase, lowercase, a number and a special character.");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post("http://localhost:3017/auth/register", {
        firstname, lastname, email, age, dob, password, role
      });
      toast.success("Account created successfully. You can now log in.");
      navigate("/login");
    } catch (requestError) {
      const message = requestError.response?.data?.message || "Registration failed. Please check your details and try again.";
      setError(message);
      console.error(requestError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-page auth-register-page">
      <div className="auth-card auth-register-card">
        <aside className="auth-visual">
          <img className="auth-illustration" src={illustration} alt="Two languages being translated" />
          <h2>Join Ceylon Translate</h2>
          <p>Create an account and make communication across languages easier.</p>
        </aside>
        <div className="auth-content">
          <div className="auth-brand">
            <BrandLogo />
            <h1>Ceylon Translate</h1>
            <p>Translate with confidence</p>
          </div>
          <div className="auth-title">
            <h2>User Registration</h2>
            <p>Create your account to get started.</p>
          </div>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-form-grid">
              <div className="auth-field">
                <label htmlFor="register-firstname">First Name</label>
                <input id="register-firstname" type="text" className="form-control" placeholder="Enter first name" value={firstname} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" required />
              </div>
              <div className="auth-field">
                <label htmlFor="register-lastname">Last Name</label>
                <input id="register-lastname" type="text" className="form-control" placeholder="Enter last name" value={lastname} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" required />
              </div>
              <div className="auth-field">
                <label htmlFor="register-age">Age</label>
                <input id="register-age" type="number" min="1" max="120" className="form-control" placeholder="Enter age" value={age} onChange={(e) => setAge(e.target.value)} required />
              </div>
              <div className="auth-field">
                <label htmlFor="register-dob">Date of Birth</label>
                <input id="register-dob" type="date" className="form-control" value={dob} onChange={(e) => setDob(e.target.value)} required />
              </div>
            </div>
            <div className="auth-field">
              <label htmlFor="register-email">Email Address</label>
              <input id="register-email" type="email" className="form-control" placeholder="Enter your email address" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </div>
            <div className="auth-field">
              <label htmlFor="register-password">Password</label>
              <div className="auth-password-wrap">
                <input id="register-password" type={showPassword ? "text" : "password"} className="form-control" placeholder="Create a strong password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" required />
                <button type="button" className="auth-password-toggle" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <FaEyeSlash /> : <FaEye />}</button>
              </div>
              <small className="auth-hint">At least 8 characters, with uppercase, lowercase, a number and a special character.</small>
            </div>
            <button type="submit" className="btn auth-primary-btn" disabled={submitting}>{submitting ? "Creating account..." : "Create Account"}</button>
          </form>
          <div className="auth-links"><span>Already have an account?</span> <Link to="/login">Log in</Link></div>
        </div>
      </div>
    </section>
  );
}
