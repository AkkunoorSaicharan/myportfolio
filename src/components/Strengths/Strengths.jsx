import { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import './Strengths.css';

export default function Strengths() {
  const { portfolio } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = useState('01');

  return (
    <section id="strengths" className="section strengths">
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
            <span>05 / Core Strengths</span>
          </div>
          <h2 className="section-title">How I approach code, debugging, and growth.</h2>
        </motion.div>

        <div className="strengths-list">
          {portfolio.strengths.map((item, idx) => {
            const isOpen = activeId === item.id;
            return (
              <motion.div
                key={item.id}
                className={`strength-item ${isOpen ? 'is-open' : ''}`}
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.45,
                  delay: shouldReduceMotion ? 0 : idx * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <button
                  type="button"
                  className="strength-item__trigger"
                  aria-expanded={isOpen}
                  onClick={() => setActiveId(isOpen ? null : item.id)}
                >
                  <div className="strength-item__left">
                    <span className="strength-item__num">{item.id}</span>
                    <span className="strength-item__title">{item.title}</span>
                  </div>
                  <span className="strength-item__icon" aria-hidden="true">
                    {isOpen ? <Minus size={18} /> : <Plus size={18} />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="strength-item__content"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <p className="strength-item__detail">{item.detail}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
