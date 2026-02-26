"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { ScoredCandidate } from "@/lib/types";
import CandidateCard from "@/components/CandidateCard";
import CandidateModal from "@/components/CandidateModal";
import TeamPanel from "@/components/TeamPanel";
import TeamSummary from "@/components/TeamSummary";
import Filters from "@/components/Filters";
import ComparisonView from "@/components/ComparisonView";
import RoleTagModal from "@/components/RoleTagModal";

interface FilterOptions {
  locations: string[];
  skills: string[];
  educationLevels: string[];
  salaryRange: { min: number; max: number };
  totalCandidates: number;
}

export default function Home() {
  const [candidates, setCandidates] = useState<ScoredCandidate[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [embeddingsReady, setEmbeddingsReady] = useState(false);
  const [embeddingsLoading, setEmbeddingsLoading] = useState(false);
  const [filterOptions, setFilterOptions] = useState<FilterOptions | null>(null);
  const [activeFilters, setActiveFilters] = useState<Record<string, unknown>>({});
  const [team, setTeam] = useState<ScoredCandidate[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("hireai_team") || "[]"); } catch { return []; }
  });
  const [roleMap, setRoleMap] = useState<Record<number, string>>(() => {
    if (typeof window === "undefined") return {};
    try { return JSON.parse(localStorage.getItem("hireai_roleMap") || "{}"); } catch { return {}; }
  });
  const [selectedCandidate, setSelectedCandidate] = useState<ScoredCandidate | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [sortBy, setSortBy] = useState("score");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [isSearchMode, setIsSearchMode] = useState(false);
  const [correctedQuery, setCorrectedQuery] = useState<string | null>(null);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  // Comparison state
  const [compareList, setCompareList] = useState<ScoredCandidate[]>([]);
  const [showComparison, setShowComparison] = useState(false);

  // Saved / bookmarked candidates
  const [saved, setSaved] = useState<ScoredCandidate[]>(() => {
    if (typeof window === "undefined") return [];
    try { return JSON.parse(localStorage.getItem("hireai_saved") || "[]"); } catch { return []; }
  });

  // Role tag modal state
  const [pendingTeamAdd, setPendingTeamAdd] = useState<ScoredCandidate | null>(null);

  const compareIds = new Set(compareList.map((c) => c.id));
  const teamIds = new Set(team.map((c) => c.id));
  const savedIds = new Set(saved.map((c) => c.id));

  // Persist to localStorage
  useEffect(() => { localStorage.setItem("hireai_team", JSON.stringify(team)); }, [team]);
  useEffect(() => { localStorage.setItem("hireai_roleMap", JSON.stringify(roleMap)); }, [roleMap]);
  useEffect(() => { localStorage.setItem("hireai_saved", JSON.stringify(saved)); }, [saved]);

  // Load filter options
  useEffect(() => {
    fetch("/api/candidates?filtersOnly=true")
      .then((r) => r.json())
      .then(setFilterOptions)
      .catch(console.error);
  }, []);

  // Load candidates
  const loadCandidates = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "50",
      sortBy,
    });

    if (activeFilters.salaryMin) params.set("salaryMin", String(activeFilters.salaryMin));
    if (activeFilters.salaryMax) params.set("salaryMax", String(activeFilters.salaryMax));
    if ((activeFilters.availability as string[])?.length)
      params.set("availability", (activeFilters.availability as string[]).join(","));
    if ((activeFilters.locations as string[])?.length)
      params.set("locations", (activeFilters.locations as string[]).join(","));
    if ((activeFilters.skills as string[])?.length)
      params.set("skills", (activeFilters.skills as string[]).join(","));
    if ((activeFilters.education as string[])?.length)
      params.set("education", (activeFilters.education as string[]).join(","));
    if (activeFilters.minExperience)
      params.set("minExperience", String(activeFilters.minExperience));

    try {
      const res = await fetch(`/api/candidates?${params}`);
      const data = await res.json();
      setCandidates(data.candidates);
      setTotal(data.total);
      setTotalPages(data.totalPages);
      setIsSearchMode(false);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, activeFilters]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      loadCandidates();
    }
  }, [loadCandidates, searchQuery]);

  // Vector search
  const handleSearch = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setIsSearchMode(false);
        loadCandidates();
        return;
      }

      setSearching(true);
      setIsSearchMode(true);

      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query, filters: activeFilters }),
        });
        const data = await res.json();

        if (data.error) {
          console.error(data.error);
          return;
        }

        setCandidates(data.candidates);
        setTotal(data.total);
        setEmbeddingsReady(data.embeddingsReady);
        setCorrectedQuery(data.correctedQuery || null);
      } catch (e) {
        console.error(e);
      } finally {
        setSearching(false);
      }
    },
    [activeFilters, loadCandidates]
  );

  const debouncedSearch = useCallback(
    (query: string) => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
      searchTimeout.current = setTimeout(() => handleSearch(query), 600);
    },
    [handleSearch]
  );

  // Pre-generate embeddings
  const preloadEmbeddings = async () => {
    setEmbeddingsLoading(true);
    try {
      const res = await fetch("/api/generate-embeddings", { method: "POST" });
      const data = await res.json();
      if (data.success) setEmbeddingsReady(true);
    } catch (e) {
      console.error(e);
    } finally {
      setEmbeddingsLoading(false);
    }
  };

  // Team: open role tag modal instead of adding directly
  const initiateTeamAdd = (candidate: ScoredCandidate) => {
    if (teamIds.has(candidate.id)) {
      // Remove from team
      setTeam((prev) => prev.filter((c) => c.id !== candidate.id));
      setRoleMap((prev) => {
        const next = { ...prev };
        delete next[candidate.id];
        return next;
      });
    } else if (team.length < 5) {
      setPendingTeamAdd(candidate);
    }
  };

  const confirmTeamAdd = (candidate: ScoredCandidate, role: string) => {
    setTeam((prev) => [...prev, candidate]);
    setRoleMap((prev) => ({ ...prev, [candidate.id]: role }));
    setPendingTeamAdd(null);
  };

  // Save / bookmark
  const toggleSave = (candidate: ScoredCandidate) => {
    setSaved((prev) =>
      prev.find((c) => c.id === candidate.id)
        ? prev.filter((c) => c.id !== candidate.id)
        : [...prev, candidate]
    );
  };

  // Compare
  const toggleCompare = (candidate: ScoredCandidate) => {
    setCompareList((prev) => {
      if (prev.find((c) => c.id === candidate.id)) {
        return prev.filter((c) => c.id !== candidate.id);
      }
      return [...prev, candidate];
    });
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Left: Filters sidebar */}
      <div
        className={`${
          showFilters ? "w-72" : "w-0"
        } transition-all duration-300 overflow-hidden border-r border-gray-200 bg-white shrink-0`}
      >
        <div className="w-72 h-full overflow-y-auto scrollbar-thin p-4">
          <Filters
            options={filterOptions}
            onApply={(f) => {
              setActiveFilters(f);
              setPage(1);
              if (searchQuery.trim()) handleSearch(searchQuery);
            }}
            activeFilters={activeFilters}
          />
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-4">
            <span className="text-lg font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent select-none mr-1">
              Hirecor
            </span>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg transition ${
                showFilters ? "bg-indigo-100 text-indigo-600" : "hover:bg-gray-100 text-gray-500"
              }`}
              title="Toggle filters"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75"
                />
              </svg>
            </button>

            <div className="flex-1 relative">
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  debouncedSearch(e.target.value);
                }}
                placeholder="Search for role type — e.g. 'fullstack engineer from top university with React experience'"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder:text-gray-400"
              />
              {searching && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!embeddingsReady && !embeddingsLoading && (
                <button
                  onClick={preloadEmbeddings}
                  className="px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-medium hover:bg-indigo-100 transition whitespace-nowrap"
                >
                  Preload AI Search
                </button>
              )}
              {embeddingsLoading && (
                <span className="text-xs text-indigo-600 flex items-center gap-1.5 whitespace-nowrap">
                  <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  Generating embeddings...
                </span>
              )}
              {embeddingsReady && (
                <span className="text-xs text-emerald-600 font-medium whitespace-nowrap">AI Ready</span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-4">
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-900">{total}</span> candidates
                {isSearchMode && searchQuery && (
                  <span className="text-indigo-600 ml-1">matching &quot;{searchQuery}&quot;</span>
                )}
                {correctedQuery && (
                  <span className="ml-2 text-xs text-gray-400">
                    (searched as &quot;<span className="text-gray-600 font-medium">{correctedQuery}</span>&quot;)
                  </span>
                )}
              </p>
              {compareList.length > 0 && (
                <button
                  onClick={() => setShowComparison(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-semibold hover:bg-amber-100 transition"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                  </svg>
                  Compare ({compareList.length})
                </button>
              )}
            </div>
            {!isSearchMode && (
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Sort:</label>
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="score">Score (High to Low)</option>
                  <option value="salary-asc">Salary (Low to High)</option>
                  <option value="salary-desc">Salary (High to Low)</option>
                  <option value="experience">Experience</option>
                </select>
              </div>
            )}
          </div>
        </header>

        {/* Candidate grid */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
          {loading && !isSearchMode ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 animate-pulse">
                  <div className="flex gap-3 mb-3">
                    <div className="w-11 h-11 bg-gray-200 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-2/3" />
                      <div className="h-3 bg-gray-100 rounded w-1/2" />
                    </div>
                  </div>
                  <div className="flex gap-1.5 mb-3">
                    <div className="h-5 bg-gray-100 rounded-full w-16" />
                    <div className="h-5 bg-gray-100 rounded-full w-20" />
                  </div>
                  <div className="h-8 bg-gray-100 rounded-lg" />
                </div>
              ))}
            </div>
          ) : candidates.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15.182 16.318A4.486 4.486 0 0012.016 15a4.486 4.486 0 00-3.198 1.318M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z"
                  />
                </svg>
              </div>
              <p className="text-gray-500 font-medium">No candidates match your criteria</p>
              <p className="text-sm text-gray-400 mt-1">Try adjusting your filters or search query</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {candidates.map((c, i) => (
                  <CandidateCard
                    key={c.id}
                    candidate={c}
                    isSelected={teamIds.has(c.id)}
                    isComparing={compareIds.has(c.id)}
                    isSaved={savedIds.has(c.id)}
                    onToggleSelect={initiateTeamAdd}
                    onViewDetail={setSelectedCandidate}
                    onToggleCompare={toggleCompare}
                    onToggleSave={toggleSave}
                    rank={isSearchMode ? i + 1 : undefined}
                  />
                ))}
              </div>

              {/* Pagination */}
              {!isSearchMode && totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
                  >
                    Prev
                  </button>
                  <span className="text-sm text-gray-500 px-3">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm disabled:opacity-40 hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right: Team panel */}
      <div className="w-80 border-l border-gray-200 bg-white shrink-0">
        <TeamPanel
          team={team}
          saved={saved}
          roleMap={roleMap}
          onRemove={(id) => {
            setTeam((prev) => prev.filter((c) => c.id !== id));
            setRoleMap((prev) => {
              const next = { ...prev };
              delete next[id];
              return next;
            });
          }}
          onRemoveSaved={(id) => setSaved((prev) => prev.filter((c) => c.id !== id))}
          onAddToTeamFromSaved={initiateTeamAdd}
          onViewDetail={setSelectedCandidate}
          onShowSummary={() => setShowSummary(true)}
        />
      </div>

      {/* Modals */}
      {selectedCandidate && (
        <CandidateModal
          candidate={selectedCandidate}
          isSelected={teamIds.has(selectedCandidate.id)}
          isComparing={compareIds.has(selectedCandidate.id)}
          isSaved={savedIds.has(selectedCandidate.id)}
          onToggleSelect={initiateTeamAdd}
          onToggleCompare={toggleCompare}
          onToggleSave={toggleSave}
          onClose={() => setSelectedCandidate(null)}
        />
      )}

      {pendingTeamAdd && (
        <RoleTagModal
          candidate={pendingTeamAdd}
          onConfirm={confirmTeamAdd}
          onCancel={() => setPendingTeamAdd(null)}
        />
      )}

      {showComparison && (
        <ComparisonView
          candidates={compareList}
          onRemove={(id) => setCompareList((prev) => prev.filter((c) => c.id !== id))}
          onClose={() => setShowComparison(false)}
          onAddToTeam={initiateTeamAdd}
          teamIds={teamIds}
        />
      )}

      {showSummary && (
        <TeamSummary team={team} roleMap={roleMap} onClose={() => setShowSummary(false)} />
      )}
    </div>
  );
}
