"use client";

import { useState } from "react";
import { ScoredCandidate } from "@/lib/types";
import ScoreBadge from "./ScoreBadge";

interface TeamPanelProps {
  team: ScoredCandidate[];
  saved: ScoredCandidate[];
  roleMap: Record<number, string>;
  onRemove: (id: number) => void;
  onRemoveSaved: (id: number) => void;
  onAddToTeamFromSaved: (candidate: ScoredCandidate) => void;
  onViewDetail: (candidate: ScoredCandidate) => void;
  onShowSummary: () => void;
}

function formatSalary(sal: string): string {
  const num = parseInt(sal.replace(/[$,]/g, ""), 10);
  return num ? `$${(num / 1000).toFixed(0)}k` : "N/A";
}

export default function TeamPanel({
  team,
  saved,
  roleMap,
  onRemove,
  onRemoveSaved,
  onAddToTeamFromSaved,
  onViewDetail,
  onShowSummary,
}: TeamPanelProps) {
  const [tab, setTab] = useState<"team" | "saved">("team");

  const totalSalary = team.reduce((sum, c) => {
    const sal = parseInt(
      (c.annual_salary_expectation?.["full-time"] || "").replace(/[$,]/g, ""),
      10
    );
    return sum + (sal || 0);
  }, 0);

  const allSkills = new Set(team.flatMap((c) => c.skills || []));
  const allLocations = new Set(team.map((c) => c.location).filter(Boolean));
  const avgScore = team.length > 0
    ? Math.round(team.reduce((sum, c) => sum + c.score, 0) / team.length)
    : 0;

  const teamIds = new Set(team.map((c) => c.id));

  return (
    <div className="h-full flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setTab("team")}
          className={`flex-1 py-3 text-sm font-semibold transition ${
            tab === "team"
              ? "text-indigo-600 border-b-2 border-indigo-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Team ({team.length}/5)
        </button>
        <button
          onClick={() => setTab("saved")}
          className={`flex-1 py-3 text-sm font-semibold transition relative ${
            tab === "saved"
              ? "text-amber-600 border-b-2 border-amber-500"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Saved
          {saved.length > 0 && (
            <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              tab === "saved" ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"
            }`}>
              {saved.length}
            </span>
          )}
        </button>
      </div>

      {/* Team tab */}
      {tab === "team" && (
        <>
          <div className="px-5 py-3 border-b border-gray-50">
            <div className="w-full bg-gray-100 rounded-full h-1.5">
              <div
                className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${(team.length / 5) * 100}%` }}
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
            {team.length === 0 && (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-500">Search and add candidates</p>
                <p className="text-xs text-gray-400 mt-1">Build your dream team of 5</p>
              </div>
            )}

            {team.map((member) => (
              <div
                key={member.id}
                className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm hover:shadow-md transition cursor-pointer"
                onClick={() => onViewDetail(member)}
              >
                <div className="flex items-center gap-2.5">
                  <ScoreBadge score={member.score} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{member.name}</p>
                    {roleMap[member.id] && (
                      <p className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full inline-block mb-0.5">
                        {roleMap[member.id]}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 truncate">
                      {member.work_experiences?.[0]?.roleName || "No role"} •{" "}
                      {formatSalary(member.annual_salary_expectation?.["full-time"] || "")}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(member.id);
                    }}
                    className="p-1 hover:bg-red-50 rounded-md transition text-gray-400 hover:text-red-500"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {team.length > 0 && (
            <div className="border-t border-gray-100 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-gray-500">Budget</p>
                  <p className="font-bold text-gray-900">${(totalSalary / 1000).toFixed(0)}k</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-gray-500">Avg Score</p>
                  <p className="font-bold text-gray-900">{avgScore}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-gray-500">Skills</p>
                  <p className="font-bold text-gray-900">{allSkills.size}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-gray-500">Locations</p>
                  <p className="font-bold text-gray-900">{allLocations.size}</p>
                </div>
              </div>

              {team.length === 5 && (
                <button
                  onClick={onShowSummary}
                  className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-sm font-bold hover:from-indigo-700 hover:to-purple-700 transition shadow-lg shadow-indigo-500/25"
                >
                  View Team Summary
                </button>
              )}
            </div>
          )}
        </>
      )}

      {/* Saved tab */}
      {tab === "saved" && (
        <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-3">
          {saved.length === 0 && (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-400" viewBox="0 0 24 24" fill="none" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
                </svg>
              </div>
              <p className="text-sm text-gray-500">No saved candidates</p>
              <p className="text-xs text-gray-400 mt-1">Bookmark candidates to come back to them later</p>
            </div>
          )}

          {saved.map((member) => (
            <div
              key={member.id}
              className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm hover:shadow-md transition cursor-pointer"
              onClick={() => onViewDetail(member)}
            >
              <div className="flex items-center gap-2.5">
                <ScoreBadge score={member.score} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{member.name}</p>
                  <p className="text-xs text-gray-500 truncate">
                    {member.work_experiences?.[0]?.roleName || "No role"} •{" "}
                    {formatSalary(member.annual_salary_expectation?.["full-time"] || "")}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {!teamIds.has(member.id) && team.length < 5 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToTeamFromSaved(member);
                      }}
                      className="p-1 hover:bg-indigo-50 rounded-md transition text-gray-400 hover:text-indigo-600"
                      title="Add to team"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </button>
                  )}
                  {teamIds.has(member.id) && (
                    <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full">
                      In team
                    </span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveSaved(member.id);
                    }}
                    className="p-1 hover:bg-red-50 rounded-md transition text-gray-400 hover:text-red-500"
                    title="Remove from saved"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
