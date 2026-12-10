import { motion, useReducedMotion } from 'framer-motion';
import './CornerAccents.css';

/**
 * Subtle editorial registration marks anchored to the four corners of a section.
 * Uses transform & opacity only to remain performant and non-distracting.
 */
export default function CornerAccents({ theme = 'light', labels = ['00', '01', '02', '03'] }) {
  const shouldReduceMotion = useReducedMotion();

  const spinTransition = shouldReduceMotion
    ? undefined
    : { duration: 18, repeat: Infinity, ease: 'linear' };

  const pulseTransition = shouldReduceMotion
    ? undefined
    : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' };

  return (
    <div className={`corner-accents corner-accents--${theme}`} aria-hidden="true">
      {/* Top Left: Animated L-bracket + rotating crosshair */}
      <motion.div
        className="corner-mark corner-mark--tl"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="corner-mark__bracket corner-mark__bracket--tl" />
        <motion.span
          className="corner-mark__cross"
          animate={shouldReduceMotion ? undefined : { rotate: 360 }}
          transition={spinTransition}
        />
        <span className="corner-mark__code">{labels[0]}</span>
      </motion.div>

      {/* Top Right: Pulsing registration dot + sliding hairline */}
      <motion.div
        className="corner-mark corner-mark--tr"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="corner-mark__code">{labels[1]}</span>
        <motion.span
          className="corner-mark__tick"
          animate={shouldReduceMotion ? undefined : { scaleX: [0.45, 1, 0.45] }}
          transition={pulseTransition}
        />
        <motion.span
          className="corner-mark__dot"
          animate={shouldReduceMotion ? undefined : { opacity: [0.4, 1, 0.4], scale: [0.9, 1.15, 0.9] }}
          transition={pulseTransition}
        />
        <span className="corner-mark__bracket corner-mark__bracket--tr" />
      </motion.div>

      {/* Bottom Left: Geometric dual ticks + bracket */}
      <motion.div
        className="corner-mark corner-mark--bl"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="corner-mark__bracket corner-mark__bracket--bl" />
        <motion.span
          className="corner-mark__diamond"
          animate={shouldReduceMotion ? undefined : { rotate: [45, 135, 45] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />
        <span className="corner-mark__code">{labels[2]}</span>
      </motion.div>

      {/* Bottom Right: Animated L-bracket + coordinate mark */}
      <motion.div
        className="corner-mark corner-mark--br"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="corner-mark__code">{labels[3]}</span>
        <motion.span
          className="corner-mark__bar"
          animate={shouldReduceMotion ? undefined : { opacity: [0.35, 0.9, 0.35] }}
          transition={pulseTransition}
        />
        <span className="corner-mark__bracket corner-mark__bracket--br" />
      </motion.div>
    </div>
  );
}
