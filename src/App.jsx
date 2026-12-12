import { useState, useCallback } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MotionConfig, AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { PortfolioProvider } from './context/PortfolioContext';
import PageLoader from './components/PageLoader/PageLoader';
import CursorFollower from './components/CursorFollower/CursorFollower';
import ScrollProgress from './components/ScrollProgress/ScrollProgress';
import Navbar from './components/Navbar/Navbar';
import Hero from './components/Hero/Hero';
import About from './components/About/About';
import Skills from './components/Skills/Skills';
import Projects from './components/Projects/Projects';
import Education from './components/Education/Education';
import Strengths from './components/Strengths/Strengths';
import Contact from './components/Contact/Contact';
import Footer from './components/Footer/Footer';
import ResumePage from './pages/ResumePage';
import AdminPage from './pages/AdminPage';

function HomePage() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.01 : 0.3 }}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Strengths />
        <Contact />
      </main>
      <Footer />
    </motion.div>
  );
}

export default function App() {
  const [loaded, setLoaded] = useState(false);
  const location = useLocation();
  const handleLoaderComplete = useCallback(() => setLoaded(true), []);
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <PortfolioProvider>
      <MotionConfig reducedMotion="user">
        {!isAdminRoute && <ScrollProgress />}
        {!isAdminRoute && <CursorFollower />}
        {!isAdminRoute && !loaded && <PageLoader onComplete={handleLoaderComplete} />}

        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </AnimatePresence>
      </MotionConfig>
    </PortfolioProvider>
  );
}
