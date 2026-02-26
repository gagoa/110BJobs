export interface WorkExperience {
  company: string;
  roleName: string;
}

export interface Degree {
  degree: string;
  subject: string;
  school: string;
  gpa: string;
  startDate: string;
  endDate: string;
  originalSchool: string;
  isTop50: boolean;
}

export interface Education {
  highest_level: string;
  degrees: Degree[];
}

export interface Candidate {
  name: string;
  email: string;
  phone: string;
  location: string;
  submitted_at: string;
  work_availability: string[];
  annual_salary_expectation: Record<string, string>;
  work_experiences: WorkExperience[];
  education: Education;
  skills: string[];
}

export interface ScoredCandidate extends Candidate {
  id: number;
  score: number;
  scoreBreakdown: ScoreBreakdown;
  similarity?: number;
}

export interface ScoreBreakdown {
  experience: number;
  education: number;
  skills: number;
  value: number;
  total: number;
}

export interface TeamMember extends ScoredCandidate {
  whyChosen: string;
}

export interface FilterState {
  salaryMin: number;
  salaryMax: number;
  availability: string[];
  locations: string[];
  skills: string[];
  educationLevel: string[];
  minExperience: number;
}
