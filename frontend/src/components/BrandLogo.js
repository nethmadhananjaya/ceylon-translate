import React from "react";
import logo from "../images/ceylon-translate-logo.svg";

export default function BrandLogo({ className = "", showName = false }) {
  return (
    <span className={`ceylon-brand ${className}`.trim()}>
      <img src={logo} alt="Ceylon Translate logo: A and අ" />
      {showName && <span className="ceylon-brand-name">Ceylon Translate</span>}
    </span>
  );
}
