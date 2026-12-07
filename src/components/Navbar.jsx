import { useContent } from "../content/ContentProvider";
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Flame,GraduationCap,LogIn } from "lucide-react";
import "../styles/Navbar.css";
const links = [{
  to: "/",
  label: "Home",
  end: true
}, {
  to: "/about",
  label: "About"
}, {
  to: "/courses",
  label: "Courses"
}, {
  to: "/results",
  label: "Results"
}, {
  to: "/faculty",
  label: "Faculty"
}, {
  to: "/contact",
  label: "Contact"
}];
export default function Navbar() {
  const content = useContent("Navbar");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(()=>{
    if(!menuOpen)return;
    const previous=document.body.style.overflow;document.body.style.overflow='hidden';
    const escape=event=>{if(event.key==='Escape')setMenuOpen(false);};window.addEventListener('keydown',escape);
    return()=>{document.body.style.overflow=previous;window.removeEventListener('keydown',escape);};
  },[menuOpen]);
  const closeMenu = () => setMenuOpen(false);
  return <header className={`navbar ${scrolled ? "scrolled" : ""}`}>
      <div className="navbar-container">
        <NavLink to="/" className="navbar-logo" onClick={closeMenu}>
          <img src={content("image_1", "/assets/logo.png")} alt={content("text_2", "BKG CLASSES")} />
          <div className="logo-text">
            <span className="logo-name">{content("text_3", " BKG CLASSES ")}</span>
            <span className="logo-tagline">{content("text_4", " Best Coaching in Khargone ")}</span>
          </div>
        </NavLink>

        <nav className="navbar-menu" aria-label="Primary navigation">
          {content("list_5", [{
          to: "/",
          label: "Home",
          end: true
        }, {
          to: "/about",
          label: "About"
        }, {
          to: "/courses",
          label: "Courses"
        }, {
          to: "/results",
          label: "Results"
        }, {
          to: "/faculty",
          label: "Faculty"
        }, {
          to: "/contact",
          label: "Contact"
        }]).map(link => <NavLink key={link.to} to={link.to} end={link.end} className="nav-link">
              {link.label}
            </NavLink>)}
        </nav>

        <div className="navbar-actions">
  <div className="navbar-talent" role="group" aria-label="BKG Talent Search Exam">
    <span className="navbar-talent-title"><GraduationCap size={16} aria-hidden="true"/>BKG Talent Search Exam</span>
    <div className="navbar-talent-links"><NavLink to="/talent-search" end className="navbar-talent-register" aria-label="BKG Talent Search Exam Registration" onClick={closeMenu}>Exam Registration</NavLink><NavLink to="/talent-search/login" className="navbar-talent-login" aria-label="BKG Talent Search Exam Login" onClick={closeMenu}><LogIn size={15} aria-hidden="true"/>Exam Login</NavLink></div>
  </div>
  <a href={content("url_6", "https://wa.me/919203171375?text=Hello%20I%20want%20to%20know%20about%20admission")} target="_blank" rel="noopener noreferrer" className="enroll-btn">{content("text_7", " Enroll Now ")}<Flame size={16} />
  </a>
</div>

        <button type="button" className={`mobile-toggle ${menuOpen ? "active" : ""}`} onClick={() => setMenuOpen(open => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {menuOpen && <motion.nav className="mobile-menu" aria-label="Mobile navigation" initial={{
      opacity: 0,
      y: -16
    }} animate={{
      opacity: 1,
      y: 0
    }} transition={{
      duration: 0.25
    }}>
          {content("list_8", [{
        to: "/",
        label: "Home",
        end: true
      }, {
        to: "/about",
        label: "About"
      }, {
        to: "/courses",
        label: "Courses"
      }, {
        to: "/results",
        label: "Results"
      }, {
        to: "/faculty",
        label: "Faculty"
      }, {
        to: "/contact",
        label: "Contact"
      }]).map(link => <NavLink key={link.to} to={link.to} end={link.end} onClick={closeMenu}>
              {link.label}
            </NavLink>)}

          <div className="mobile-talent" role="group" aria-label="BKG Talent Search Exam">
            <span><GraduationCap size={20} aria-hidden="true"/>BKG Talent Search Exam</span>
            <p>Register for the exam or access your student portal.</p>
            <div className="mobile-talent-links"><NavLink to="/talent-search" end onClick={closeMenu}>Exam Registration</NavLink>
            <NavLink to="/talent-search/login" onClick={closeMenu}><LogIn size={16} aria-hidden="true"/>Exam Login</NavLink></div>
          </div>
          <NavLink to="/contact" className="mobile-enroll" onClick={closeMenu}>{content("text_9", " Enroll Now ")}<Flame size={16} />
          </NavLink>
        </motion.nav>}
    </header>;
}
