import mongoose from 'mongoose';

const FactSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const CoreSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: String, required: true, trim: true },
    percent: { type: Number, required: true, min: 0, max: 100 },
    note: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const ToolSkillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProjectSchema = new mongoose.Schema(
  {
    index: { type: String, default: '01', trim: true },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: '', trim: true },
    technologies: [{ type: String, trim: true }],
    highlights: [{ type: String, trim: true }],
    liveUrl: { type: String, default: null, trim: true },
    githubUrl: { type: String, default: null, trim: true },
    useInteractiveDemo: { type: Boolean, default: false },
  },
  { _id: true }
);

const EducationSchema = new mongoose.Schema(
  {
    period: { type: String, required: true, trim: true },
    degree: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    score: { type: String, required: true, trim: true },
  },
  { _id: true }
);

const StrengthSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    detail: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const PortfolioSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'primary', unique: true, index: true },
    brand: { type: String, required: true, trim: true },
    fullName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    status: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    socials: {
      linkedin: {
        label: { type: String, default: 'LinkedIn' },
        handle: { type: String, default: '' },
        url: { type: String, default: '' },
      },
      github: {
        label: { type: String, default: 'GitHub' },
        handle: { type: String, default: '' },
        url: { type: String, default: '' },
      },
    },
    hero: {
      headingLine1: { type: String, required: true },
      headingLine2: { type: String, required: true },
      supportingText: { type: String, required: true },
    },
    about: {
      summary: { type: String, required: true },
      approach: { type: String, default: '' },
      facts: [FactSchema],
    },
    skills: {
      coreProficiencies: [CoreSkillSchema],
      capabilitiesAndTools: [ToolSkillSchema],
    },
    projects: [ProjectSchema],
    education: [EducationSchema],
    strengths: [StrengthSchema],
  },
  { timestamps: true }
);

export default mongoose.models.Portfolio || mongoose.model('Portfolio', PortfolioSchema);
