import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import CornerAccents from '../CornerAccents/CornerAccents';
import './About.css';

export default function About() {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 24 },
    visible: (delay = 0) => ({
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <section id="about" className="section about">
      <CornerAccents theme="light" labels={['SEC-01', 'ABOUT', 'ECE-26', 'WEB']} />

      <div className="container">
        <motion.div
          className="section-header"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={fadeUp}
        >
          <div className="section-kicker">
            <span className="section-kicker__dot" />
            <span>01 / About Me</span>
          </div>
          <h2 className="section-title">
            Engineering foundations meet modern frontend craft.
          </h2>
        </motion.div>

        <div className="about__grid">
          <motion.div
            className="about__lead-col"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            custom={0.08}
            variants={fadeUp}
          >
            <p className="about__statement">{PORTFOLIO_DATA.about.summary}</p>

            <div className="about__callout">
              <span className="about__callout-label">Approach</span>
              <p className="about__callout-text">
                Writing semantic HTML, structured CSS, and modular React components with careful
                attention to responsiveness, usability, and edge-case validation.
              </p>
            </div>
          </motion.div>

          <motion.div
            className="about__facts-col"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            custom={0.18}
            variants={fadeUp}
          >
            <div className="about__facts-table">
              {PORTFOLIO_DATA.about.facts.map((fact, idx) => (
                <motion.div
                  key={fact.label}
                  className="about__fact-row"
                  initial={{ opacity: 0, x: shouldReduceMotion ? 0 : 12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: 0.12 + idx * 0.06 }}
                >
                  <span className="about__fact-key">{fact.label}</span>
                  <span className="about__fact-value">{fact.value}</span>
                </motion.div>
              ))}
            </div>

            <a
              href="#contact"
              className="about__connect-link"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <span>Let&apos;s discuss an opportunity</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
