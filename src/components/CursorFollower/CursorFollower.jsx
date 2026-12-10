import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';
import './CursorFollower.css';

export default function CursorFollower() {
  const shouldReduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);

  const smoothX = useSpring(cursorX, { stiffness: 380, damping: 32, mass: 0.4 });
  const smoothY = useSpring(cursorY, { stiffness: 380, damping: 32, mass: 0.4 });

  useEffect(() => {
    if (shouldReduceMotion) return;

    const mediaQuery = window.matchMedia('(pointer: fine) and (min-width: 1024px)');
    const updateMatch = () => setEnabled(mediaQuery.matches);
    updateMatch();
    mediaQuery.addEventListener('change', updateMatch);

    return () => mediaQuery.removeEventListener('change', updateMatch);
  }, [shouldReduceMotion]);

  useEffect(() => {
    if (!enabled) return;

    const handleMove = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      if (!isVisible) setIsVisible(true);

      const target = e.target;
      const interactiveEl = target?.closest?.('a, button, input, textarea, [data-cursor="active"]');
      setIsInteractive(Boolean(interactiveEl));
    };

    const handleLeave = () => setIsVisible(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [enabled, cursorX, cursorY, isVisible]);

  if (!enabled) return null;

  return (
    <motion.div
      className={`cursor-follower ${isInteractive ? 'is-interactive' : ''}`}
      style={{
        x: smoothX,
        y: smoothY,
        opacity: isVisible ? 1 : 0,
      }}
      aria-hidden="true"
    >
      <span className="cursor-follower__ring" />
      <span className="cursor-follower__dot" />
    </motion.div>
  );
}
