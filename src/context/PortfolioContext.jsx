import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { PORTFOLIO_DATA } from '../data/portfolioData';
import { apiRequest } from '../services/api';

function normalizePortfolio(raw) {
  const base = PORTFOLIO_DATA;
  const projects = Array.isArray(raw?.projects) && raw.projects.length > 0
    ? raw.projects
    : raw?.featuredProject
      ? [{ ...raw.featuredProject, useInteractiveDemo: true }]
      : [{ ...base.featuredProject, useInteractiveDemo: true }];

  return {
    ...base,
    ...raw,
    socials: {
      linkedin: { ...base.socials.linkedin, ...(raw?.socials?.linkedin || {}) },
      github: { ...base.socials.github, ...(raw?.socials?.github || {}) },
    },
    hero: { ...base.hero, ...(raw?.hero || {}) },
    about: {
      ...base.about,
      approach:
        raw?.about?.approach ??
        'Writing semantic HTML, structured CSS, and modular React components with careful attention to responsiveness, usability, and edge-case validation.',
      ...(raw?.about || {}),
    },
    skills: {
      coreProficiencies: raw?.skills?.coreProficiencies || base.skills.coreProficiencies,
      capabilitiesAndTools: raw?.skills?.capabilitiesAndTools || base.skills.capabilitiesAndTools,
    },
    projects,
    featuredProject: projects[0] || base.featuredProject,
    education: Array.isArray(raw?.education) ? raw.education : base.education,
    strengths: Array.isArray(raw?.strengths) ? raw.strengths : base.strengths,
  };
}

const PortfolioContext = createContext(null);

export function PortfolioProvider({ children }) {
  const [portfolio, setPortfolio] = useState(() => normalizePortfolio(PORTFOLIO_DATA));
  const [source, setSource] = useState('static');
  const [loading, setLoading] = useState(true);

  const refreshPortfolio = useCallback(async () => {
    try {
      const res = await apiRequest('/api/portfolio');
      if (res?.portfolio) {
        setPortfolio(normalizePortfolio(res.portfolio));
        setSource(res.source || 'mongodb');
      }
    } catch {
      // Keep static fallback cleanly when backend/DB is offline
      setSource('static');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortfolio();
  }, [refreshPortfolio]);

  const updatePortfolioState = useCallback((nextPortfolio) => {
    setPortfolio(normalizePortfolio(nextPortfolio));
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        portfolio,
        source,
        loading,
        refreshPortfolio,
        setPortfolio: updatePortfolioState,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    return {
      portfolio: normalizePortfolio(PORTFOLIO_DATA),
      source: 'static',
      loading: false,
      refreshPortfolio: async () => {},
      setPortfolio: () => {},
    };
  }
  return ctx;
}
