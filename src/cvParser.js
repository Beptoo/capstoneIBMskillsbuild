/**
 * Parse raw CV text into structured fields.
 * All fields fall back to empty string / empty array — never invented values.
 */

// ─── Helpers ───────────────────────────────────────────────────────────────

function cleanLine(line) {
  return line.replace(/\s+/g, ' ').trim();
}

function splitLines(text) {
  return text
    .split(/\r?\n/)
    .map(cleanLine)
    .filter((l) => l.length > 0);
}

// ─── Email ──────────────────────────────────────────────────────────────────

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;

function extractEmail(text) {
  const match = text.match(EMAIL_RE);
  return match ? match[0] : '';
}

// ─── Phone ──────────────────────────────────────────────────────────────────

// Matches international and local formats: +1 (555) 123-4567, 0123456789, etc.
const PHONE_RE =
  /(?:\+?\d{1,3}[\s\-.]?)?(?:\(?\d{2,4}\)?[\s\-.]?)?\d{3,4}[\s\-.]?\d{4}/;

function extractPhone(text) {
  const match = text.match(PHONE_RE);
  return match ? match[0].trim() : '';
}

// ─── Name ───────────────────────────────────────────────────────────────────

/**
 * Heuristic: the name is usually on one of the first few lines of the CV,
 * before emails / phone numbers, relatively short, and in title-case.
 * We skip lines that look like headings ("CURRICULUM VITAE") or contain
 * digits / URLs.
 */
function extractName(lines) {
  const skipPatterns = [
    /curriculum\s+vitae/i,
    /resume/i,
    /cv\b/i,
    /https?:\/\//i,
    /www\./i,
    EMAIL_RE,
    PHONE_RE,
    /^\d/,
    /linkedin/i,
    /github/i,
  ];

  for (const line of lines.slice(0, 10)) {
    // Skip very short or very long lines
    if (line.length < 2 || line.length > 60) continue;
    // Skip if the line matches any skip pattern
    if (skipPatterns.some((p) => p.test(line))) continue;
    // Must contain at least two words that look like name parts (letters only/hyphen)
    const words = line.split(/\s+/);
    const nameWords = words.filter((w) => /^[A-Za-zÀ-ÿ'-]+$/.test(w));
    if (nameWords.length >= 2) return line;
  }
  return '';
}

// ─── Section splitter ───────────────────────────────────────────────────────

const SECTION_HEADERS = {
  education: /^(education|academic\s+background|qualifications?|studies)/i,
  experience:
    /^(work\s+experience|experience|employment(\s+history)?|professional\s+background|career(\s+history)?)/i,
  skills:
    /^(skills?|technical\s+skills?|core\s+competenc(y|ies)|key\s+skills?|competenc(y|ies)|technologies|tools?\s+&\s+technologies)/i,
  summary:
    /^(summary|profile|objective|about\s+me|professional\s+summary|career\s+objective)/i,
};

/**
 * Split the full line array into labelled sections.
 * Returns a Map: sectionName → string[] of lines.
 */
function splitSections(lines) {
  const sections = new Map();
  let currentSection = 'header';
  sections.set('header', []);

  for (const line of lines) {
    let matched = false;
    for (const [name, re] of Object.entries(SECTION_HEADERS)) {
      if (re.test(line) && line.length < 80) {
        currentSection = name;
        sections.set(name, sections.get(name) ?? []);
        matched = true;
        break;
      }
    }
    if (!matched) {
      if (sections.has(currentSection)) {
        sections.get(currentSection).push(line);
      } else {
        sections.set(currentSection, [line]);
      }
    }
  }

  return sections;
}

// ─── Education ──────────────────────────────────────────────────────────────

/**
 * Grab every non-trivial line from the education section.
 * We keep raw lines and let the user edit them.
 */
function extractEducation(sections) {
  const lines = sections.get('education') ?? [];
  return lines.filter((l) => l.length > 3).join('\n');
}

// ─── Work Experience ────────────────────────────────────────────────────────

function extractExperience(sections) {
  const lines = sections.get('experience') ?? [];
  return lines.filter((l) => l.length > 3).join('\n');
}

// ─── Skills ─────────────────────────────────────────────────────────────────

/**
 * Split skill lines on common delimiters (commas, pipes, bullets, semicolons).
 * Return a deduplicated array of trimmed skill tokens.
 */
function extractSkills(sections) {
  const lines = sections.get('skills') ?? [];
  const raw = lines.join(' ');
  const tokens = raw
    .split(/[,|•·;/\\]|\s{2,}/)
    .map((s) => s.trim())
    .filter((s) => s.length > 1 && s.length < 60);
  return [...new Set(tokens)];
}

// ─── Main parser ────────────────────────────────────────────────────────────

/**
 * @param {string} text  - full plain-text content of the PDF
 * @returns {CVData}
 *
 * @typedef {Object} CVData
 * @property {string}   name
 * @property {string}   email
 * @property {string}   phone
 * @property {string}   education
 * @property {string}   experience
 * @property {string[]} skills
 */
export function parseCV(text) {
  const lines = splitLines(text);
  const sections = splitSections(lines);

  return {
    name: extractName(lines),
    email: extractEmail(text),
    phone: extractPhone(text),
    education: extractEducation(sections),
    experience: extractExperience(sections),
    skills: extractSkills(sections),
  };
}
