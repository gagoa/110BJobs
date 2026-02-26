"use client";

import { useState } from "react";
import { ScoredCandidate } from "@/lib/types";
import ScoreBadge from "./ScoreBadge";

const PRESET_ROLES = [
  "Frontend Engineer",
  "Backend Engineer",
  "Full Stack Engineer",
  "ML / AI Engineer",
  "Data Scientist",
  "DevOps / Infra",
  "Mobile Engineer",
  "Product Manager",
  "Engineering Manager",
  "Designer",
];

interface RoleTagModalProps {
  candidate: ScoredCandidate;
  onConfirm: (candidate: ScoredCandidate, role: string) => void;
  onCancel: () => void;
}

export default function RoleTagModal({ candidate, onConfirm, onCancel }: RoleTagModalProps) {
  const [selected, setSelected] = useState("");
  const [custom, setCustom] = useState("");

  const finalRole = selected === "__custom" ? custom.trim() : selected;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <ScoreBadge score={candidate.score} size="md" />
            <div>
              <h3 className="font-bold text-gray-900">{candidate.name}</h3>
              <p className="text-sm text-gray-500">
                {candidate.work_experiences?.[0]?.roleName || "Candidate"}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm font-semibold text-gray-900 mb-3">
            What role are you hiring them for?
          </p>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {PRESET_ROLES.map((role) => (
              <button
                key={role}
                onClick={() => { setSelected(role); setCustom(""); }}
                className={`px-3 py-2 rounded-lg text-sm font-medium text-left transition ${
                  selected === role
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200"
                }`}
              >
                {role}
              </button>
            ))}
          </div>

          <div className="mt-3">
            <button
              onClick={() => setSelected("__custom")}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition mb-2 ${
                selected === "__custom"
                  ? "bg-indigo-100 text-indigo-700 border border-indigo-300"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              Custom role...
            </button>
            {selected === "__custom" && (
              <input
                autoFocus
                type="text"
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="e.g. Solutions Architect"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            )}
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => finalRole && onConfirm(candidate, finalRole)}
            disabled={!finalRole}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          >
            Add to Team
          </button>
        </div>
      </div>
    </div>
  );
}
