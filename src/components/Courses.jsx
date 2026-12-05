import { useContent } from "../content/ContentProvider";
import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import { motion } from "framer-motion";
import { FaBook, FaCheckCircle, FaClock, FaGraduationCap, FaLayerGroup, FaPhoneAlt } from "react-icons/fa";
import "../styles/Courses.css";
import { TalentBanner } from './TalentCta';
const fadeUp = {
  hidden: {
    opacity: 0,
    y: 26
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
const highlights = [{
  icon: <FaClock />,
  title: "Regular Schedule",
  text: "Structured classes and revision slots."
}, {
  icon: <FaLayerGroup />,
  title: "Updated Material",
  text: "Notes and worksheets aligned with exams."
}, {
  icon: <FaGraduationCap />,
  title: "Mentor Support",
  text: "Personal guidance for better consistency."
}];
export default function Courses() {
  const content = useContent("Courses");
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState('loading');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    api.get('/public/courses', {
      signal: controller.signal
    }).then(({
      data
    }) => {
      if (controller.signal.aborted) return;
      setCourses(data.data.items.map(course => ({
        id: course._id,
        title: course.name,
        desc: course.description,
        classes: course.eligibility || 'Contact us for eligibility',
        points: [course.duration, course.fees > 0 ? `Fees: INR ${course.fees.toLocaleString('en-IN')}` : null].filter(Boolean),
        icon: <FaBook />,
        badge: 'BKG Classes'
      })));
      setStatus('ready');
    }).catch(() => {
      if (!controller.signal.aborted) setStatus('error');
    });
    return () => controller.abort();
  }, [reload]);
  return <main className="courses-page">
      <TalentBanner/>
      <section className="courses-hero">
        <motion.div className="courses-hero-content" initial={{
        opacity: 0,
        y: 36
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.7
      }}>
          <span className="courses-label">{content("text_1", " Courses at BKG Classes ")}</span>
          <h1>{content("text_2", " Choose the right course for your success. ")}</h1>
          <p>{content("text_3", " Professional coaching for school exams, JEE, NEET, and foundation learning. ")}</p>
        </motion.div>
      </section>

      <section className="courses-section">
        <div className="courses-section-header">
          <span className="courses-label">{content("text_4", " Our Programs ")}</span>
          <h2>{content("text_5", " Focused preparation for every stage. ")}</h2>
          <p>{content("text_6", " Each course is designed with clear lectures, practice sheets, tests, and doubt support. ")}</p>
        </div>

        {status === 'loading' && <p role="status">{content("text_7", " Loading courses... ")}</p>}
        {status === 'error' && <div role="alert"><p>{content("text_8", " Courses are temporarily unavailable. Please try again or call our admissions office. ")}</p><button type="button" className="course-btn" onClick={() => setReload(value => value + 1)}>{content("text_9", " Try again ")}</button></div>}
        {status === 'ready' && !courses.length && <p>{content("text_10", " Course details will be published soon. Please contact us for current programs. ")}</p>}
        <div className="courses-grid" aria-busy={status === 'loading'}>
          {(status === 'ready' ? courses : []).map((course, index) => <motion.article className="course-card" key={course.id} variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
          delay: index * 0.08
        }}>
              <div className="course-card-top">
                <div className="course-icon">{course.icon}</div>
                <span>{course.badge}</span>
              </div>

              <h3>{course.title}</h3>
              <p className="course-classes">{course.classes}</p>
              <p className="course-desc">{course.desc}</p>

              <ul>
                {course.points.map(point => <li key={point}>
                    <FaCheckCircle /> {point}
                  </li>)}
              </ul>

             <a href={`${content("whatsapp", "https://wa.me/919826763101")}?text=${encodeURIComponent("Hello, I want to enquire about " + course.title)}`} target="_blank" rel="noopener noreferrer" className="course-btn">{content("text_11", " Enroll Now ")}</a>
            </motion.article>)}
        </div>
      </section>

      <section className="courses-highlights">
        {content("list_12", [{
        icon: <FaClock />,
        title: "Regular Schedule",
        text: "Structured classes and revision slots."
      }, {
        icon: <FaLayerGroup />,
        title: "Updated Material",
        text: "Notes and worksheets aligned with exams."
      }, {
        icon: <FaGraduationCap />,
        title: "Mentor Support",
        text: "Personal guidance for better consistency."
      }]).map((item, index) => <motion.div className="course-highlight-card" key={item.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={viewport} transition={{
        delay: index * 0.08
      }}>
            <div>{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </motion.div>)}
      </section>

      <section className="courses-cta">
        <div>
          <span className="courses-label">{content("text_13", " Admission Open ")}</span>
          <h2>{content("text_14", " Start your journey with BKG Classes. ")}</h2>
          <p>{content("text_15", " Talk to our team and select the best course for your goal. ")}</p>
        </div>
        <a href={content("url_16", "tel:+919826763101")} className="courses-cta-btn">
  <FaPhoneAlt />{content("text_17", " Call Us ")}</a>
      </section>
    </main>;
}
