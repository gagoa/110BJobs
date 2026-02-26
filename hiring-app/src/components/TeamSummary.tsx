"use client";

import { ScoredCandidate } from "@/lib/types";
import { generateWhyChosen } from "@/lib/scoring";
import ScoreBadge from "./ScoreBadge";

interface TeamSummaryProps {
  team: ScoredCandidate[];
  roleMap: Record<number, string>;
  onClose: () => void;
}

function formatSalary(sal: string): string {
  const num = parseInt(sal.replace(/[$,]/g, ""), 10);
  return num ? `$${num.toLocaleString()}` : "N/A";
}

export default function TeamSummary({ team, roleMap, onClose }: TeamSummaryProps) {
  const totalSalary = team.reduce((sum, c) => {
    const sal = parseInt(
      (c.annual_salary_expectation?.["full-time"] || "").replace(/[$,]/g, ""),
      10
    );
    return sum + (sal || 0);
  }, 0);

  const allSkills = team.flatMap((c) => c.skills || []);
  const skillCounts = allSkills.reduce(
    (acc, s) => ({ ...acc, [s]: (acc[s] || 0) + 1 }),
    {} as Record<string, number>
  );
  const uniqueSkills = Object.keys(skillCounts).sort((a, b) => skillCounts[b] - skillCounts[a]);
  const locations = [...new Set(team.map((c) => c.location).filter(Boolean))];
  const eduLevels = [...new Set(team.map((c) => c.education?.highest_level).filter(Boolean))];
  const avgScore = Math.round(team.reduce((s, c) => s + c.score, 0) / team.length);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto scrollbar-thin animate-fade-in">
        <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-6 text-white z-10 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Your Dream Team</h2>
              <p className="text-indigo-200 mt-1">5 exceptional hires for your $100M startup</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-4 mt-5">
            <div className="bg-white/15 rounded-xl p-3 text-center backdrop-blur">
              <p className="text-2xl font-bold">{avgScore}</p>
              <p className="text-xs text-indigo-200">Avg Score</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center backdrop-blur">
              <p className="text-2xl font-bold">${(totalSalary / 1000).toFixed(0)}k</p>
              <p className="text-xs text-indigo-200">Total Budget</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center backdrop-blur">
              <p className="text-2xl font-bold">{uniqueSkills.length}</p>
              <p className="text-xs text-indigo-200">Unique Skills</p>
            </div>
            <div className="bg-white/15 rounded-xl p-3 text-center backdrop-blur">
              <p className="text-2xl font-bold">{locations.length}</p>
              <p className="text-xs text-indigo-200">Locations</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6">
          {/* Team Members */}
          {team.map((member, idx) => (
            <div
              key={member.id}
              className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-bold text-lg shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-gray-900">{member.name}</h3>
                    <ScoreBadge score={member.score} size="sm" />
                    {roleMap[member.id] && (
                      <span className="text-[10px] font-bold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full">
                        {roleMap[member.id]}
                      </span>
                    )}
                    {member.education?.degrees?.some((d) => d.isTop50) && (
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                        TOP 50 SCHOOL
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {member.work_experiences?.[0]?.roleName || "Candidate"} •{" "}
                    {member.location || "Remote"} •{" "}
                    {formatSalary(member.annual_salary_expectation?.["full-time"] || "")}
                  </p>
                  <div className="bg-indigo-50 rounded-lg p-3 mb-3">
                    <p className="text-sm font-medium text-indigo-900">
                      💡 {generateWhyChosen(member, member.scoreBreakdown)}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {member.skills?.map((skill) => (
                      <span
                        key={skill}
                        className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Skill Coverage */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-3">Team Skill Coverage</h3>
            <div className="flex flex-wrap gap-2">
              {uniqueSkills.map((skill) => (
                <span
                  key={skill}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    skillCounts[skill] > 1
                      ? "bg-indigo-100 text-indigo-700"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {skill}
                  {skillCounts[skill] > 1 && ` (${skillCounts[skill]})`}
                </span>
              ))}
            </div>
          </div>

          {/* Diversity */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="text-xs font-bold text-gray-600 uppercase mb-2">Geographic Diversity</h4>
              <div className="flex flex-wrap gap-1.5">
                {locations.map((loc) => (
                  <span key={loc} className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">
                    {loc}
                  </span>
                ))}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="text-xs font-bold text-gray-600 uppercase mb-2">Education Diversity</h4>
              <div className="flex flex-wrap gap-1.5">
                {eduLevels.map((edu) => (
                  <span key={edu} className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                    {edu}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
