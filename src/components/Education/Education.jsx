import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { GraduationCap } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import CornerAccents from '../CornerAccents/CornerAccents';
import './Education.css';

export default function Education() {
  const { portfolio } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const timelineRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 75%', 'end 65%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="education" className="section education">
      <CornerAccents theme="light" labels={['SEC-04', 'EDU', '2019', '2026']} />

      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="section-kicker">
            <span className="section-kicker__dot" />
            <span>04 / Education</span>
          </div>
          <h2 className="section-title">Academic background and engineering journey.</h2>
        </motion.div>

        <div className="timeline" ref={timelineRef}>
          <div className="timeline__track" aria-hidden="true">
            <motion.div
              className="timeline__progress"
              style={{ scaleY: shouldReduceMotion ? 1 : lineScaleY }}
            />
          </div>

          <div className="timeline__items">
            {portfolio.education.map((item, idx) => (
              <motion.article
                key={item.degree}
                className="timeline-item"
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{
                  duration: 0.55,
                  delay: shouldReduceMotion ? 0 : idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <div className="timeline-item__marker" aria-hidden="true">
                  <span className="timeline-item__dot" />
                </div>

                <div className="timeline-item__year">
                  <span>{item.period}</span>
                </div>

                <div className="timeline-item__card">
                  <div className="timeline-item__top">
                    <span className="timeline-item__icon" aria-hidden="true">
                      <GraduationCap size={17} />
                    </span>
                    <span className="timeline-item__score">{item.score}</span>
                  </div>

                  <h3 className="timeline-item__degree">{item.degree}</h3>
                  <p className="timeline-item__institution">{item.institution}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
