import { toast } from "react-toastify";
import React, { useState } from "react";
import axios from "axios";
import { useParams, useNavigate, useLocation } from "react-router-dom";

export default function ChangePass() {
  const { email } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const verificationCode = location.state?.verificationCode || "";
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const resetSubmit = async (e) => {
    e.preventDefault();
    if (!newPassword || !password) return toast.error("Please complete both password fields.");
    if (password.length < 10) return toast.error("Password must contain at least 10 characters.");
    if (!verificationCode) return toast.error("Please request a new verification code and try again.");
    if (password !== newPassword) return toast.error("The passwords do not match. Please try again.");
    try {
      const response = await axios.post("http://localhost:3017/auth/changePassword", { email, password, verificationCode });
      if (response.data.changed === true) {
        toast.success("Password changed successfully. Please log in again.");
        navigate("/login");
      } else {
        toast.error("Password was not changed. Please try again.");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong. Please try again.");
      console.error(error);
    }
  };

  return (
    <section className="change-password-page">
      <form className="change-password-card" onSubmit={resetSubmit}>
        <h1>Change Password</h1>
        <p className="change-password-subtitle">Create a new password for your account.</p>
        <div className="change-password-field">
          <label htmlFor="change-email">Email Address</label>
          <input id="change-email" type="email" className="form-control" value={email || ""} disabled />
        </div>
        <div className="change-password-field">
          <label htmlFor="new-password">New Password</label>
          <div className="change-password-input-wrap">
            <input id="new-password" type={showPassword ? "text" : "password"} className="form-control" placeholder="Enter new password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          </div>
        </div>
        <div className="change-password-field">
          <label htmlFor="confirm-password">Confirm Password</label>
          <input id="confirm-password" type={showPassword ? "text" : "password"} className="form-control" placeholder="Confirm new password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <label className="change-password-show"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} /> Show passwords</label>
        <div className="change-password-actions">
          <button type="submit" className="btn btn-primary">Submit</button>
          <button type="button" className="btn btn-outline-secondary" onClick={() => navigate("/login")}>Cancel</button>
        </div>
      </form>
    </section>
  );
}
