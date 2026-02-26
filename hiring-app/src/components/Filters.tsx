"use client";

import { useState } from "react";

interface FilterOptions {
  locations: string[];
  skills: string[];
  educationLevels: string[];
  salaryRange: { min: number; max: number };
}

interface FiltersProps {
  options: FilterOptions | null;
  onApply: (filters: Record<string, unknown>) => void;
  activeFilters: Record<string, unknown>;
}

function MultiSelect({
  label,
  options,
  selected,
  onChange,
  searchable,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (v: string[]) => void;
  searchable?: boolean;
}) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = searchable
    ? options.filter((o) => o.toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
        {label}
        {selected.length > 0 && (
          <span className="ml-1.5 text-indigo-600 normal-case">({selected.length})</span>
        )}
      </label>
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left px-3 py-2 border border-gray-200 rounded-lg text-sm text-gray-700 hover:border-gray-300 transition flex justify-between items-center"
      >
        <span className="truncate">
          {selected.length === 0
            ? `All ${label.toLowerCase()}`
            : selected.length <= 2
              ? selected.join(", ")
              : `${selected.length} selected`}
        </span>
        <svg
          className={`w-4 h-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>
      {open && (
        <div className="mt-1 border border-gray-200 rounded-lg shadow-lg bg-white max-h-48 overflow-y-auto scrollbar-thin z-20 relative">
          {searchable && (
            <div className="sticky top-0 bg-white p-2 border-b">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full px-2 py-1 text-sm border border-gray-200 rounded"
              />
            </div>
          )}
          {filtered.slice(0, 50).map((opt) => (
            <label
              key={opt}
              className="flex items-center gap-2 px-3 py-1.5 hover:bg-gray-50 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={(e) => {
                  onChange(
                    e.target.checked
                      ? [...selected, opt]
                      : selected.filter((s) => s !== opt)
                  );
                }}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700 truncate">{opt}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Filters({ options, onApply, activeFilters }: FiltersProps) {
  const [salaryMin, setSalaryMin] = useState<number>(activeFilters.salaryMin as number || 0);
  const [salaryMax, setSalaryMax] = useState<number>(activeFilters.salaryMax as number || 150000);
  const [availability, setAvailability] = useState<string[]>(activeFilters.availability as string[] || []);
  const [locations, setLocations] = useState<string[]>(activeFilters.locations as string[] || []);
  const [skills, setSkills] = useState<string[]>(activeFilters.skills as string[] || []);
  const [education, setEducation] = useState<string[]>(activeFilters.education as string[] || []);
  const [minExperience, setMinExperience] = useState<number>(activeFilters.minExperience as number || 0);

  const apply = () => {
    onApply({
      salaryMin,
      salaryMax: salaryMax >= 150000 ? 999999 : salaryMax,
      availability,
      locations,
      skills,
      education,
      minExperience,
    });
  };

  const clear = () => {
    setSalaryMin(0);
    setSalaryMax(150000);
    setAvailability([]);
    setLocations([]);
    setSkills([]);
    setEducation([]);
    setMinExperience(0);
    onApply({});
  };

  const hasFilters =
    salaryMin > 0 ||
    salaryMax < 150000 ||
    availability.length > 0 ||
    locations.length > 0 ||
    skills.length > 0 ||
    education.length > 0 ||
    minExperience > 0;

  if (!options) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">Filters</h3>
        {hasFilters && (
          <button onClick={clear} className="text-xs text-indigo-600 hover:text-indigo-800 font-medium">
            Clear all
          </button>
        )}
      </div>

      {/* Salary Range */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
          Salary Range
        </label>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            value={salaryMin}
            onChange={(e) => setSalaryMin(Number(e.target.value))}
            placeholder="Min"
            className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm"
            step={5000}
          />
          <span className="text-gray-400 text-xs">to</span>
          <input
            type="number"
            value={salaryMax}
            onChange={(e) => setSalaryMax(Number(e.target.value))}
            placeholder="Max"
            className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm"
            step={5000}
          />
        </div>
      </div>

      {/* Availability */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
          Availability
        </label>
        <div className="flex gap-2">
          {["full-time", "part-time"].map((a) => (
            <button
              key={a}
              onClick={() =>
                setAvailability(
                  availability.includes(a) ? availability.filter((x) => x !== a) : [...availability, a]
                )
              }
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition ${
                availability.includes(a)
                  ? "bg-indigo-100 text-indigo-700 border border-indigo-300"
                  : "bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100"
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Min Experience */}
      <div>
        <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
          Min. Experience ({minExperience}+ roles)
        </label>
        <input
          type="range"
          min={0}
          max={10}
          value={minExperience}
          onChange={(e) => setMinExperience(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
      </div>

      <MultiSelect
        label="Education"
        options={options.educationLevels}
        selected={education}
        onChange={setEducation}
      />

      <MultiSelect
        label="Skills"
        options={options.skills}
        selected={skills}
        onChange={setSkills}
        searchable
      />

      <MultiSelect
        label="Location"
        options={options.locations}
        selected={locations}
        onChange={setLocations}
        searchable
      />

      <button
        onClick={apply}
        className="w-full py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-semibold hover:bg-indigo-700 transition shadow-sm"
      >
        Apply Filters
      </button>
    </div>
  );
}
