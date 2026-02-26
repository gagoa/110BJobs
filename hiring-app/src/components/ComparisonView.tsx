"use client";

import { ScoredCandidate } from "@/lib/types";
import ScoreBadge from "./ScoreBadge";

interface ComparisonViewProps {
  candidates: ScoredCandidate[];
  onRemove: (id: number) => void;
  onClose: () => void;
  onAddToTeam: (candidate: ScoredCandidate) => void;
  teamIds: Set<number>;
}

function formatSalary(sal: string): string {
  const num = parseInt(sal.replace(/[$,]/g, ""), 10);
  return num ? `$${num.toLocaleString()}` : "N/A";
}

function CompareBar({
  value,
  max,
  isBest,
  isWorst,
}: {
  value: number;
  max: number;
  isBest: boolean;
  isWorst: boolean;
}) {
  const pct = Math.min((value / max) * 100, 100);
  const color = isBest
    ? "bg-emerald-500"
    : isWorst
      ? "bg-red-400"
      : "bg-blue-500";

  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div
          className={`${color} h-2 rounded-full transition-all`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span
        className={`text-xs font-semibold w-8 text-right ${
          isBest ? "text-emerald-600" : isWorst ? "text-red-500" : "text-gray-600"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function RowLabel({ children }: { children: React.ReactNode }) {
  return (
    <td className="py-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap align-top">
      {children}
    </td>
  );
}

export default function ComparisonView({
  candidates,
  onRemove,
  onClose,
  onAddToTeam,
  teamIds,
}: ComparisonViewProps) {
  if (candidates.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg p-8 text-center animate-fade-in">
          <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
            </svg>
          </div>
          <h3 className="font-bold text-gray-900 mb-2">No Candidates to Compare</h3>
          <p className="text-sm text-gray-500 mb-4">
            Add candidates to the comparison from their card or detail view.
          </p>
          <button onClick={onClose} className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition">
            Close
          </button>
        </div>
      </div>
    );
  }

  const scores = {
    experience: candidates.map((c) => c.scoreBreakdown.experience),
    education: candidates.map((c) => c.scoreBreakdown.education),
    skills: candidates.map((c) => c.scoreBreakdown.skills),
    value: candidates.map((c) => c.scoreBreakdown.value),
    total: candidates.map((c) => c.score),
  };

  const best = (arr: number[]) => Math.max(...arr);
  const worst = (arr: number[]) => Math.min(...arr);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-auto scrollbar-thin animate-fade-in">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Compare Candidates</h2>
            <p className="text-sm text-gray-500">{candidates.length} candidates side by side</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          <table className="w-full">
            <thead>
              <tr>
                <th className="w-32" />
                {candidates.map((c) => (
                  <th key={c.id} className="px-3 pb-4 text-left" style={{ minWidth: 200 }}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <ScoreBadge score={c.score} size="md" />
                        <div>
                          <p className="text-sm font-bold text-gray-900">{c.name}</p>
                          <p className="text-xs text-gray-500 truncate">
                            {c.work_experiences?.[0]?.roleName || "N/A"}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => onRemove(c.id)}
                        className="p-1 hover:bg-red-50 rounded text-gray-400 hover:text-red-500 transition"
                        title="Remove from comparison"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {/* Total Score */}
              <tr>
                <RowLabel>Overall Score</RowLabel>
                {candidates.map((c, i) => (
                  <td key={c.id} className="px-3 py-3">
                    <span
                      className={`text-2xl font-bold ${
                        scores.total[i] === best(scores.total)
                          ? "text-emerald-600"
                          : scores.total[i] === worst(scores.total) && candidates.length > 1
                            ? "text-red-500"
                            : "text-gray-900"
                      }`}
                    >
                      {Math.round(c.score)}
                    </span>
                    <span className="text-sm text-gray-400">/90</span>
                    {scores.total[i] === best(scores.total) && candidates.length > 1 && (
                      <span className="ml-2 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                        BEST
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Experience */}
              <tr>
                <RowLabel>Experience</RowLabel>
                {candidates.map((c, i) => (
                  <td key={c.id} className="px-3 py-3">
                    <CompareBar
                      value={c.scoreBreakdown.experience}
                      max={30}
                      isBest={scores.experience[i] === best(scores.experience) && candidates.length > 1}
                      isWorst={scores.experience[i] === worst(scores.experience) && candidates.length > 1 && best(scores.experience) !== worst(scores.experience)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {c.work_experiences?.length || 0} roles
                    </p>
                  </td>
                ))}
              </tr>

              {/* Education */}
              <tr>
                <RowLabel>Education</RowLabel>
                {candidates.map((c, i) => (
                  <td key={c.id} className="px-3 py-3">
                    <CompareBar
                      value={c.scoreBreakdown.education}
                      max={25}
                      isBest={scores.education[i] === best(scores.education) && candidates.length > 1}
                      isWorst={scores.education[i] === worst(scores.education) && candidates.length > 1 && best(scores.education) !== worst(scores.education)}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {c.education?.highest_level || "N/A"}
                      {c.education?.degrees?.some((d) => d.isTop50) && (
                        <span className="ml-1 text-amber-600 font-semibold">Top 50</span>
                      )}
                    </p>
                  </td>
                ))}
              </tr>

              {/* Skills Score */}
              <tr>
                <RowLabel>Skills Score</RowLabel>
                {candidates.map((c, i) => (
                  <td key={c.id} className="px-3 py-3">
                    <CompareBar
                      value={c.scoreBreakdown.skills}
                      max={25}
                      isBest={scores.skills[i] === best(scores.skills) && candidates.length > 1}
                      isWorst={scores.skills[i] === worst(scores.skills) && candidates.length > 1 && best(scores.skills) !== worst(scores.skills)}
                    />
                  </td>
                ))}
              </tr>

              {/* Value */}
              <tr>
                <RowLabel>Value</RowLabel>
                {candidates.map((c, i) => (
                  <td key={c.id} className="px-3 py-3">
                    <CompareBar
                      value={c.scoreBreakdown.value}
                      max={10}
                      isBest={scores.value[i] === best(scores.value) && candidates.length > 1}
                      isWorst={scores.value[i] === worst(scores.value) && candidates.length > 1 && best(scores.value) !== worst(scores.value)}
                    />
                  </td>
                ))}
              </tr>

              {/* Salary */}
              <tr>
                <RowLabel>Salary Ask</RowLabel>
                {candidates.map((c) => {
                  const sal = parseInt((c.annual_salary_expectation?.["full-time"] || "").replace(/[$,]/g, ""), 10);
                  const allSalaries = candidates.map((x) => parseInt((x.annual_salary_expectation?.["full-time"] || "").replace(/[$,]/g, ""), 10) || 0);
                  const isLowest = sal === Math.min(...allSalaries.filter(Boolean));
                  return (
                    <td key={c.id} className="px-3 py-3">
                      <span className={`text-sm font-semibold ${isLowest && candidates.length > 1 ? "text-emerald-600" : "text-gray-900"}`}>
                        {formatSalary(c.annual_salary_expectation?.["full-time"] || "")}
                      </span>
                      {isLowest && candidates.length > 1 && (
                        <span className="ml-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">
                          LOWEST
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Location */}
              <tr>
                <RowLabel>Location</RowLabel>
                {candidates.map((c) => (
                  <td key={c.id} className="px-3 py-3 text-sm text-gray-700">
                    {c.location || "Not specified"}
                  </td>
                ))}
              </tr>

              {/* Availability */}
              <tr>
                <RowLabel>Availability</RowLabel>
                {candidates.map((c) => (
                  <td key={c.id} className="px-3 py-3 text-sm text-gray-700 capitalize">
                    {c.work_availability?.join(", ") || "N/A"}
                  </td>
                ))}
              </tr>

              {/* Skills */}
              <tr>
                <RowLabel>Skills</RowLabel>
                {candidates.map((c) => {
                  const allSkillSets = candidates.map((x) => new Set(x.skills || []));
                  return (
                    <td key={c.id} className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        {(c.skills || []).map((skill) => {
                          const isUnique = allSkillSets.filter((s) => s.has(skill)).length === 1;
                          const isShared = allSkillSets.filter((s) => s.has(skill)).length === candidates.length;
                          return (
                            <span
                              key={skill}
                              className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                                isUnique
                                  ? "bg-indigo-100 text-indigo-700 ring-1 ring-indigo-300"
                                  : isShared
                                    ? "bg-gray-100 text-gray-500"
                                    : "bg-gray-100 text-gray-600"
                              }`}
                              title={isUnique ? "Unique to this candidate" : isShared ? "All candidates have this" : ""}
                            >
                              {skill}
                              {isUnique && " ★"}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Work Experience */}
              <tr>
                <RowLabel>Experience</RowLabel>
                {candidates.map((c) => (
                  <td key={c.id} className="px-3 py-3">
                    <div className="space-y-1">
                      {c.work_experiences?.slice(0, 4).map((exp, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-medium text-gray-900">{exp.roleName}</span>
                          <span className="text-gray-400 ml-1">@ {exp.company}</span>
                        </div>
                      ))}
                      {(c.work_experiences?.length || 0) > 4 && (
                        <p className="text-xs text-gray-400">+{c.work_experiences.length - 4} more</p>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Education detail */}
              <tr>
                <RowLabel>Degrees</RowLabel>
                {candidates.map((c) => (
                  <td key={c.id} className="px-3 py-3">
                    <div className="space-y-1">
                      {c.education?.degrees?.map((deg, i) => (
                        <div key={i} className="text-xs">
                          <span className="font-medium text-gray-900">{deg.degree} in {deg.subject}</span>
                          <span className="text-gray-400 block">{deg.originalSchool} • {deg.gpa}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Strengths / Weaknesses summary */}
              <tr>
                <RowLabel>Strengths</RowLabel>
                {candidates.map((c) => {
                  const bd = c.scoreBreakdown;
                  const strengths: string[] = [];
                  const weaknesses: string[] = [];

                  if (bd.experience >= 22) strengths.push("Deep experience");
                  else if (bd.experience <= 10) weaknesses.push("Limited experience");

                  if (bd.education >= 18) strengths.push("Strong education");
                  else if (bd.education <= 8) weaknesses.push("Weaker education");

                  if (bd.skills >= 20) strengths.push("Broad skill set");
                  else if (bd.skills <= 10) weaknesses.push("Narrow skills");

                  if (bd.value >= 8) strengths.push("Great value");
                  else if (bd.value <= 2) weaknesses.push("Expensive");

                  if (c.education?.degrees?.some((d) => d.isTop50)) strengths.push("Top-50 school");

                  return (
                    <td key={c.id} className="px-3 py-3">
                      {strengths.length > 0 && (
                        <div className="mb-2">
                          {strengths.map((s) => (
                            <span key={s} className="inline-block text-[10px] font-medium bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded-full mr-1 mb-1">
                              + {s}
                            </span>
                          ))}
                        </div>
                      )}
                      {weaknesses.length > 0 && (
                        <div>
                          {weaknesses.map((w) => (
                            <span key={w} className="inline-block text-[10px] font-medium bg-red-50 text-red-600 px-1.5 py-0.5 rounded-full mr-1 mb-1">
                              − {w}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* Actions */}
              <tr>
                <RowLabel>Actions</RowLabel>
                {candidates.map((c) => (
                  <td key={c.id} className="px-3 py-3">
                    <button
                      onClick={() => onAddToTeam(c)}
                      disabled={teamIds.has(c.id)}
                      className={`w-full py-2 rounded-lg text-xs font-semibold transition ${
                        teamIds.has(c.id)
                          ? "bg-indigo-600 text-white cursor-default"
                          : "bg-gray-900 text-white hover:bg-gray-800"
                      }`}
                    >
                      {teamIds.has(c.id) ? "✓ In Your Team" : "Add to Team"}
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
