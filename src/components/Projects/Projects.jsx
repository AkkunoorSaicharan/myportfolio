import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Play,
  Github,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  X,
  HardDrive,
  ExternalLink,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import CornerAccents from '../CornerAccents/CornerAccents';
import './Projects.css';

const STORAGE_KEY = 'saicharan_expense_tracker_demo_v1';

const DEFAULT_TRANSACTIONS = [
  { id: 1, title: 'Monthly Allowance', amount: 12000, type: 'income' },
  { id: 2, title: 'Frontend Course Books', amount: 1450, type: 'expense' },
  { id: 3, title: 'Freelance UI Task', amount: 4500, type: 'income' },
  { id: 4, title: 'Internet & Hosting', amount: 999, type: 'expense' },
];

function ExpenseTrackerMockup({ isExpanded = false }) {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to default data if storage unavailable
    }
    return DEFAULT_TRANSACTIONS;
  });

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericAmount = Number(amount);

    if (!trimmedTitle) {
      setError('Please enter a transaction description.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }

    const newItem = {
      id: Date.now(),
      title: trimmedTitle,
      amount: numericAmount,
      type,
    };

    setTransactions((prev) => [newItem, ...prev]);
    setTitle('');
    setAmount('');
    setError('');
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleReset = () => {
    setTransactions(DEFAULT_TRANSACTIONS);
    setError('');
  };

  const formatINR = (val) => `₹${val.toLocaleString('en-IN')}`;

  return (
    <div className={`browser-mockup ${isExpanded ? 'browser-mockup--expanded' : ''}`}>
      {/* Browser Chrome */}
      <div className="browser-mockup__chrome">
        <div className="browser-mockup__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="browser-mockup__address">
          <HardDrive size={12} aria-hidden="true" />
          <span>local://personal-expense-tracker • Local Storage Active</span>
        </div>
        <button
          type="button"
          className="browser-mockup__reset"
          onClick={handleReset}
          title="Reset sample transactions"
          aria-label="Reset sample transactions"
        >
          <RotateCcw size={13} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* App Viewport */}
      <div className="tracker-app">
        <div className="tracker-app__summary">
          <div className="tracker-stat tracker-stat--balance">
            <span className="tracker-stat__label">Remaining Balance</span>
            <strong className="tracker-stat__value">{formatINR(balance)}</strong>
          </div>
          <div className="tracker-stat">
            <span className="tracker-stat__label">Total Income</span>
            <strong className="tracker-stat__value tracker-stat__value--income">
              +{formatINR(totalIncome)}
            </strong>
          </div>
          <div className="tracker-stat">
            <span className="tracker-stat__label">Total Expense</span>
            <strong className="tracker-stat__value tracker-stat__value--expense">
              -{formatINR(totalExpense)}
            </strong>
          </div>
        </div>

        {/* Add Transaction Form with Validation */}
        <form className="tracker-form" onSubmit={handleAddTransaction} noValidate>
          <div className="tracker-form__inputs">
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Transaction title (e.g. Books)"
              aria-label="Transaction title"
              className="tracker-form__input"
            />
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError('');
              }}
              placeholder="Amount (₹)"
              aria-label="Transaction amount"
              className="tracker-form__input tracker-form__input--amount"
            />
            <div className="tracker-form__type" role="group" aria-label="Transaction type">
              <button
                type="button"
                className={`tracker-type-btn ${type === 'income' ? 'is-active' : ''}`}
                onClick={() => setType('income')}
              >
                Income
              </button>
              <button
                type="button"
                className={`tracker-type-btn ${type === 'expense' ? 'is-active' : ''}`}
                onClick={() => setType('expense')}
              >
                Expense
              </button>
            </div>
            <button type="submit" className="tracker-form__submit">
              <Plus size={15} aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>

          {error && (
            <p className="tracker-form__error" role="alert">
              <AlertCircle size={13} aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}
        </form>

        {/* Transaction History */}
        <div className="tracker-history">
          <div className="tracker-history__header">
            <span>Transaction History</span>
            <span>{transactions.length} records</span>
          </div>

          <ul className="tracker-history__list">
            <AnimatePresence initial={false}>
              {transactions.map((item) => (
                <motion.li
                  key={item.id}
                  className={`tracker-item tracker-item--${item.type}`}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 14 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="tracker-item__info">
                    <span className="tracker-item__badge">{item.type}</span>
                    <span className="tracker-item__title">{item.title}</span>
                  </div>

                  <div className="tracker-item__right">
                    <span className="tracker-item__amount">
                      {item.type === 'income' ? '+' : '-'}
                      {formatINR(item.amount)}
                    </span>
                    <button
                      type="button"
                      className="tracker-item__delete"
                      onClick={() => handleDelete(item.id)}
                      aria-label={`Delete ${item.title}`}
                      title="Delete transaction"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>

            {transactions.length === 0 && (
              <li className="tracker-history__empty">
                No transactions yet. Add an income or expense above.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

function GenericProjectBrowserMockup({ project }) {
  return (
    <div className="browser-mockup">
      <div className="browser-mockup__chrome">
        <div className="browser-mockup__dots" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="browser-mockup__address">
          <HardDrive size={12} aria-hidden="true" />
          <span>{project.liveUrl || `project://${project.title.toLowerCase().replace(/\s+/g, '-')}`}</span>
        </div>
        <span className="browser-mockup__badge-pill">PROJECT {project.index}</span>
      </div>

      <div className="generic-preview">
        <div className="generic-preview__eyebrow">Editorial Case Preview</div>
        <h4 className="generic-preview__title">{project.title}</h4>
        <p className="generic-preview__subtitle">{project.subtitle}</p>
        <div className="generic-preview__tags">
          {(project.technologies || []).map((tech) => (
            <span key={tech} className="generic-preview__tag">
              {tech}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Projects() {
  const { portfolio } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [activeModal, setActiveModal] = useState(null); // { type: 'demo' | 'source', project }
  const projects = portfolio.projects || [];

  return (
    <section id="projects" className="section section--dark projects">
      <CornerAccents theme="dark" labels={['SEC-03', 'WORK', 'DOM', 'STORAGE']} />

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
            <span>03 / Featured Project</span>
          </div>
          <h2 className="section-title">Selected work built with clarity and purpose.</h2>
        </motion.div>

        <div className="projects__stack">
          {projects.map((project, projectIdx) => (
            <div key={project._id || `${project.title}-${projectIdx}`} className="project-showcase">
              {/* Project Details Column */}
              <motion.div
                className="project-showcase__info"
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="project-showcase__meta">
                  <span className="project-showcase__num">
                    PROJECT {project.index || String(projectIdx + 1).padStart(2, '0')}
                  </span>
                  <span className="project-showcase__tag">
                    {project.useInteractiveDemo ? 'Interactive Preview Enabled' : 'Featured Build'}
                  </span>
                </div>

                <h3 className="project-showcase__title">{project.title}</h3>
                <p className="project-showcase__subtitle">{project.subtitle}</p>

                <ul className="project-showcase__highlights">
                  {(project.highlights || []).map((point, idx) => (
                    <motion.li
                      key={idx}
                      initial={{ opacity: 0, x: shouldReduceMotion ? 0 : -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, delay: 0.08 + idx * 0.06 }}
                    >
                      <CheckCircle2 size={16} className="project-showcase__check" aria-hidden="true" />
                      <span>{point}</span>
                    </motion.li>
                  ))}
                </ul>

                <div className="project-showcase__tech">
                  {(project.technologies || []).map((tech) => (
                    <span key={tech} className="project-tech-tag">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="project-showcase__actions">
                  {project.liveUrl ? (
                    <motion.a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--accent"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <ExternalLink size={15} aria-hidden="true" />
                      <span>Live Demo</span>
                    </motion.a>
                  ) : project.useInteractiveDemo ? (
                    <motion.button
                      type="button"
                      className="btn btn--accent"
                      onClick={() => setActiveModal({ type: 'demo', project })}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Play size={15} aria-hidden="true" />
                      <span>Live Demo</span>
                    </motion.button>
                  ) : null}

                  {project.githubUrl ? (
                    <motion.a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline-dark"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Github size={16} aria-hidden="true" />
                      <span>GitHub</span>
                    </motion.a>
                  ) : (
                    <motion.button
                      type="button"
                      className="btn btn--outline-dark"
                      onClick={() => setActiveModal({ type: 'source', project })}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <Github size={16} aria-hidden="true" />
                      <span>GitHub</span>
                    </motion.button>
                  )}
                </div>
              </motion.div>

              {/* Animated Browser Mockup Column */}
              <motion.div
                className="project-showcase__preview"
                initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              >
                {project.useInteractiveDemo ? (
                  <ExpenseTrackerMockup />
                ) : (
                  <GenericProjectBrowserMockup project={project} />
                )}
              </motion.div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Modal for Live Demo / GitHub Details */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            className="project-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              className="project-modal"
              role="dialog"
              aria-modal="true"
              aria-label={
                activeModal.type === 'demo'
                  ? `${activeModal.project.title} Live Demo`
                  : `${activeModal.project.title} Implementation Overview`
              }
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="project-modal__header">
                <div>
                  <span className="project-modal__kicker">
                    {activeModal.type === 'demo'
                      ? 'Interactive Live Demo'
                      : 'Repository & Architecture'}
                  </span>
                  <h4 className="project-modal__title">{activeModal.project.title}</h4>
                </div>
                <button
                  type="button"
                  className="project-modal__close"
                  onClick={() => setActiveModal(null)}
                  aria-label="Close modal"
                >
                  <X size={20} />
                </button>
              </div>

              {activeModal.type === 'demo' ? (
                <div className="project-modal__body">
                  <p className="project-modal__desc">
                    Try adding or deleting income and expense entries below. Calculations update
                    automatically and records persist in your browser&apos;s Local Storage across page
                    refreshes.
                  </p>
                  <ExpenseTrackerMockup isExpanded />
                </div>
              ) : (
                <div className="project-modal__body project-modal__source">
                  <div className="project-modal__notice">
                    <strong>Repository link not configured</strong>
                    <p>
                      You can add a GitHub repository URL for this project anytime inside the Admin
                      Panel, or visit GitHub profile <code>{portfolio.socials.github.handle}</code>.
                    </p>
                  </div>

                  <div className="project-modal__arch">
                    <h5>Key Implementation Details</h5>
                    <ul>
                      {(activeModal.project.highlights || []).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="project-modal__footer-actions">
                    {activeModal.project.useInteractiveDemo && (
                      <button
                        type="button"
                        className="btn btn--accent"
                        onClick={() =>
                          setActiveModal({ type: 'demo', project: activeModal.project })
                        }
                      >
                        <Play size={15} aria-hidden="true" />
                        <span>Open Interactive Demo</span>
                      </button>
                    )}
                    <a
                      href={portfolio.socials.github.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn--outline-dark"
                    >
                      <Github size={16} aria-hidden="true" />
                      <span>GitHub: {portfolio.socials.github.handle}</span>
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
