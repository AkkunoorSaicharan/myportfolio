import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import CornerAccents from '../CornerAccents/CornerAccents';
import './Skills.css';

export default function Skills() {
  const { portfolio } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [hoveredSkill, setHoveredSkill] = useState(null);

  return (
    <section id="skills" className="section skills">
      <CornerAccents theme="light" labels={['SEC-02', 'SKILLS', 'CORE', 'TOOLS']} />

      <div className="container">
        <motion.div
          className="section-header"
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="section-kicker">
            <span className="section-kicker__dot" />
            <span>02 / Technical Skills</span>
          </div>
          <h2 className="section-title">
            Core technologies and web fundamentals I build with.
          </h2>
        </motion.div>

        <div className="skills__layout">
          {/* Primary Proficiencies with Animated Indicators */}
          <div className="skills__primary">
            <div className="skills__group-header">
              <span className="skills__group-label">Languages &amp; Frameworks</span>
              <span className="skills__group-count">
                {String(portfolio.skills.coreProficiencies.length).padStart(2, '0')} Core
              </span>
            </div>

            <div className="skills__list">
              {portfolio.skills.coreProficiencies.map((skill, idx) => {
                const isHovered = hoveredSkill === skill.name;
                return (
                  <motion.article
                    key={skill.name}
                    className={`skill-row ${isHovered ? 'is-hovered' : ''}`}
                    initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.5,
                      delay: shouldReduceMotion ? 0 : idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    onMouseEnter={() => setHoveredSkill(skill.name)}
                    onMouseLeave={() => setHoveredSkill(null)}
                  >
                    <div className="skill-row__top">
                      <div className="skill-row__title-wrap">
                        <span className="skill-row__index">0{idx + 1}</span>
                        <h3 className="skill-row__name">{skill.name}</h3>
                      </div>

                      <div className="skill-row__level-wrap">
                        <span
                          className={`skill-row__level ${
                            skill.level === 'Advanced'
                              ? 'skill-row__level--advanced'
                              : 'skill-row__level--intermediate'
                          }`}
                        >
                          {skill.level}
                        </span>
                      </div>
                    </div>

                    <p className="skill-row__note">{skill.note}</p>

                    <div
                      className="skill-row__meter"
                      role="progressbar"
                      aria-valuenow={skill.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${skill.name} proficiency: ${skill.level}`}
                    >
                      <motion.div
                        className="skill-row__meter-fill"
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: skill.percent / 100 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{
                          duration: shouldReduceMotion ? 0.01 : 0.85,
                          delay: shouldReduceMotion ? 0 : 0.15 + idx * 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>

          {/* Capabilities & Tools */}
          <div className="skills__secondary">
            <div className="skills__group-header">
              <span className="skills__group-label">Capabilities &amp; Workflow Tools</span>
              <span className="skills__group-count">
                {String(portfolio.skills.capabilitiesAndTools.length).padStart(2, '0')} Items
              </span>
            </div>

            <div className="skills__tools-grid">
              {portfolio.skills.capabilitiesAndTools.map((tool, idx) => (
                <motion.div
                  key={tool.name}
                  className="tool-tile"
                  initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={shouldReduceMotion ? undefined : { y: -3 }}
                >
                  <div className="tool-tile__top">
                    <span className="tool-tile__category">{tool.category}</span>
                    <ArrowUpRight size={15} className="tool-tile__arrow" aria-hidden="true" />
                  </div>
                  <h3 className="tool-tile__name">{tool.name}</h3>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
