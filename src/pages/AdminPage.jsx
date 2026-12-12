import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  LogOut,
  Plus,
  Trash2,
  Mail,
  CheckCircle2,
  AlertCircle,
  Database,
  RotateCcw,
  KeyRound,
  LayoutDashboard,
  User,
  Code2,
  FolderGit2,
  GraduationCap,
  Inbox,
  FileText,
  ExternalLink,
  Archive,
  Check,
} from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { apiRequest, getAdminToken, setAdminToken } from '../services/api';
import './AdminPage.css';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'profile', label: 'Profile & Hero', icon: User },
  { id: 'about', label: 'About & Strengths', icon: FileText },
  { id: 'skills', label: 'Skills', icon: Code2 },
  { id: 'projects', label: 'Projects', icon: FolderGit2 },
  { id: 'education', label: 'Education', icon: GraduationCap },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'security', label: 'Security', icon: KeyRound },
];

export default function AdminPage() {
  const { portfolio, setPortfolio, refreshPortfolio } = usePortfolio();
  const [health, setHealth] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Login state
  const [loginEmail, setLoginEmail] = useState('akkunoorsaicharan123@gmail.com');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState('overview');
  const [draft, setDraft] = useState(portfolio);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text }

  // Inbox state
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [inboxFilter, setInboxFilter] = useState('all');
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Password update state
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwStatus, setPwStatus] = useState(null);

  const showToast = useCallback((type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadHealth = useCallback(async () => {
    try {
      const data = await apiRequest('/api/health');
      setHealth(data);
    } catch {
      setHealth({ ok: false, db: { connected: false, state: 'api-offline' } });
    }
  }, []);

  const loadMessages = useCallback(
    async (filter = inboxFilter) => {
      if (!getAdminToken()) return;
      setLoadingMessages(true);
      try {
        const query = filter !== 'all' ? `?status=${filter}` : '';
        const res = await apiRequest(`/api/contact${query}`);
        setMessages(res.messages || []);
        setUnreadCount(res.unreadCount || 0);
      } catch (err) {
        if (err.status === 401) {
          setAdminToken('');
          setAdmin(null);
        }
      } finally {
        setLoadingMessages(false);
      }
    },
    [inboxFilter]
  );

  useEffect(() => {
    setDraft(portfolio);
  }, [portfolio]);

  useEffect(() => {
    loadHealth();
    const token = getAdminToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    apiRequest('/api/auth/me')
      .then((res) => {
        setAdmin(res.admin);
        loadMessages('all');
      })
      .catch(() => {
        setAdminToken('');
        setAdmin(null);
      })
      .finally(() => setCheckingAuth(false));
  }, [loadHealth, loadMessages]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      setAdminToken(res.token);
      setAdmin(res.admin);
      setLoginPassword('');
      await refreshPortfolio();
      await loadMessages('all');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setAdminToken('');
    setAdmin(null);
    setMessages([]);
  };

  const handleSavePortfolio = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        brand: draft.brand,
        fullName: draft.fullName,
        role: draft.role,
        status: draft.status,
        location: draft.location,
        email: draft.email,
        phone: draft.phone,
        socials: draft.socials,
        hero: draft.hero,
        about: draft.about,
        skills: draft.skills,
        projects: draft.projects,
        education: draft.education,
        strengths: draft.strengths,
      };

      const res = await apiRequest('/api/portfolio', {
        method: 'PUT',
        body: JSON.stringify(payload),
      });

      if (res.portfolio) {
        setPortfolio(res.portfolio);
        setDraft(res.portfolio);
      }
      showToast('success', 'Changes saved to MongoDB.');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleResetPortfolio = async () => {
    if (!window.confirm('Restore all portfolio sections to the default resume content?')) {
      return;
    }
    setSaving(true);
    try {
      const res = await apiRequest('/api/portfolio/reset', { method: 'POST' });
      if (res.portfolio) {
        setPortfolio(res.portfolio);
        setDraft(res.portfolio);
      }
      showToast('success', 'Restored default resume content.');
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleMessageStatus = async (id, status) => {
    try {
      await apiRequest(`/api/contact/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadMessages(inboxFilter);
      showToast('success', `Message marked as ${status}.`);
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await apiRequest(`/api/contact/${id}`, { method: 'DELETE' });
      await loadMessages(inboxFilter);
      showToast('success', 'Message deleted.');
    } catch (err) {
      showToast('error', err.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwStatus(null);
    if (pwForm.newPassword.length < 8) {
      setPwStatus({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwStatus({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    try {
      const res = await apiRequest('/api/auth/password', {
        method: 'PUT',
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPwStatus({ type: 'success', text: res.message });
    } catch (err) {
      setPwStatus({ type: 'error', text: err.message });
    }
  };

  if (checkingAuth) {
    return (
      <div className="admin-shell admin-shell--center">
        <p className="admin-loading">Checking admin session...</p>
      </div>
    );
  }

  // Unauthenticated View (Login)
  if (!admin) {
    const dbConnected = health?.db?.connected;
    return (
      <div className="admin-shell admin-shell--center">
        <div className="admin-login">
          <div className="admin-login__top">
            <Link to="/" className="admin-back-link">
              <ArrowLeft size={15} />
              <span>Back to Portfolio</span>
            </Link>
            <span className={`admin-db-pill ${dbConnected ? 'is-online' : 'is-offline'}`}>
              <Database size={13} />
              <span>{dbConnected ? 'MongoDB Connected' : 'MongoDB Offline'}</span>
            </span>
          </div>

          <h1 className="admin-login__title">Portfolio Admin Panel</h1>
          <p className="admin-login__subtitle">
            Sign in to manage profile details, skills, projects, education, strengths, and inbox
            messages stored in MongoDB.
          </p>

          {!dbConnected && (
            <div className="admin-alert admin-alert--warning">
              <AlertCircle size={16} />
              <div>
                <strong>MongoDB connection required</strong>
                <p>
                  Start your backend (`npm run server`) and ensure `MONGODB_URI` in `.env` points to
                  a running local MongoDB instance or MongoDB Atlas cluster.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="admin-login__form">
            <div className="admin-field">
              <label htmlFor="admin-email">Admin Email</label>
              <input
                id="admin-email"
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="admin-password">Password</label>
              <input
                id="admin-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter admin password"
              />
            </div>

            {loginError && (
              <p className="admin-form-error" role="alert">
                <AlertCircle size={14} />
                <span>{loginError}</span>
              </p>
            )}

            <button type="submit" className="btn btn--accent admin-login__btn" disabled={loggingIn}>
              {loggingIn ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>

            <p className="admin-login__hint">
              Default credentials come from <code>ADMIN_EMAIL</code> and <code>ADMIN_PASSWORD</code>{' '}
              in <code>.env</code>.
            </p>
          </form>
        </div>
      </div>
    );
  }

  // Authenticated Dashboard View
  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="container admin-topbar__inner">
          <div className="admin-topbar__left">
            <Link to="/" className="admin-brand">
              {draft.brand?.slice(0, -1) || 'SAICHARAN'}
              <span className="admin-brand__dot">.</span>
            </Link>
            <span className="admin-topbar__tag">Admin CMS</span>
            <span className={`admin-db-pill ${health?.db?.connected ? 'is-online' : 'is-offline'}`}>
              <Database size={13} />
              <span>{health?.db?.connected ? 'MongoDB Connected' : 'MongoDB Disconnected'}</span>
            </span>
          </div>

          <div className="admin-topbar__actions">
            <Link to="/" className="btn btn--outline admin-btn-sm">
              <ExternalLink size={14} />
              <span>View Site</span>
            </Link>

            <button
              type="button"
              className="btn btn--accent admin-btn-sm"
              onClick={handleSavePortfolio}
              disabled={saving}
            >
              <Save size={14} />
              <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
            </button>

            <button
              type="button"
              className="btn btn--outline admin-btn-sm"
              onClick={handleLogout}
              title="Sign out"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className={`admin-toast admin-toast--${toast.type}`} role="status">
          {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{toast.text}</span>
        </div>
      )}

      <div className="container admin-workspace">
        <aside className="admin-sidebar" aria-label="Admin Sections">
          <nav className="admin-nav">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`admin-nav__btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'inbox') loadMessages(inboxFilter);
                  }}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                  {tab.id === 'inbox' && unreadCount > 0 && (
                    <span className="admin-nav__badge">{unreadCount}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="admin-sidebar__footer">
            <p className="admin-sidebar__user">{admin.email}</p>
            <button
              type="button"
              className="admin-reset-btn"
              onClick={handleResetPortfolio}
              disabled={saving}
            >
              <RotateCcw size={13} />
              <span>Restore Default Resume</span>
            </button>
          </div>
        </aside>

        <main className="admin-main">
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>Dashboard Overview</h2>
                <p>Manage every section of your portfolio and review incoming contact messages.</p>
              </div>

              <div className="admin-stats-grid">
                <div className="admin-stat-card">
                  <span>Core Skills</span>
                  <strong>{draft.skills?.coreProficiencies?.length || 0}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Tools &amp; Concepts</span>
                  <strong>{draft.skills?.capabilitiesAndTools?.length || 0}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Projects</span>
                  <strong>{draft.projects?.length || 0}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Education Items</span>
                  <strong>{draft.education?.length || 0}</strong>
                </div>
                <div className="admin-stat-card admin-stat-card--accent">
                  <span>Unread Messages</span>
                  <strong>{unreadCount}</strong>
                </div>
              </div>

              <div className="admin-quick-actions">
                <button type="button" className="btn btn--primary" onClick={() => setActiveTab('projects')}>
                  Manage Projects
                </button>
                <button type="button" className="btn btn--outline" onClick={() => setActiveTab('skills')}>
                  Update Skills
                </button>
                <button
                  type="button"
                  className="btn btn--outline"
                  onClick={() => {
                    setActiveTab('inbox');
                    loadMessages(inboxFilter);
                  }}
                >
                  Open Inbox ({unreadCount} unread)
                </button>
              </div>
            </section>
          )}

          {/* PROFILE & HERO */}
          {activeTab === 'profile' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>Profile &amp; Hero Section</h2>
                <p>Edit identity, contact details, social links, and hero typography.</p>
              </div>

              <div className="admin-form-grid">
                <div className="admin-field">
                  <label>Brand Logo Text</label>
                  <input
                    value={draft.brand || ''}
                    onChange={(e) => setDraft({ ...draft, brand: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Full Name</label>
                  <input
                    value={draft.fullName || ''}
                    onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Role (Footer)</label>
                  <input
                    value={draft.role || ''}
                    onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Hero Status Label</label>
                  <input
                    value={draft.status || ''}
                    onChange={(e) => setDraft({ ...draft, status: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Location</label>
                  <input
                    value={draft.location || ''}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Email</label>
                  <input
                    type="email"
                    value={draft.email || ''}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Phone</label>
                  <input
                    value={draft.phone || ''}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>LinkedIn Handle</label>
                  <input
                    value={draft.socials?.linkedin?.handle || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        socials: {
                          ...draft.socials,
                          linkedin: { ...draft.socials.linkedin, handle: e.target.value },
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>LinkedIn URL</label>
                  <input
                    value={draft.socials?.linkedin?.url || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        socials: {
                          ...draft.socials,
                          linkedin: { ...draft.socials.linkedin, url: e.target.value },
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>GitHub Handle</label>
                  <input
                    value={draft.socials?.github?.handle || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        socials: {
                          ...draft.socials,
                          github: { ...draft.socials.github, handle: e.target.value },
                        },
                      })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>GitHub URL</label>
                  <input
                    value={draft.socials?.github?.url || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        socials: {
                          ...draft.socials,
                          github: { ...draft.socials.github, url: e.target.value },
                        },
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-divider" />

              <div className="admin-form-stack">
                <div className="admin-field">
                  <label>Hero Heading Line 1</label>
                  <input
                    value={draft.hero?.headingLine1 || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, headingLine1: e.target.value } })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Hero Heading Line 2</label>
                  <input
                    value={draft.hero?.headingLine2 || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, hero: { ...draft.hero, headingLine2: e.target.value } })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Hero Supporting Text</label>
                  <textarea
                    rows={3}
                    value={draft.hero?.supportingText || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        hero: { ...draft.hero, supportingText: e.target.value },
                      })
                    }
                  />
                </div>
              </div>
            </section>
          )}

          {/* ABOUT & STRENGTHS */}
          {activeTab === 'about' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>About Me &amp; Core Strengths</h2>
                <p>Update your bio summary, quick facts table, and core strengths.</p>
              </div>

              <div className="admin-form-stack">
                <div className="admin-field">
                  <label>About Summary</label>
                  <textarea
                    rows={4}
                    value={draft.about?.summary || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, about: { ...draft.about, summary: e.target.value } })
                    }
                  />
                </div>
                <div className="admin-field">
                  <label>Approach Callout</label>
                  <textarea
                    rows={2}
                    value={draft.about?.approach || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, about: { ...draft.about, approach: e.target.value } })
                    }
                  />
                </div>
              </div>

              <div className="admin-subhead">
                <h3>Quick Facts</h3>
                <button
                  type="button"
                  className="btn btn--outline admin-btn-sm"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      about: {
                        ...draft.about,
                        facts: [...(draft.about?.facts || []), { label: 'Label', value: 'Value' }],
                      },
                    })
                  }
                >
                  <Plus size={14} /> Add Fact
                </button>
              </div>

              <div className="admin-list-stack">
                {(draft.about?.facts || []).map((fact, idx) => (
                  <div key={idx} className="admin-inline-row">
                    <input
                      value={fact.label}
                      placeholder="Label"
                      onChange={(e) => {
                        const facts = [...draft.about.facts];
                        facts[idx] = { ...facts[idx], label: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, facts } });
                      }}
                    />
                    <input
                      value={fact.value}
                      placeholder="Value"
                      onChange={(e) => {
                        const facts = [...draft.about.facts];
                        facts[idx] = { ...facts[idx], value: e.target.value };
                        setDraft({ ...draft, about: { ...draft.about, facts } });
                      }}
                    />
                    <button
                      type="button"
                      className="admin-icon-del"
                      aria-label="Remove fact"
                      onClick={() => {
                        const facts = draft.about.facts.filter((_, i) => i !== idx);
                        setDraft({ ...draft, about: { ...draft.about, facts } });
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="admin-subhead">
                <h3>Core Strengths</h3>
                <button
                  type="button"
                  className="btn btn--outline admin-btn-sm"
                  onClick={() => {
                    const nextNum = String((draft.strengths?.length || 0) + 1).padStart(2, '0');
                    setDraft({
                      ...draft,
                      strengths: [
                        ...(draft.strengths || []),
                        { id: nextNum, title: 'New Strength', detail: 'Description' },
                      ],
                    });
                  }}
                >
                  <Plus size={14} /> Add Strength
                </button>
              </div>

              <div className="admin-list-stack">
                {(draft.strengths || []).map((item, idx) => (
                  <div key={idx} className="admin-card-edit">
                    <div className="admin-inline-row">
                      <input
                        className="admin-input-xs"
                        value={item.id}
                        placeholder="01"
                        onChange={(e) => {
                          const strengths = [...draft.strengths];
                          strengths[idx] = { ...strengths[idx], id: e.target.value };
                          setDraft({ ...draft, strengths });
                        }}
                      />
                      <input
                        value={item.title}
                        placeholder="Strength title"
                        onChange={(e) => {
                          const strengths = [...draft.strengths];
                          strengths[idx] = { ...strengths[idx], title: e.target.value };
                          setDraft({ ...draft, strengths });
                        }}
                      />
                      <button
                        type="button"
                        className="admin-icon-del"
                        aria-label="Remove strength"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            strengths: draft.strengths.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={item.detail}
                      placeholder="Strength detail"
                      onChange={(e) => {
                        const strengths = [...draft.strengths];
                        strengths[idx] = { ...strengths[idx], detail: e.target.value };
                        setDraft({ ...draft, strengths });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* SKILLS */}
          {activeTab === 'skills' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>Technical Skills</h2>
                <p>Add, edit, or remove core proficiencies and workflow tools.</p>
              </div>

              <div className="admin-subhead">
                <h3>Core Proficiencies</h3>
                <button
                  type="button"
                  className="btn btn--outline admin-btn-sm"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      skills: {
                        ...draft.skills,
                        coreProficiencies: [
                          ...(draft.skills?.coreProficiencies || []),
                          { name: 'New Skill', level: 'Intermediate', percent: 70, note: '' },
                        ],
                      },
                    })
                  }
                >
                  <Plus size={14} /> Add Skill
                </button>
              </div>

              <div className="admin-list-stack">
                {(draft.skills?.coreProficiencies || []).map((skill, idx) => (
                  <div key={idx} className="admin-card-edit">
                    <div className="admin-form-grid admin-form-grid--3">
                      <div className="admin-field">
                        <label>Skill Name</label>
                        <input
                          value={skill.name}
                          onChange={(e) => {
                            const next = [...draft.skills.coreProficiencies];
                            next[idx] = { ...next[idx], name: e.target.value };
                            setDraft({ ...draft, skills: { ...draft.skills, coreProficiencies: next } });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Level</label>
                        <select
                          value={skill.level}
                          onChange={(e) => {
                            const next = [...draft.skills.coreProficiencies];
                            next[idx] = { ...next[idx], level: e.target.value };
                            setDraft({ ...draft, skills: { ...draft.skills, coreProficiencies: next } });
                          }}
                        >
                          <option value="Advanced">Advanced</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Beginner">Beginner</option>
                        </select>
                      </div>
                      <div className="admin-field">
                        <label>Meter (%)</label>
                        <div className="admin-inline-row">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={skill.percent}
                            onChange={(e) => {
                              const next = [...draft.skills.coreProficiencies];
                              next[idx] = { ...next[idx], percent: Number(e.target.value) };
                              setDraft({ ...draft, skills: { ...draft.skills, coreProficiencies: next } });
                            }}
                          />
                          <button
                            type="button"
                            className="admin-icon-del"
                            aria-label="Remove skill"
                            onClick={() => {
                              const next = draft.skills.coreProficiencies.filter((_, i) => i !== idx);
                              setDraft({ ...draft, skills: { ...draft.skills, coreProficiencies: next } });
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="admin-field">
                      <label>Description Note</label>
                      <input
                        value={skill.note || ''}
                        onChange={(e) => {
                          const next = [...draft.skills.coreProficiencies];
                          next[idx] = { ...next[idx], note: e.target.value };
                          setDraft({ ...draft, skills: { ...draft.skills, coreProficiencies: next } });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="admin-subhead">
                <h3>Capabilities &amp; Workflow Tools</h3>
                <button
                  type="button"
                  className="btn btn--outline admin-btn-sm"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      skills: {
                        ...draft.skills,
                        capabilitiesAndTools: [
                          ...(draft.skills?.capabilitiesAndTools || []),
                          { name: 'New Tool', category: 'Development Tool' },
                        ],
                      },
                    })
                  }
                >
                  <Plus size={14} /> Add Tool
                </button>
              </div>

              <div className="admin-list-stack">
                {(draft.skills?.capabilitiesAndTools || []).map((tool, idx) => (
                  <div key={idx} className="admin-inline-row">
                    <input
                      value={tool.name}
                      placeholder="Tool or capability name"
                      onChange={(e) => {
                        const next = [...draft.skills.capabilitiesAndTools];
                        next[idx] = { ...next[idx], name: e.target.value };
                        setDraft({ ...draft, skills: { ...draft.skills, capabilitiesAndTools: next } });
                      }}
                    />
                    <input
                      value={tool.category}
                      placeholder="Category"
                      onChange={(e) => {
                        const next = [...draft.skills.capabilitiesAndTools];
                        next[idx] = { ...next[idx], category: e.target.value };
                        setDraft({ ...draft, skills: { ...draft.skills, capabilitiesAndTools: next } });
                      }}
                    />
                    <button
                      type="button"
                      className="admin-icon-del"
                      aria-label="Remove tool"
                      onClick={() => {
                        const next = draft.skills.capabilitiesAndTools.filter((_, i) => i !== idx);
                        setDraft({ ...draft, skills: { ...draft.skills, capabilitiesAndTools: next } });
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* PROJECTS */}
          {activeTab === 'projects' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>Projects</h2>
                <p>Manage featured projects, technologies, highlights, and live/GitHub URLs.</p>
              </div>

              <div className="admin-subhead">
                <h3>Project List ({draft.projects?.length || 0})</h3>
                <button
                  type="button"
                  className="btn btn--outline admin-btn-sm"
                  onClick={() => {
                    const nextNum = String((draft.projects?.length || 0) + 1).padStart(2, '0');
                    setDraft({
                      ...draft,
                      projects: [
                        ...(draft.projects || []),
                        {
                          index: nextNum,
                          title: 'New Web Project',
                          subtitle: 'Short project subtitle',
                          technologies: ['React.js', 'CSS3'],
                          highlights: ['Describe a key feature or accomplishment.'],
                          liveUrl: '',
                          githubUrl: '',
                          useInteractiveDemo: false,
                        },
                      ],
                    });
                  }}
                >
                  <Plus size={14} /> Add Project
                </button>
              </div>

              <div className="admin-list-stack">
                {(draft.projects || []).map((project, idx) => (
                  <div key={project._id || idx} className="admin-card-edit">
                    <div className="admin-card-edit__top">
                      <strong>Project {project.index || idx + 1}</strong>
                      <button
                        type="button"
                        className="admin-icon-del"
                        aria-label="Delete project"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            projects: draft.projects.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label>Title</label>
                        <input
                          value={project.title}
                          onChange={(e) => {
                            const next = [...draft.projects];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Index Label</label>
                        <input
                          value={project.index || ''}
                          onChange={(e) => {
                            const next = [...draft.projects];
                            next[idx] = { ...next[idx], index: e.target.value };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Subtitle</label>
                        <input
                          value={project.subtitle || ''}
                          onChange={(e) => {
                            const next = [...draft.projects];
                            next[idx] = { ...next[idx], subtitle: e.target.value };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Technologies (comma-separated)</label>
                        <input
                          value={(project.technologies || []).join(', ')}
                          onChange={(e) => {
                            const next = [...draft.projects];
                            next[idx] = {
                              ...next[idx],
                              technologies: e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean),
                            };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Live Demo URL (optional)</label>
                        <input
                          value={project.liveUrl || ''}
                          placeholder="https://..."
                          onChange={(e) => {
                            const next = [...draft.projects];
                            next[idx] = { ...next[idx], liveUrl: e.target.value || null };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>GitHub Repo URL (optional)</label>
                        <input
                          value={project.githubUrl || ''}
                          placeholder="https://github.com/..."
                          onChange={(e) => {
                            const next = [...draft.projects];
                            next[idx] = { ...next[idx], githubUrl: e.target.value || null };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                      </div>
                    </div>

                    <div className="admin-field">
                      <label>Highlights (one bullet per line)</label>
                      <textarea
                        rows={4}
                        value={(project.highlights || []).join('\n')}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[idx] = {
                            ...next[idx],
                            highlights: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                          };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                    </div>

                    <label className="admin-checkbox">
                      <input
                        type="checkbox"
                        checked={Boolean(project.useInteractiveDemo)}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[idx] = { ...next[idx], useInteractiveDemo: e.target.checked };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                      <span>Embed interactive Expense Tracker mockup</span>
                    </label>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* EDUCATION */}
          {activeTab === 'education' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>Education Timeline</h2>
                <p>Manage degrees, institutions, years, and scores.</p>
              </div>

              <div className="admin-subhead">
                <h3>Entries ({draft.education?.length || 0})</h3>
                <button
                  type="button"
                  className="btn btn--outline admin-btn-sm"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      education: [
                        ...(draft.education || []),
                        { period: '2026', degree: 'Degree / Course', institution: 'Institution', score: 'Score' },
                      ],
                    })
                  }
                >
                  <Plus size={14} /> Add Education
                </button>
              </div>

              <div className="admin-list-stack">
                {(draft.education || []).map((edu, idx) => (
                  <div key={edu._id || idx} className="admin-card-edit">
                    <div className="admin-card-edit__top">
                      <strong>Entry 0{idx + 1}</strong>
                      <button
                        type="button"
                        className="admin-icon-del"
                        aria-label="Delete education entry"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            education: draft.education.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="admin-form-grid">
                      <div className="admin-field">
                        <label>Year / Period</label>
                        <input
                          value={edu.period}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...next[idx], period: e.target.value };
                            setDraft({ ...draft, education: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Score / CGPA</label>
                        <input
                          value={edu.score}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...next[idx], score: e.target.value };
                            setDraft({ ...draft, education: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Degree / Qualification</label>
                        <input
                          value={edu.degree}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...next[idx], degree: e.target.value };
                            setDraft({ ...draft, education: next });
                          }}
                        />
                      </div>
                      <div className="admin-field">
                        <label>Institution</label>
                        <input
                          value={edu.institution}
                          onChange={(e) => {
                            const next = [...draft.education];
                            next[idx] = { ...next[idx], institution: e.target.value };
                            setDraft({ ...draft, education: next });
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* INBOX MESSAGES */}
          {activeTab === 'inbox' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>Contact Inbox</h2>
                <p>Messages submitted via your portfolio contact form and stored in MongoDB.</p>
              </div>

              <div className="admin-inbox-filters">
                {['all', 'unread', 'read', 'archived'].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    className={`admin-filter-btn ${inboxFilter === filter ? 'is-active' : ''}`}
                    onClick={() => {
                      setInboxFilter(filter);
                      loadMessages(filter);
                    }}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              {loadingMessages ? (
                <p className="admin-loading">Loading messages...</p>
              ) : messages.length === 0 ? (
                <div className="admin-empty">
                  <Inbox size={26} />
                  <p>No messages found in this view.</p>
                </div>
              ) : (
                <div className="admin-messages">
                  {messages.map((msg) => (
                    <article
                      key={msg._id}
                      className={`admin-message ${msg.status === 'unread' ? 'is-unread' : ''}`}
                    >
                      <div className="admin-message__top">
                        <div>
                          <span className="admin-message__badge">{msg.status}</span>
                          <h4>{msg.subject}</h4>
                          <p className="admin-message__sender">
                            {msg.name} &bull; <a href={`mailto:${msg.email}`}>{msg.email}</a>
                          </p>
                        </div>
                        <time className="admin-message__date">
                          {new Date(msg.createdAt).toLocaleString()}
                        </time>
                      </div>

                      <p className="admin-message__body">{msg.message}</p>

                      <div className="admin-message__actions">
                        <a
                          href={`mailto:${msg.email}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                          className="btn btn--outline admin-btn-sm"
                        >
                          <Mail size={14} /> Reply
                        </a>
                        {msg.status !== 'read' && (
                          <button
                            type="button"
                            className="btn btn--outline admin-btn-sm"
                            onClick={() => handleMessageStatus(msg._id, 'read')}
                          >
                            <Check size={14} /> Mark Read
                          </button>
                        )}
                        {msg.status !== 'archived' && (
                          <button
                            type="button"
                            className="btn btn--outline admin-btn-sm"
                            onClick={() => handleMessageStatus(msg._id, 'archived')}
                          >
                            <Archive size={14} /> Archive
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-icon-del"
                          aria-label="Delete message"
                          onClick={() => handleDeleteMessage(msg._id)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* SECURITY */}
          {activeTab === 'security' && (
            <section className="admin-panel">
              <div className="admin-panel__header">
                <h2>Admin Account Security</h2>
                <p>Update the password for {admin.email}.</p>
              </div>

              <form onSubmit={handlePasswordChange} className="admin-form-stack admin-form-narrow">
                <div className="admin-field">
                  <label>Current Password</label>
                  <input
                    type="password"
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>New Password (min 8 chars)</label>
                  <input
                    type="password"
                    required
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                </div>
                <div className="admin-field">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    required
                    value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                  />
                </div>

                {pwStatus && (
                  <p className={pwStatus.type === 'success' ? 'admin-form-ok' : 'admin-form-error'}>
                    {pwStatus.text}
                  </p>
                )}

                <button type="submit" className="btn btn--primary">
                  Update Password
                </button>
              </form>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
