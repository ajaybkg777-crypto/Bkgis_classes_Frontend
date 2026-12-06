import { useContent } from "../content/ContentProvider";
import React from "react";
import { FaEnvelope, FaFacebookF, FaGraduationCap, FaInstagram, FaMapMarkerAlt, FaPhoneAlt, FaYoutube } from "react-icons/fa";
import "../styles/Footer.css";
export default function Footer() {
  const content = useContent("Footer");
  return <footer className="footer">
      <div className="footer-container">
        <div className="footer-section footer-brand">
          <div className="footer-logo">
            <FaGraduationCap className="logo-icon" />
            <div>
              <h3>{content("text_1", " BKG CLASSES ")}</h3>
              <span>{content("text_2", " Best Coaching in Khargone ")}</span>
            </div>
          </div>
          <p>{content("text_3", " Since 2002, BKG CLASSES has helped students learn better and perform with confidence. ")}</p>
          <div className="footer-badges">
            <span>{content("text_4", " Expert Faculty ")}</span>
            <span>{content("text_5", " Regular Tests ")}</span>
            <span>{content("text_6", " Personal Guidance ")}</span>
          </div>
        </div>

        <div className="footer-section">
          <h3>{content("text_7", " Contact Us ")}</h3>
          <div className="footer-contact">
            <p>
              <FaMapMarkerAlt className="footer-icon" />
             <a href={content("url_8", "https://www.google.com/maps?q=BKG+Classes+Khargone+Madhya+Pradesh")} target="_blank" rel="noreferrer">{content("text_9", " BKG CLASSES, Khargone, Madhya Pradesh ")}</a>
            </p>
            <p>
              <FaPhoneAlt className="footer-icon" />
              <a href={content("url_10", "tel:9826763101")}>{content("text_11", " 098267 63101 ")}</a>
            </p>
            <p>
              <FaEnvelope className="footer-icon" />
              <a href={content("url_12", "mailto:ajaybkg777@gmail.com")}>{content("text_13", " ajaybkg777@gmail.com ")}</a>
            </p>
          </div>
        </div>

        <div className="footer-section footer-social-section">
          <h3>{content("text_14", " Stay Connected ")}</h3>
          <p className="footer-social-text">{content("text_15", " Follow updates and announcements. ")}</p>
          <div className="social-links">
            <a href={content("url_16", "https://facebook.com")} target="_blank" rel="noreferrer" aria-label="Facebook">
              <FaFacebookF />
            </a>
            <a href={content("url_17", "https://youtube.com")} target="_blank" rel="noreferrer" aria-label="YouTube">
              <FaYoutube />
            </a>
            <a href={content("url_18", "https://instagram.com")} target="_blank" rel="noreferrer" aria-label="Instagram">
              <FaInstagram />
            </a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>{content("text_19", " \xA9 ")}{new Date().getFullYear()} <strong>{content("text_20", " BKG CLASSES ")}</strong>{content("text_21", " | Shaping Futures with Excellence ")}</p>
      </div>
    </footer>;
}
