import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Send,
  Copy,
  Check,
  ArrowUpRight,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { usePortfolio } from '../../context/PortfolioContext';
import { apiRequest } from '../../services/api';
import CornerAccents from '../CornerAccents/CornerAccents';
import './Contact.css';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export default function Contact() {
  const { portfolio } = usePortfolio();
  const shouldReduceMotion = useReducedMotion();
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitState, setSubmitState] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error'
  const [submitResult, setSubmitResult] = useState('');
  const [copiedField, setCopiedField] = useState('');

  const validateForm = () => {
    const nextErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name (at least 2 characters).';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) {
      nextErrors.subject = 'Please add a short subject.';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.';
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitState !== 'idle') {
      setSubmitState('idle');
      setSubmitResult('');
    }
  };

  const getMailtoHref = () => {
    const subject = encodeURIComponent(`[Portfolio] ${form.subject.trim() || 'Inquiry'}`);
    const body = encodeURIComponent(
      `Name: ${form.name.trim()}\nEmail: ${form.email.trim()}\n\n${form.message.trim()}`
    );
    return `mailto:${portfolio.email}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validateForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitState('submitting');
    setSubmitResult('');

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };

    const requests = [
      apiRequest('/api/contact', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    ];

    if (WEB3FORMS_ACCESS_KEY) {
      const formData = new FormData(e.currentTarget);
      formData.append('access_key', WEB3FORMS_ACCESS_KEY);
      formData.append('from_name', 'Saicharan Portfolio Contact');
      requests.push(
        fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          body: formData,
        }).then((r) => r.json())
      );
    }

    let savedToDb = false;
    let sentViaWeb3 = false;

    const [dbRes, web3Res] = await Promise.allSettled(requests);

    if (dbRes.status === 'fulfilled') {
      savedToDb = true;
    }
    if (web3Res?.status === 'fulfilled' && web3Res.value?.success) {
      sentViaWeb3 = true;
    }

    if (savedToDb || sentViaWeb3) {
      setSubmitState('success');
      setSubmitResult(
        savedToDb && sentViaWeb3
          ? 'Message saved to database & sent to inbox! Thank you for reaching out.'
          : savedToDb
            ? 'Message saved to database! Thank you for reaching out.'
            : 'Message sent successfully! Thank you for reaching out.'
      );
      setForm(INITIAL_FORM);
    } else {
      setSubmitState('error');
      setSubmitResult('Unable to send message right now. You can use the email fallback below.');
    }
  };

  const handleCopy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 2000);
    } catch {
      // Clipboard API fallback ignored if denied
    }
  };

  return (
    <section id="contact" className="section contact">
      <CornerAccents theme="light" labels={['SEC-06', 'CONTACT', 'IN-TS', '2026']} />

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
            <span>06 / Contact</span>
          </div>
          <h2 className="section-title">Have a project in mind? Let&apos;s connect.</h2>
        </motion.div>

        <div className="contact__grid">
          {/* Direct Channels Column */}
          <motion.div
            className="contact__details"
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="contact__intro">
              Available for entry-level frontend developer roles, internships, and collaborative web
              projects. Reach out directly via email, phone, or the message form.
            </p>

            <div className="contact__channels">
              <div className="contact-channel">
                <div className="contact-channel__icon">
                  <Mail size={17} aria-hidden="true" />
                </div>
                <div className="contact-channel__body">
                  <span className="contact-channel__label">Email</span>
                  <a href={`mailto:${portfolio.email}`} className="contact-channel__value">
                    {portfolio.email}
                  </a>
                </div>
                <button
                  type="button"
                  className="contact-channel__copy"
                  onClick={() => handleCopy('email', portfolio.email)}
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  {copiedField === 'email' ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>

              <div className="contact-channel">
                <div className="contact-channel__icon">
                  <Phone size={17} aria-hidden="true" />
                </div>
                <div className="contact-channel__body">
                  <span className="contact-channel__label">Phone</span>
                  <a
                    href={`tel:${portfolio.phone.replace(/\s+/g, '')}`}
                    className="contact-channel__value"
                  >
                    {portfolio.phone}
                  </a>
                </div>
                <button
                  type="button"
                  className="contact-channel__copy"
                  onClick={() => handleCopy('phone', portfolio.phone)}
                  aria-label="Copy phone number"
                  title="Copy phone"
                >
                  {copiedField === 'phone' ? <Check size={15} /> : <Copy size={15} />}
                </button>
              </div>

              <div className="contact-channel">
                <div className="contact-channel__icon">
                  <MapPin size={17} aria-hidden="true" />
                </div>
                <div className="contact-channel__body">
                  <span className="contact-channel__label">Location</span>
                  <span className="contact-channel__value">{portfolio.location}</span>
                </div>
              </div>
            </div>

            <div className="contact__cta-row">
              <motion.a
                href={`mailto:${portfolio.email}`}
                className="btn btn--accent"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Mail size={16} aria-hidden="true" />
                <span>Email Me</span>
              </motion.a>

              <motion.a
                href={portfolio.socials.linkedin.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Linkedin size={16} aria-hidden="true" />
                <span>LinkedIn: {portfolio.socials.linkedin.handle}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </motion.a>

              <motion.a
                href={portfolio.socials.github.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <Github size={16} aria-hidden="true" />
                <span>GitHub: {portfolio.socials.github.handle}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </motion.a>
            </div>
          </motion.div>

          {/* Contact Form Column */}
          <motion.form
            className="contact-form"
            onSubmit={handleSubmit}
            noValidate
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="contact-form__header">
              <span>Send a Direct Message</span>
              <span className="contact-form__badge">Direct Inbox</span>
            </div>

            <div className="contact-form__row">
              <div className="contact-field">
                <label htmlFor="contact-name" className="contact-field__label">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className={`contact-field__input ${errors.name ? 'has-error' : ''}`}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && (
                  <span className="contact-field__error" role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email" className="contact-field__label">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={`contact-field__input ${errors.email ? 'has-error' : ''}`}
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && (
                  <span className="contact-field__error" role="alert">
                    <AlertCircle size={13} aria-hidden="true" />
                    {errors.email}
                  </span>
                )}
              </div>
            </div>

            <div className="contact-field">
              <label htmlFor="contact-subject" className="contact-field__label">
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={form.subject}
                onChange={handleChange}
                placeholder="Frontend opportunity / project inquiry"
                className={`contact-field__input ${errors.subject ? 'has-error' : ''}`}
                aria-invalid={Boolean(errors.subject)}
              />
              {errors.subject && (
                <span className="contact-field__error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.subject}
                </span>
              )}
            </div>

            <div className="contact-field">
              <label htmlFor="contact-message" className="contact-field__label">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={form.message}
                onChange={handleChange}
                placeholder="Tell me about the role, project, or collaboration..."
                className={`contact-field__input contact-field__textarea ${
                  errors.message ? 'has-error' : ''
                }`}
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message && (
                <span className="contact-field__error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  {errors.message}
                </span>
              )}
            </div>

            <div className="contact-form__footer">
              <motion.button
                type="submit"
                className="btn btn--primary contact-form__submit"
                disabled={submitState === 'submitting'}
                whileHover={submitState === 'submitting' ? undefined : { y: -2 }}
                whileTap={submitState === 'submitting' ? undefined : { scale: 0.98 }}
              >
                {submitState === 'submitting' ? (
                  <>
                    <Loader2 size={15} className="contact-form__spinner" aria-hidden="true" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={15} aria-hidden="true" />
                    <span>Send Message</span>
                  </>
                )}
              </motion.button>

              {submitState === 'success' && (
                <p className="contact-form__success" role="status">
                  <Check size={15} aria-hidden="true" />
                  <span>{submitResult}</span>
                </p>
              )}

              {submitState === 'error' && (
                <div className="contact-form__error-box" role="alert">
                  <div className="contact-form__error-msg">
                    <AlertCircle size={15} aria-hidden="true" />
                    <span>{submitResult}</span>
                  </div>
                  <a href={getMailtoHref()} className="contact-form__fallback-link">
                    Send via your email app instead
                  </a>
                </div>
              )}
            </div>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
