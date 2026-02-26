import { readFileSync } from "fs";
import path from "path";
import { Candidate, ScoredCandidate, ScoreBreakdown } from "./types";
import { scoreCandidate, parseSalary } from "./scoring";

let cachedCandidates: ScoredCandidate[] | null = null;

function loadRaw(): Candidate[] {
  const filePath = path.join(process.cwd(), "..", "form-submissions.json");
  const raw = readFileSync(filePath, "utf-8");
  return JSON.parse(raw);
}

export function getAllCandidates(): ScoredCandidate[] {
  if (cachedCandidates) return cachedCandidates;

  const raw = loadRaw();

  const salaries = raw
    .map((c) => parseSalary(c.annual_salary_expectation?.["full-time"] || ""))
    .filter((s) => s > 0);
  const salaryMin = Math.min(...salaries);
  const salaryMax = Math.max(...salaries);

  cachedCandidates = raw.map((c, i) => {
    const scoreBreakdown: ScoreBreakdown = scoreCandidate(c, salaryMin, salaryMax);
    return {
      ...c,
      id: i,
      score: scoreBreakdown.total,
      scoreBreakdown,
    };
  });

  return cachedCandidates;
}

export function getFilterOptions() {
  const candidates = getAllCandidates();

  const locations = new Set<string>();
  const skills = new Set<string>();
  const educationLevels = new Set<string>();

  for (const c of candidates) {
    if (c.location) locations.add(c.location);
    for (const s of c.skills || []) skills.add(s);
    if (c.education?.highest_level) educationLevels.add(c.education.highest_level);
  }

  const salaries = candidates
    .map((c) => parseSalary(c.annual_salary_expectation?.["full-time"] || ""))
    .filter((s) => s > 0);

  return {
    locations: Array.from(locations).sort(),
    skills: Array.from(skills).sort(),
    educationLevels: Array.from(educationLevels).sort(),
    salaryRange: { min: Math.min(...salaries), max: Math.max(...salaries) },
    totalCandidates: candidates.length,
  };
}
