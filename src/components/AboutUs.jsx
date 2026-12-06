import { useContent } from "../content/ContentProvider";
import React from "react";
import { motion } from "framer-motion";
import { FaAward, FaBookOpen, FaBullseye, FaChartLine, FaCheckCircle, FaClock, FaEye, FaGraduationCap, FaQuoteLeft, FaUsers } from "react-icons/fa";
import "../styles/AboutUs.css";
const fadeUp = {
  hidden: {
    opacity: 0,
    y: 28
  },
  visible: {
    opacity: 1,
    y: 0
  }
};
const viewport = {
  once: true,
  margin: "-70px"
};
const stats = [{
  icon: <FaClock />,
  number: "25+",
  label: "Years Experience"
}, {
  icon: <FaUsers />,
  number: "5000+",
  label: "Students Mentored"
}, {
  icon: <FaAward />,
  number: "95%",
  label: "Success Rate"
}, {
  icon: <FaGraduationCap />,
  number: "50+",
  label: "Top Rankers"
}];
const strengths = [{
  icon: <FaUsers />,
  title: "Expert Faculty",
  text: "Experienced teachers who explain concepts with clarity."
}, {
  icon: <FaBookOpen />,
  title: "Structured Material",
  text: "Updated notes, assignments, and exam-focused practice."
}, {
  icon: <FaChartLine />,
  title: "Regular Analysis",
  text: "Frequent tests with clear performance tracking."
}, {
  icon: <FaCheckCircle />,
  title: "Doubt Support",
  text: "Personal attention so students never feel stuck."
}, {
  icon: <FaBullseye />,
  title: "Result Focused",
  text: "Preparation designed around boards, JEE, and NEET goals."
}, {
  icon: <FaGraduationCap />,
  title: "Strong Foundation",
  text: "Concept building from school level to competitive exams."
}];
const approach = ["Concept clarity before shortcuts", "Weekly tests with performance review", "Personal doubt support and mentoring", "Exam-focused revision and practice"];
export default function AboutUs() {
  const content = useContent("AboutUs");
  return <main className="about-page">
      <section className="about-hero">
        <div className="about-hero-overlay" aria-hidden="true" />
        <motion.div className="about-hero-content" initial={{
        opacity: 0,
        y: 40
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.7
      }}>
          <span className="about-label">{content("text_1", " About Our Institute ")}</span>
          <h1>{content("text_2", " About ")}<span>{content("text_3", " BKG CLASSES ")}</span></h1>
          <p>{content("text_4", " Shaping confident, disciplined, and future-ready students since 2002. ")}</p>
        </motion.div>
      </section>

      <section className="about-intro">
        <motion.div className="about-intro-text" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport}>
          <span className="about-label">{content("text_5", " Welcome ")}</span>
          <h2>{content("text_6", " Trusted coaching for school exams, JEE, and NEET. ")}</h2>
          <p>{content("text_7", " BKG CLASSES is one of the most trusted coaching institutes in Khargone. We help students build strong concepts, disciplined study habits, and the confidence needed to perform in exams. ")}</p>
          <p>{content("text_8", " Our teaching approach combines clear classroom learning, smart study material, regular tests, and personal guidance for every student. ")}</p>
          <div className="about-trust-list">
            {content("list_9", ["Concept clarity before shortcuts", "Weekly tests with performance review", "Personal doubt support and mentoring", "Exam-focused revision and practice"]).map(item => <span key={item}>
                <FaCheckCircle /> {item}
              </span>)}
          </div>
        </motion.div>

        <motion.div className="about-intro-media" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
        delay: 0.12
      }}>
          <img src={content("image_10", "/assets/coaching.png")} alt={content("text_11", "Students learning at BKG CLASSES")} />
          <div className="intro-media-badge">
            <strong>{content("text_12", " 25+ ")}</strong>
            <span>{content("text_13", " Years of Excellence ")}</span>
          </div>
        </motion.div>
      </section>

      <section className="about-stats" aria-label="BKG CLASSES achievements">
        <div className="about-stats-grid">
          {content("list_14", [{
          icon: <FaClock />,
          number: "25+",
          label: "Years Experience"
        }, {
          icon: <FaUsers />,
          number: "5000+",
          label: "Students Mentored"
        }, {
          icon: <FaAward />,
          number: "95%",
          label: "Success Rate"
        }, {
          icon: <FaGraduationCap />,
          number: "50+",
          label: "Top Rankers"
        }]).map((item, index) => <motion.div className="about-stat-card" key={item.label} variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
          delay: index * 0.08
        }}>
              <div className="about-stat-icon">{item.icon}</div>
              <h3>{item.number}</h3>
              <p>{item.label}</p>
            </motion.div>)}
        </div>
      </section>

      <section className="mission-vision">
        <motion.div className="mv-card" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport}>
          <FaBullseye />
          <h3>{content("text_15", " Our Mission ")}</h3>
          <p>{content("text_16", " To provide high-quality education that builds concepts, confidence, discipline, and exam readiness in every student. ")}</p>
        </motion.div>

        <motion.div className="mv-card featured" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
        delay: 0.1
      }}>
          <FaEye />
          <h3>{content("text_17", " Our Vision ")}</h3>
          <p>{content("text_18", " To become the most trusted institute for school and competitive exam preparation by delivering consistent student success. ")}</p>
        </motion.div>
      </section>

      <section className="about-why">
        <span className="about-label">{content("text_19", " Why Students Choose Us ")}</span>
        <h2>{content("text_20", " Professional guidance with personal attention. ")}</h2>

        <div className="about-why-grid">
          {content("list_21", [{
          icon: <FaUsers />,
          title: "Expert Faculty",
          text: "Experienced teachers who explain concepts with clarity."
        }, {
          icon: <FaBookOpen />,
          title: "Structured Material",
          text: "Updated notes, assignments, and exam-focused practice."
        }, {
          icon: <FaChartLine />,
          title: "Regular Analysis",
          text: "Frequent tests with clear performance tracking."
        }, {
          icon: <FaCheckCircle />,
          title: "Doubt Support",
          text: "Personal attention so students never feel stuck."
        }, {
          icon: <FaBullseye />,
          title: "Result Focused",
          text: "Preparation designed around boards, JEE, and NEET goals."
        }, {
          icon: <FaGraduationCap />,
          title: "Strong Foundation",
          text: "Concept building from school level to competitive exams."
        }]).map((item, index) => <motion.div className="about-why-card" key={item.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
          delay: index * 0.06
        }}>
              <div className="about-why-icon">{item.icon}</div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </motion.div>)}
        </div>
      </section>

      <section className="about-approach">
        <div className="about-approach-inner">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport}>
            <span className="about-label">{content("text_22", " Our Approach ")}</span>
            <h2>{content("text_23", " Simple process. Strong results. ")}</h2>
          </motion.div>

          <div className="approach-steps">
            {content("list_24", ["Learn", "Practice", "Test", "Improve"]).map((step, index) => <motion.div className="approach-step" key={step} variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
            delay: index * 0.08
          }}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{step}</h3>
                <p>{approach[index]}</p>
              </motion.div>)}
          </div>
        </div>
      </section>

      <section className="founder-section">
        <div className="founder-container">
          <motion.div className="founder-img" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport}>
            <img src={content("image_25", "/assets/founder.jpg")} alt={content("text_26", "Founder of BKG CLASSES")} />
          </motion.div>

          <motion.div className="founder-text" variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
          delay: 0.1
        }}>
            <span className="about-label">{content("text_27", " Founder Message ")}</span>
            <FaQuoteLeft className="founder-quote" />
            <p>{content("text_28", " At BKG CLASSES, we believe every student has potential. Our role is to guide them with the right strategy, discipline, and quality education so they can move toward success with confidence. ")}</p>
            <h3>{content("text_29", " Mr. Hariom Gupta ")}</h3>
            <span className="founder-role">{content("text_30", " Founder, BKG CLASSES ")}</span>
          </motion.div>
        </div>
      </section>
    </main>;
}
