import { PORTFOLIO_DATA } from '../data/portfolioData.js';

/**
 * Generates a valid, clean single-page PDF resume directly in the browser
 * from PORTFOLIO_DATA without requiring external libraries or network access.
 */
function escapePdfText(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '-');
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let current = '';

  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim();
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function downloadResumePdf(sourceData = PORTFOLIO_DATA) {
  const data = sourceData?.fullName ? sourceData : PORTFOLIO_DATA;
  const primaryProject = data.projects?.[0] || data.featuredProject || PORTFOLIO_DATA.featuredProject;
  const ops = [];
  const left = 52;
  const right = 560;
  let y = 748;

  const addText = (text, x, yPos, size = 10, font = 'F1', rgb = '0.09 0.09 0.09') => {
    ops.push(`BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x} ${yPos} Tm (${escapePdfText(text)}) Tj ET`);
  };

  const addRule = (yPos, rgb = '0.82 0.80 0.76', width = 0.75) => {
    ops.push(`${rgb} RG ${width} w ${left} ${yPos} m ${right} ${yPos} l S`);
  };

  const addSectionHeading = (title) => {
    y -= 18;
    addText(title.toUpperCase(), left, y, 9.5, 'F2', '1 0.35 0.12');
    y -= 6;
    addRule(y, '0.18 0.18 0.18', 0.6);
    y -= 14;
  };

  // Header
  addText(data.fullName.toUpperCase(), left, y, 20, 'F2');
  y -= 18;
  addText(`${data.status}  |  ${data.location}`, left, y, 10.5, 'F1', '0.42 0.42 0.42');
  y -= 15;
  addText(
    `Email: ${data.email}  |  Phone: ${data.phone}`,
    left,
    y,
    9.5,
    'F1',
    '0.25 0.25 0.25'
  );
  y -= 13;
  addText(
    `LinkedIn: ${data.socials.linkedin.handle}  |  GitHub: ${data.socials.github.handle}`,
    left,
    y,
    9.5,
    'F1',
    '0.25 0.25 0.25'
  );
  y -= 10;
  addRule(y, '0.09 0.09 0.09', 1.2);

  // Summary
  addSectionHeading('Profile Summary');
  for (const line of wrapText(data.about.summary, 92)) {
    addText(line, left, y, 10, 'F1');
    y -= 14;
  }

  // Technical Skills
  addSectionHeading('Technical Skills');
  const coreSkillsLine = data.skills.coreProficiencies
    .map((s) => `${s.name} (${s.level})`)
    .join('   |   ');
  addText(coreSkillsLine, left, y, 10, 'F2');
  y -= 15;
  const toolsLine = data.skills.capabilitiesAndTools.map((t) => t.name).join('  •  ');
  addText(`Tools & Capabilities: ${toolsLine}`, left, y, 9.5, 'F1', '0.28 0.28 0.28');
  y -= 8;

  // Featured Project
  addSectionHeading('Featured Project');
  addText(primaryProject.title, left, y, 11.5, 'F2');
  addText(
    (primaryProject.technologies || []).join(', '),
    left + 280,
    y,
    9.5,
    'F1',
    '0.42 0.42 0.42'
  );
  y -= 15;
  for (const item of primaryProject.highlights || []) {
    const wrapped = wrapText(`- ${item}`, 90);
    for (const line of wrapped) {
      addText(line, left + 6, y, 9.5, 'F1');
      y -= 13;
    }
  }

  // Education
  addSectionHeading('Education');
  for (const edu of data.education) {
    addText(edu.degree, left, y, 10.5, 'F2');
    addText(`${edu.period} | ${edu.score}`, right - 125, y, 9.5, 'F2', '0.35 0.35 0.35');
    y -= 13;
    addText(edu.institution, left, y, 9.5, 'F1', '0.35 0.35 0.35');
    y -= 16;
  }

  // Core Strengths
  addSectionHeading('Core Strengths');
  for (const strength of data.strengths) {
    addText(`- ${strength.title}`, left + 6, y, 9.5, 'F1');
    y -= 14;
  }

  const streamContent = ops.join('\n');
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(streamContent).length;

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamBytes} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(encoder.encode(pdf).length);
    pdf += obj;
  }

  const xrefOffset = encoder.encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'Akkunoor_Saicharan_Resume.pdf';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
