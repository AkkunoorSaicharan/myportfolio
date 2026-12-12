import bcrypt from 'bcryptjs';
import Portfolio from '../models/Portfolio.js';
import AdminUser from '../models/AdminUser.js';

export const DEFAULT_PORTFOLIO_DOCUMENT = {
  key: 'primary',
  brand: 'SAICHARAN.',
  fullName: 'Akkunoor Saicharan',
  role: 'Frontend Developer',
  status: 'Frontend Developer / Fresher',
  location: 'Nizamabad, Telangana, India',
  email: 'akkunoorsaicharan123@gmail.com',
  phone: '+91 6304333879',
  socials: {
    linkedin: {
      label: 'LinkedIn',
      handle: 'saicharan-akkunoor',
      url: 'https://www.linkedin.com/in/saicharan-akkunoor',
    },
    github: {
      label: 'GitHub',
      handle: 'AkkunoorSaicharan',
      url: 'https://github.com/AkkunoorSaicharan',
    },
  },
  hero: {
    headingLine1: "Hi, I'm Saicharan.",
    headingLine2: 'I build digital experiences for the web.',
    supportingText:
      'Frontend Developer passionate about creating responsive, intuitive and user-friendly web applications.',
  },
  about: {
    summary:
      "I'm Akkunoor Saicharan, an Electronics and Communication Engineering graduate with an interest in frontend development. I have knowledge of HTML, CSS, JavaScript and React.js, and hands-on experience building responsive web applications. I enjoy learning new technologies, solving problems and creating user-friendly digital experiences.",
    approach:
      'Writing semantic HTML, structured CSS, and modular React components with careful attention to responsiveness, usability, and edge-case validation.',
    facts: [
      { label: 'Focus', value: 'Frontend Web Engineering' },
      { label: 'Degree', value: 'B.Tech in ECE (2026)' },
      { label: 'Base', value: 'Nizamabad, Telangana' },
      { label: 'Availability', value: 'Open to Entry-Level Roles' },
    ],
  },
  skills: {
    coreProficiencies: [
      {
        name: 'HTML5',
        level: 'Advanced',
        percent: 90,
        note: 'Semantic markup, accessible document structure, forms & SEO metadata',
      },
      {
        name: 'CSS3',
        level: 'Advanced',
        percent: 88,
        note: 'Responsive layouts, Flexbox, CSS Grid, media queries & refined motion',
      },
      {
        name: 'JavaScript',
        level: 'Intermediate',
        percent: 75,
        note: 'ES6+ syntax, state logic, client-side validation & interactive flows',
      },
      {
        name: 'React.js',
        level: 'Intermediate',
        percent: 72,
        note: 'Functional components, React Hooks, reusable UI architecture',
      },
    ],
    capabilitiesAndTools: [
      { name: 'DOM Manipulation', category: 'Web Fundamentals' },
      { name: 'Event Handling', category: 'Web Fundamentals' },
      { name: 'Responsive Design', category: 'UI Engineering' },
      { name: 'Local Storage', category: 'Browser APIs' },
      { name: 'Visual Studio Code', category: 'Development Tool' },
      { name: 'GitHub', category: 'Version Control' },
    ],
  },
  projects: [
    {
      index: '01',
      title: 'Personal Expense Tracker',
      subtitle: 'Browser-persisted financial ledger & balance dashboard',
      technologies: ['HTML5', 'CSS3', 'JavaScript', 'Local Storage'],
      highlights: [
        'Created a responsive application to record and manage income and expense transactions.',
        'Implemented automatic calculations for total income, total expenses and remaining balance.',
        'Added transaction deletion and form validation.',
        'Used browser Local Storage to retain transaction records after page refreshes.',
        'Designed a dashboard with transaction history and responsive layouts.',
      ],
      liveUrl: null,
      githubUrl: null,
      useInteractiveDemo: true,
    },
  ],
  education: [
    {
      period: '2026',
      degree: 'B.Tech – Electronics and Communication Engineering',
      institution: 'AVN Institute of Engineering and Technology (AVNIET), Ibrahimpatnam',
      score: 'CGPA: 6.6/10',
    },
    {
      period: '2022',
      degree: 'Intermediate',
      institution: 'Vijetha Junior College, Bodhan',
      score: '55%',
    },
    {
      period: '2019',
      degree: 'SSC',
      institution: 'Zila Parishad High School, Yergatla',
      score: 'GPA: 9.2/10',
    },
  ],
  strengths: [
    {
      id: '01',
      title: 'Willingness to learn and adapt to new technologies.',
      detail:
        'Continuously exploring modern frontend patterns, component architecture, and web platform standards.',
    },
    {
      id: '02',
      title: 'Problem-solving mindset.',
      detail:
        'Breaking down UI states, calculations, and edge cases into clear, testable steps.',
    },
    {
      id: '03',
      title: 'Attention to code structure.',
      detail:
        'Keeping markup semantic, styles modular, and React components clean and reusable.',
    },
    {
      id: '04',
      title: 'Independent practice, testing and debugging.',
      detail:
        'Verifying layouts across viewports, validating user inputs, and inspecting edge cases firsthand.',
    },
  ],
};

export async function ensureSeeded() {
  const existingPortfolio = await Portfolio.findOne({ key: 'primary' });
  if (!existingPortfolio) {
    await Portfolio.create(DEFAULT_PORTFOLIO_DOCUMENT);
    console.log('[Seed] Default portfolio document created in MongoDB.');
  }

  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';

  if (adminEmail && adminPassword) {
    const existingAdmin = await AdminUser.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await AdminUser.create({
        email: adminEmail,
        name: 'Akkunoor Saicharan',
        passwordHash,
        passwordChangedManually: false,
      });
      console.log(`[Seed] Default admin account initialized for ${adminEmail}.`);
    } else if (!existingAdmin.passwordChangedManually) {
      const matchesEnv = await bcrypt.compare(adminPassword, existingAdmin.passwordHash);
      if (!matchesEnv) {
        existingAdmin.passwordHash = await bcrypt.hash(adminPassword, 10);
        await existingAdmin.save();
        console.log(`[Seed] Synced admin password from environment for ${adminEmail}.`);
      }
    }
  } else {
    console.warn('[Seed] ADMIN_EMAIL or ADMIN_PASSWORD not set in .env; skipping default admin creation.');
  }
}
