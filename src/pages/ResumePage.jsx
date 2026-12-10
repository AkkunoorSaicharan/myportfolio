import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Download, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { downloadResumePdf } from '../utils/generateResumePdf';
import './ResumePage.css';

export default function ResumePage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="resume-page"
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: shouldReduceMotion ? 0 : -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="container resume-page__toolbar no-print">
        <Link to="/" className="btn btn--outline">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>

        <div className="resume-page__toolbar-actions">
          <button type="button" className="btn btn--outline" onClick={() => window.print()}>
            <Printer size={16} aria-hidden="true" />
            <span>Print</span>
          </button>
          <button type="button" className="btn btn--accent" onClick={downloadResumePdf}>
            <Download size={16} aria-hidden="true" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      <article className="container resume-sheet" aria-label="Akkunoor Saicharan Resume">
        <header className="resume-sheet__header">
          <div>
            <h1 className="resume-sheet__name">{PORTFOLIO_DATA.fullName}</h1>
            <p className="resume-sheet__role">{PORTFOLIO_DATA.status}</p>
          </div>

          <div className="resume-sheet__contact">
            <span>{PORTFOLIO_DATA.location}</span>
            <a href={`mailto:${PORTFOLIO_DATA.email}`}>{PORTFOLIO_DATA.email}</a>
            <a href={`tel:${PORTFOLIO_DATA.phone.replace(/\s+/g, '')}`}>{PORTFOLIO_DATA.phone}</a>
            <span>
              LinkedIn: {PORTFOLIO_DATA.socials.linkedin.handle} • GitHub:{' '}
              {PORTFOLIO_DATA.socials.github.handle}
            </span>
          </div>
        </header>

        <section className="resume-sheet__section">
          <h2>Profile Summary</h2>
          <p>{PORTFOLIO_DATA.about.summary}</p>
        </section>

        <section className="resume-sheet__section">
          <h2>Technical Skills</h2>
          <div className="resume-sheet__skills">
            {PORTFOLIO_DATA.skills.coreProficiencies.map((skill) => (
              <div key={skill.name} className="resume-sheet__skill-pill">
                <strong>{skill.name}</strong>
                <span>{skill.level}</span>
              </div>
            ))}
          </div>
          <p className="resume-sheet__tools">
            <strong>Tools &amp; Concepts:</strong>{' '}
            {PORTFOLIO_DATA.skills.capabilitiesAndTools.map((item) => item.name).join(' • ')}
          </p>
        </section>

        <section className="resume-sheet__section">
          <h2>Featured Project</h2>
          <div className="resume-sheet__project-head">
            <h3>{PORTFOLIO_DATA.featuredProject.title}</h3>
            <span>{PORTFOLIO_DATA.featuredProject.technologies.join(' • ')}</span>
          </div>
          <ul className="resume-sheet__list">
            {PORTFOLIO_DATA.featuredProject.highlights.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="resume-sheet__section">
          <h2>Education</h2>
          <div className="resume-sheet__edu">
            {PORTFOLIO_DATA.education.map((edu) => (
              <div key={edu.degree} className="resume-sheet__edu-row">
                <div>
                  <h3>{edu.degree}</h3>
                  <p>{edu.institution}</p>
                </div>
                <div className="resume-sheet__edu-meta">
                  <strong>{edu.period}</strong>
                  <span>{edu.score}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="resume-sheet__section">
          <h2>Core Strengths</h2>
          <ul className="resume-sheet__list">
            {PORTFOLIO_DATA.strengths.map((strength) => (
              <li key={strength.id}>{strength.title}</li>
            ))}
          </ul>
        </section>
      </article>
    </motion.div>
  );
}
