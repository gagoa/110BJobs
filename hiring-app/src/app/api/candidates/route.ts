import { NextResponse } from "next/server";
import { getAllCandidates, getFilterOptions } from "@/lib/data";
import { parseSalary } from "@/lib/scoring";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const salaryMin = parseInt(searchParams.get("salaryMin") || "0");
  const salaryMax = parseInt(searchParams.get("salaryMax") || "999999");
  const availability = searchParams.get("availability")?.split(",").filter(Boolean) || [];
  const locations = searchParams.get("locations")?.split(",").filter(Boolean) || [];
  const skills = searchParams.get("skills")?.split(",").filter(Boolean) || [];
  const education = searchParams.get("education")?.split(",").filter(Boolean) || [];
  const minExperience = parseInt(searchParams.get("minExperience") || "0");
  const sortBy = searchParams.get("sortBy") || "score";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const filtersOnly = searchParams.get("filtersOnly") === "true";

  if (filtersOnly) {
    return NextResponse.json(getFilterOptions());
  }

  let candidates = getAllCandidates();

  // Apply filters
  candidates = candidates.filter((c) => {
    const salary = parseSalary(c.annual_salary_expectation?.["full-time"] || "");
    if (salary && (salary < salaryMin || salary > salaryMax)) return false;

    if (availability.length > 0) {
      if (!availability.some((a) => c.work_availability?.includes(a))) return false;
    }

    if (locations.length > 0) {
      if (!locations.some((l) => c.location?.toLowerCase().includes(l.toLowerCase()))) return false;
    }

    if (skills.length > 0) {
      if (!skills.some((s) => c.skills?.includes(s))) return false;
    }

    if (education.length > 0) {
      if (!education.includes(c.education?.highest_level)) return false;
    }

    if (c.work_experiences?.length < minExperience) return false;

    return true;
  });

  // Sort
  if (sortBy === "score") {
    candidates.sort((a, b) => b.score - a.score);
  } else if (sortBy === "salary-asc") {
    candidates.sort((a, b) => {
      const sa = parseSalary(a.annual_salary_expectation?.["full-time"] || "");
      const sb = parseSalary(b.annual_salary_expectation?.["full-time"] || "");
      return sa - sb;
    });
  } else if (sortBy === "salary-desc") {
    candidates.sort((a, b) => {
      const sa = parseSalary(a.annual_salary_expectation?.["full-time"] || "");
      const sb = parseSalary(b.annual_salary_expectation?.["full-time"] || "");
      return sb - sa;
    });
  } else if (sortBy === "experience") {
    candidates.sort((a, b) => b.work_experiences.length - a.work_experiences.length);
  }

  const total = candidates.length;
  const start = (page - 1) * limit;
  const paginated = candidates.slice(start, start + limit);

  return NextResponse.json({
    candidates: paginated,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
