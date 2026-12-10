import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Download, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PORTFOLIO_DATA } from '../../data/portfolioData';
import { downloadResumePdf } from '../../utils/generateResumePdf';
import CornerAccents from '../CornerAccents/CornerAccents';
import portraitImg from '../../assets/saicharan-portrait.jpg';
import './Hero.css';

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.09,
        delayChildren: shouldReduceMotion ? 0 : 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const handleExploreClick = () => {
    const el = document.getElementById('projects');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="home" className="hero">
      <CornerAccents theme="light" labels={['18.67°N', '78.09°E', 'UI/UX', 'FE-26']} />

      {/* Subtle architectural background grid */}
      <div className="hero__grid-bg" aria-hidden="true" />

      <div className="container hero__container">
        <motion.div
          className="hero__layout"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Left Editorial Column */}
          <div className="hero__content">
            <motion.div className="hero__meta-row" variants={itemVariants}>
              <span className="hero__status-badge">
                <motion.span
                  className="hero__status-dot"
                  animate={shouldReduceMotion ? undefined : { opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                />
                {PORTFOLIO_DATA.status}
              </span>

              <span className="hero__location">
                <MapPin size={14} aria-hidden="true" />
                <span>{PORTFOLIO_DATA.location}</span>
              </span>
            </motion.div>

            <motion.h1 className="hero__heading" variants={itemVariants}>
              <span className="hero__heading-line">{PORTFOLIO_DATA.hero.headingLine1}</span>
              <span className="hero__heading-line hero__heading-line--accent">
                I build <span className="hero__highlight">digital experiences</span> for the web.
              </span>
            </motion.h1>

            <motion.p className="hero__supporting" variants={itemVariants}>
              {PORTFOLIO_DATA.hero.supportingText}
            </motion.p>

            <motion.div className="hero__cta-group" variants={itemVariants}>
              <motion.button
                type="button"
                className="btn btn--accent"
                onClick={handleExploreClick}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <span>Explore My Work</span>
                <ArrowDownRight size={17} aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                className="btn btn--primary"
                onClick={downloadResumePdf}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Download size={16} aria-hidden="true" />
                <span>Download Resume</span>
              </motion.button>

              <Link to="/resume" className="hero__resume-link">
                Preview Resume
              </Link>
            </motion.div>
          </div>

          {/* Right Editorial Portrait & Developer Composition */}
          <motion.aside
            className="hero__composition"
            variants={itemVariants}
            aria-label="Akkunoor Saicharan Portrait and Developer Overview"
          >
            <div className="hero__portrait-frame">
              <div className="hero__portrait-header">
                <span className="hero__portrait-tag">PORTRAIT // AKKUNOOR SAICHARAN</span>
                <span className="hero__portrait-index">INDEX 01</span>
              </div>

              <div className="hero__portrait-media">
                <motion.img
                  src={portraitImg}
                  alt="Akkunoor Saicharan — Frontend Developer working on a laptop"
                  className="hero__portrait-img"
                  initial={{ scale: shouldReduceMotion ? 1 : 1.06, opacity: 0.85 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />
                <span className="hero__frame-corner hero__frame-corner--tl" aria-hidden="true" />
                <span className="hero__frame-corner hero__frame-corner--br" aria-hidden="true" />
              </div>

              <div className="hero__spec-footer">
                <div className="hero__metric">
                  <span className="hero__metric-num">04</span>
                  <span className="hero__metric-label">Core Web Techs</span>
                </div>
                <div className="hero__metric">
                  <span className="hero__metric-num">2026</span>
                  <span className="hero__metric-label">B.Tech ECE Grad</span>
                </div>
                <div className="hero__metric">
                  <span className="hero__metric-num">100%</span>
                  <span className="hero__metric-label">Responsive Focus</span>
                </div>
              </div>
            </div>

            {/* Subtle rotating geometric stamp */}
            <motion.div
              className="hero__stamp"
              animate={shouldReduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 100 100" width="84" height="84">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                <line x1="50" y1="12" x2="50" y2="88" stroke="currentColor" strokeWidth="0.75" />
                <line x1="12" y1="50" x2="88" y2="50" stroke="currentColor" strokeWidth="0.75" />
                <circle cx="50" cy="50" r="5" fill="#FF5A1F" />
              </svg>
            </motion.div>
          </motion.aside>
        </motion.div>

        {/* Bottom Editorial Strip */}
        <motion.div
          className="hero__bottom-strip"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <span>SCROLL TO EXPLORE PORTFOLIO</span>
          <span className="hero__strip-line" />
          <span>HTML5 • CSS3 • JAVASCRIPT • REACT.JS</span>
        </motion.div>
      </div>
    </section>
  );
}
