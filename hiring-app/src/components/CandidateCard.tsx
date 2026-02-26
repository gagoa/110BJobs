"use client";

import { ScoredCandidate } from "@/lib/types";
import ScoreBadge from "./ScoreBadge";

interface CandidateCardProps {
  candidate: ScoredCandidate;
  isSelected: boolean;
  isComparing: boolean;
  isSaved: boolean;
  onToggleSelect: (candidate: ScoredCandidate) => void;
  onViewDetail: (candidate: ScoredCandidate) => void;
  onToggleCompare: (candidate: ScoredCandidate) => void;
  onToggleSave: (candidate: ScoredCandidate) => void;
  rank?: number;
}

function formatSalary(sal: string): string {
  const num = parseInt(sal.replace(/[$,]/g, ""), 10);
  if (!num) return "N/A";
  return `$${(num / 1000).toFixed(0)}k`;
}

export default function CandidateCard({
  candidate,
  isSelected,
  isComparing,
  isSaved,
  onToggleSelect,
  onViewDetail,
  onToggleCompare,
  onToggleSave,
  rank,
}: CandidateCardProps) {
  const salary = candidate.annual_salary_expectation?.["full-time"] || "";
  const topRole = candidate.work_experiences?.[0]?.roleName || "No experience listed";
  const topCompany = candidate.work_experiences?.[0]?.company || "";
  const hasTop50 = candidate.education?.degrees?.some((d) => d.isTop50);

  return (
    <div
      className={`group relative bg-white rounded-xl border transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer ${
        isSelected
          ? "border-indigo-400 ring-2 ring-indigo-500/20 shadow-md"
          : "border-gray-200 shadow-sm"
      }`}
      onClick={() => onViewDetail(candidate)}
    >
      {rank !== undefined && (
        <div className="absolute -top-2 -left-2 w-6 h-6 bg-indigo-600 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-sm z-10">
          {rank}
        </div>
      )}

      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        {candidate.similarity !== undefined && candidate.similarity > 0 && (
          <span className="text-[10px] font-medium text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full">
            {(candidate.similarity * 100).toFixed(0)}% match
          </span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleSave(candidate); }}
          className={`p-1 rounded-md transition ${
            isSaved ? "text-amber-500 hover:text-amber-600" : "text-gray-300 hover:text-amber-400 opacity-0 group-hover:opacity-100"
          }`}
          title={isSaved ? "Remove from saved" : "Save for later"}
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
          </svg>
        </button>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-3 mb-3">
          <ScoreBadge score={candidate.score} size="md" />
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 truncate">{candidate.name}</h3>
            <p className="text-sm text-gray-500 truncate">{topRole}</p>
            {topCompany && (
              <p className="text-xs text-gray-400 truncate">at {topCompany}</p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-3">
          {candidate.skills?.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600"
            >
              {skill}
            </span>
          ))}
          {(candidate.skills?.length || 0) > 3 && (
            <span className="text-[11px] text-gray-400 px-1 py-0.5">
              +{candidate.skills.length - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-3">
            {candidate.location && (
              <span className="flex items-center gap-1">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                </svg>
                {candidate.location}
              </span>
            )}
            <span>{formatSalary(salary)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            {hasTop50 && (
              <span className="text-[10px] font-semibold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-full">
                Top 50
              </span>
            )}
            <span>{candidate.work_experiences?.length || 0} exp</span>
          </div>
        </div>

        <div className="mt-3 flex gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(candidate);
            }}
            className={`py-2 px-3 rounded-lg text-sm font-medium transition-all ${
              isComparing
                ? "bg-amber-100 text-amber-700 border border-amber-300"
                : "bg-gray-50 text-gray-500 hover:bg-amber-50 hover:text-amber-700 border border-gray-200"
            }`}
            title={isComparing ? "Remove from comparison" : "Add to comparison"}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSelect(candidate);
            }}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              isSelected
                ? "bg-indigo-600 text-white hover:bg-indigo-700"
                : "bg-gray-50 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200"
            }`}
          >
            {isSelected ? "✓ In Your Team" : "Add to Team"}
          </button>
        </div>
      </div>
    </div>
  );
}
