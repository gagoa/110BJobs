import { Candidate, ScoreBreakdown } from "./types";

const SENIOR_KEYWORDS = [
  "senior", "lead", "principal", "director", "head", "chief",
  "manager", "vp", "vice president", "architect", "staff",
];

const TECHNICAL_ROLE_KEYWORDS = [
  "engineer", "developer", "programmer", "scientist", "analyst",
  "devops", "sre", "data", "machine learning", "ml ", "ai ",
  "frontend", "backend", "full stack", "fullstack", "software",
  "cloud", "infrastructure", "security", "mobile", "ios", "android",
  "blockchain", "platform", "systems", "database", "qa", "test",
];

const HIGH_DEMAND_SKILLS = new Set([
  "Python", "JavaScript", "TypeScript", "React", "Node.js",
  "Amazon Web Services", "Google Cloud Platform", "Azure",
  "Docker", "Kubernetes", "Machine Learning", "Deep Learning",
  "TensorFlow", "Tensorflow", "PyTorch", "Data Analysis",
  "SQL", "PostgreSQL", "MongoDB", "Redis", "GraphQL",
  "System Design", "Microservices", "CI/CD", "Git",
  "Java", "Go", "Rust", "C++", "Swift",
  "Agile", "Scrum", "DevOps", "REST APIs",
]);

function parseSalary(sal: string): number {
  return parseInt(sal.replace(/[$,]/g, ""), 10) || 0;
}

function scoreExperience(candidate: Candidate): number {
  const experiences = candidate.work_experiences || [];
  let score = 0;

  // Count gives a small baseline — capped so 3 roles and 8 roles aren't wildly different
  const count = Math.min(experiences.length, 8);
  score += count * 1.2; // max 9.6

  // Per-role quality bonuses (what the role actually was)
  let seniorCount = 0;
  let technicalCount = 0;
  for (const exp of experiences) {
    const role = exp.roleName.toLowerCase();
    const isSenior = SENIOR_KEYWORDS.some((k) => role.includes(k));
    const isTechnical = TECHNICAL_ROLE_KEYWORDS.some((k) => role.includes(k));

    if (isSenior) seniorCount++;
    if (isTechnical) technicalCount++;
  }

  // Senior/leadership roles — strong signal, up to 10 pts
  score += Math.min(seniorCount * 4, 10);

  // Technical/engineering roles — relevant to a startup, up to 10 pts
  score += Math.min(technicalCount * 2.5, 10);

  return Math.min(30, Math.round(score * 10) / 10);
}

function scoreEducation(candidate: Candidate): number {
  const edu = candidate.education;
  if (!edu) return 0;

  const levelScores: Record<string, number> = {
    Doctorate: 14,
    "Juris Doctor (J.D)": 13,
    "Master's Degree": 11,
    "Bachelor's Degree": 8,
    "Associate's Degree": 5,
    "High School Diploma": 2,
  };

  let score = levelScores[edu.highest_level] || 0;

  const gpaBonus: Record<string, number> = {
    "GPA 4.0": 5,
    "Summa Cum Laude": 5,
    "Magna Cum Laude": 4,
    "Cum Laude": 3,
    "GPA 3.5-3.9": 3,
    "GPA 3.0-3.4": 1,
  };

  let bestGpa = 0;
  let hasTop50 = false;
  for (const deg of edu.degrees || []) {
    bestGpa = Math.max(bestGpa, gpaBonus[deg.gpa] || 0);
    if (deg.isTop50) hasTop50 = true;
  }

  score += bestGpa;
  if (hasTop50) score += 5;

  return Math.min(25, score);
}

function scoreSkills(candidate: Candidate): number {
  const skills = candidate.skills || [];
  const count = Math.min(skills.length, 10);
  let score = count * 1.8;

  const highDemandCount = skills.filter((s) => HIGH_DEMAND_SKILLS.has(s)).length;
  score += Math.min(highDemandCount * 1.2, 8);

  return Math.min(25, Math.round(score * 10) / 10);
}

function scoreValue(
  candidate: Candidate,
  qualityScore: number,
  salaryMin: number,
  salaryMax: number
): number {
  const salary = parseSalary(
    candidate.annual_salary_expectation?.["full-time"] || ""
  );
  if (!salary) return 5;

  // Normalize quality to 0–1 (quality = experience + education + skills, max 80)
  const qualityNorm = Math.min(qualityScore / 80, 1);

  // Normalize salary to 0–1 within the dataset range
  const salaryRange = salaryMax - salaryMin || 1;
  const salaryNorm = (salary - salaryMin) / salaryRange;

  // Value = how much quality you get relative to what you're paying
  // Positive gap = high quality for low salary = great deal
  const gap = qualityNorm - salaryNorm;

  if (gap >= 0.35) return 10;
  if (gap >= 0.2) return 9;
  if (gap >= 0.1) return 7;
  if (gap >= 0.0) return 5;
  if (gap >= -0.1) return 3;
  if (gap >= -0.2) return 2;
  return 1;
}

export function scoreCandidate(
  candidate: Candidate,
  salaryMin: number,
  salaryMax: number
): ScoreBreakdown {
  const experience = scoreExperience(candidate);
  const education = scoreEducation(candidate);
  const skills = scoreSkills(candidate);
  const qualityScore = experience + education + skills;
  const value = scoreValue(candidate, qualityScore, salaryMin, salaryMax);

  return {
    experience,
    education,
    skills,
    value,
    total: Math.round((experience + education + skills + value) * 10) / 10,
  };
}

export function generateWhyChosen(candidate: Candidate, breakdown: ScoreBreakdown): string {
  const parts: string[] = [];

  const seniorRoles = (candidate.work_experiences || []).filter((e) =>
    SENIOR_KEYWORDS.some((k) => e.roleName.toLowerCase().includes(k))
  );
  const technicalRoles = (candidate.work_experiences || []).filter((e) =>
    TECHNICAL_ROLE_KEYWORDS.some((k) => e.roleName.toLowerCase().includes(k))
  );

  if (seniorRoles.length > 0) {
    parts.push(`Senior-level experience as ${seniorRoles[0].roleName}`);
  }
  if (technicalRoles.length >= 2) {
    parts.push(`${technicalRoles.length} technical roles including ${technicalRoles[0].roleName}`);
  } else if (breakdown.experience >= 15) {
    parts.push(`Solid experience with ${candidate.work_experiences.length} positions`);
  }

  if (breakdown.education >= 18) {
    const top = (candidate.education?.degrees || []).find((d) => d.isTop50);
    if (top) {
      parts.push(`${top.degree} from top-50 institution (${top.originalSchool})`);
    } else if (candidate.education?.highest_level) {
      parts.push(`Strong ${candidate.education.highest_level} education`);
    }
  }

  const hdSkills = (candidate.skills || []).filter((s) => HIGH_DEMAND_SKILLS.has(s));
  if (hdSkills.length >= 3) {
    parts.push(`Key skills: ${hdSkills.slice(0, 4).join(", ")}`);
  } else if ((candidate.skills || []).length > 0) {
    parts.push(`Skills in ${candidate.skills.slice(0, 3).join(", ")}`);
  }

  if (breakdown.value >= 8) {
    parts.push("Excellent quality-to-salary ratio");
  }

  return parts.join(". ") + ".";
}

export { parseSalary };
