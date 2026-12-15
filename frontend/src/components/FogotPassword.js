import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { FaShieldAlt, FaEnvelope, FaArrowLeft } from "react-icons/fa";

export default function FogotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [enteredValue, setEnteredValue] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [sending, setSending] = useState(false);

  const sendVerificationCode = async (event) => {
    event.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    setSending(true);
    try {
      const response = await axios.post(
        "http://localhost:3017/auth/sendVerificationCode",
        { email: email.trim() }
      );
      setCodeSent(true);
      setEnteredValue("");
      toast.success("Verification code sent. Please check your email.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send the verification code. Check your email and try again.");
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  const keySubmit = (event) => {
    event.preventDefault();
    if (!codeSent) {
      toast.error("Please request a verification code first.");
      return;
    }
    if (!/^\d{6}$/.test(enteredValue.trim())) {
      toast.error("Enter the six-digit verification code from your email.");
      return;
    }
    navigate("/changePassword/" + encodeURIComponent(email.trim()), { state: { verificationCode: enteredValue.trim() } });
  };

  return (
    <main className="forgot-password-page">
      <section className="forgot-password-card" aria-labelledby="forgot-password-title">
        <div className="forgot-password-visual">
          <div className="forgot-password-shield"><FaShieldAlt /></div>
          <h2>Account<br />verification</h2>
          <p>Verify your email address to securely reset your password.</p>
          <div className="forgot-password-visual-mark" aria-hidden="true">අ</div>
        </div>
        <div className="forgot-password-content">
          <Link to="/login" className="forgot-password-back"><FaArrowLeft /> Back to Login</Link>
          <div className="forgot-password-heading">
            <span className="forgot-password-icon"><FaShieldAlt /></span>
            <h1 id="forgot-password-title">Change Password</h1>
            <p>Enter your registered email and verify your account.</p>
          </div>
          <form onSubmit={keySubmit} className="forgot-password-form">
            <div className="forgot-password-field">
              <label htmlFor="forgot-email">User Email</label>
              <div className="forgot-password-input-wrap">
                <FaEnvelope aria-hidden="true" />
                <input id="forgot-email" type="email" className="form-control" placeholder="Enter your email address" value={email}
                  onChange={(event) => { setEmail(event.target.value); setCodeSent(false); }} autoComplete="email" required />
              </div>
            </div>
            <button type="button" className="forgot-password-send btn" onClick={sendVerificationCode} disabled={sending || !email.trim()}>
              {sending ? "Sending..." : codeSent ? "Resend Verification Code" : "Send Verification Code"}
            </button>
            <div className="forgot-password-field">
              <label htmlFor="forgot-code">Verification Code</label>
              <input id="forgot-code" type="text" className="form-control" placeholder="Enter the verification code" value={enteredValue}
                onChange={(event) => setEnteredValue(event.target.value)} autoComplete="one-time-code" disabled={!codeSent} required />
              {!codeSent && <small className="forgot-password-hint">Request a verification code to continue.</small>}
            </div>
            <div className="forgot-password-actions">
              <button type="submit" className="btn forgot-password-submit" disabled={!codeSent || !enteredValue.trim()}>Verify &amp; Continue</button>
              <button type="button" className="btn forgot-password-cancel" onClick={() => navigate("/login")}>Cancel</button>
            </div>
          </form>
          <p className="forgot-password-help">Having trouble? Make sure you use the email address linked to your account.</p>
        </div>
      </section>
    </main>
  );
}
