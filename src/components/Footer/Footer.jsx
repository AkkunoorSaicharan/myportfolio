import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Mail, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import CornerAccents from '../CornerAccents/CornerAccents';
import './Footer.css';

export default function Footer() {
  const { portfolio } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <CornerAccents theme="dark" labels={['END', 'SAICHARAN', 'FE', `${currentYear}`]} />

      <div className="container footer__container">
        <motion.div
          className="footer__top"
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="footer__brand">
            <span className="footer__logo">
              {portfolio.brand.slice(0, -1)}
              <span className="footer__dot">.</span>
            </span>
            <p className="footer__role">{portfolio.role}.</p>
          </div>

          <div className="footer__socials" aria-label="Social Media Links">
            <a
              href={portfolio.socials.linkedin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link"
              aria-label={`LinkedIn profile: ${portfolio.socials.linkedin.handle}`}
            >
              <Linkedin size={17} aria-hidden="true" />
              <span>LinkedIn</span>
            </a>

            <a
              href={portfolio.socials.github.url}
              target="_blank"
              rel="noopener noreferrer"
              className="footer__social-link"
              aria-label={`GitHub profile: ${portfolio.socials.github.handle}`}
            >
              <Github size={17} aria-hidden="true" />
              <span>GitHub</span>
            </a>

            <a
              href={`mailto:${portfolio.email}`}
              className="footer__social-link"
              aria-label={`Send email to ${portfolio.fullName}`}
            >
              <Mail size={17} aria-hidden="true" />
              <span>Email</span>
            </a>
          </div>

          <motion.button
            type="button"
            className="footer__top-btn"
            onClick={scrollToTop}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.96 }}
            aria-label="Back to top"
          >
            <span>Back to top</span>
            <ArrowUp size={16} aria-hidden="true" />
          </motion.button>
        </motion.div>

        <div className="footer__bottom">
          <span>
            &copy; {currentYear} {portfolio.fullName}. All rights reserved.
          </span>
          <div className="footer__bottom-right">
            <span>{portfolio.location}</span>
            <Link to="/admin" className="footer__admin-link">
              <Shield size={13} aria-hidden="true" />
              <span>Admin Panel</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
