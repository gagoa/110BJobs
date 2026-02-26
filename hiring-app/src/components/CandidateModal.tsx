"use client";

import { ScoredCandidate } from "@/lib/types";
import ScoreBadge from "./ScoreBadge";

interface CandidateModalProps {
  candidate: ScoredCandidate;
  isSelected: boolean;
  isComparing: boolean;
  isSaved: boolean;
  onToggleSelect: (candidate: ScoredCandidate) => void;
  onToggleCompare: (candidate: ScoredCandidate) => void;
  onToggleSave: (candidate: ScoredCandidate) => void;
  onClose: () => void;
}

function formatSalary(sal: string): string {
  const num = parseInt(sal.replace(/[$,]/g, ""), 10);
  if (!num) return "Not specified";
  return `$${num.toLocaleString()}`;
}

function ScoreBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = Math.min((value / max) * 100, 100);
  const color =
    pct >= 80 ? "bg-emerald-500" : pct >= 60 ? "bg-blue-500" : pct >= 40 ? "bg-amber-500" : "bg-gray-400";

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-gray-500 w-24 text-right">{label}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-2">
        <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-medium text-gray-700 w-10">
        {value}/{max}
      </span>
    </div>
  );
}

export default function CandidateModal({
  candidate,
  isSelected,
  isComparing,
  isSaved,
  onToggleSelect,
  onToggleCompare,
  onToggleSave,
  onClose,
}: CandidateModalProps) {
  const salary = candidate.annual_salary_expectation?.["full-time"] || "";
  const bd = candidate.scoreBreakdown;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto scrollbar-thin animate-fade-in">
        <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <ScoreBadge score={candidate.score} size="lg" showLabel />
            <div>
              <h2 className="text-xl font-bold text-gray-900">{candidate.name}</h2>
              <p className="text-sm text-gray-500">
                {candidate.location || "Location not specified"}
                {candidate.similarity !== undefined && candidate.similarity > 0 && (
                  <span className="ml-2 text-indigo-600 font-medium">
                    {(candidate.similarity * 100).toFixed(0)}% search match
                  </span>
                )}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition">
            <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Score breakdown */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Score Breakdown</h3>
            <div className="space-y-2">
              <ScoreBar label="Experience" value={bd.experience} max={30} />
              <ScoreBar label="Education" value={bd.education} max={25} />
              <ScoreBar label="Skills" value={bd.skills} max={25} />
              <ScoreBar label="Value" value={bd.value} max={10} />
            </div>
          </div>

          {/* Contact & Basics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Salary Expectation</p>
              <p className="font-semibold text-gray-900">{formatSalary(salary)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Availability</p>
              <p className="font-semibold text-gray-900 capitalize">
                {candidate.work_availability?.join(", ") || "Not specified"}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Email</p>
              <p className="font-medium text-gray-700 text-sm truncate">{candidate.email}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 mb-1">Phone</p>
              <p className="font-medium text-gray-700 text-sm">{candidate.phone || "N/A"}</p>
            </div>
          </div>

          {/* Work Experience */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Work Experience ({candidate.work_experiences?.length || 0})
            </h3>
            <div className="space-y-2">
              {candidate.work_experiences?.map((exp, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 text-xs font-bold">
                    {i + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{exp.roleName}</p>
                    <p className="text-xs text-gray-500">{exp.company}</p>
                  </div>
                </div>
              ))}
              {(!candidate.work_experiences || candidate.work_experiences.length === 0) && (
                <p className="text-sm text-gray-400 italic">No work experience listed</p>
              )}
            </div>
          </div>

          {/* Education */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Education</h3>
            <div className="space-y-2">
              {candidate.education?.degrees?.map((deg, i) => (
                <div key={i} className="bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-gray-900">
                      {deg.degree} in {deg.subject}
                    </p>
                    {deg.isTop50 && (
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded-full">
                        TOP 50
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {deg.originalSchool} • {deg.gpa} • {deg.startDate}–{deg.endDate}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {candidate.skills?.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-medium px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700"
                >
                  {skill}
                </span>
              ))}
              {(!candidate.skills || candidate.skills.length === 0) && (
                <p className="text-sm text-gray-400 italic">No skills listed</p>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => onToggleSave(candidate)}
              className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                isSaved
                  ? "bg-amber-100 text-amber-600 border border-amber-300"
                  : "bg-gray-100 text-gray-700 hover:bg-amber-50 hover:text-amber-600"
              }`}
              title={isSaved ? "Remove from saved" : "Save for later"}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
              </svg>
            </button>
            <button
              onClick={() => onToggleCompare(candidate)}
              className={`py-3 px-4 rounded-xl text-sm font-semibold transition-all ${
                isComparing
                  ? "bg-amber-100 text-amber-700 border border-amber-300"
                  : "bg-gray-100 text-gray-700 hover:bg-amber-50 hover:text-amber-700"
              }`}
            >
              {isComparing ? "Comparing" : "Compare"}
            </button>
            <button
              onClick={() => onToggleSelect(candidate)}
              className={`flex-1 py-3 rounded-xl text-sm font-semibold transition-all ${
                isSelected
                  ? "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/25"
                  : "bg-gray-900 text-white hover:bg-gray-800"
              }`}
            >
              {isSelected ? "✓ Remove from Team" : "Add to Team (5 max)"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
