"use client";

import { useState } from "react";

interface RecipeSearchProps {
  onSearch: (query: string, filters: SearchFilters) => void;
  isLoading?: boolean;
}

interface SearchFilters {
  cuisine?: string;
  diet?: string;
  maxReadyTime?: number;
}

const CUISINES = [
  "African", "American", "Chinese", "French", "Indian", "Italian",
  "Japanese", "Korean", "Mexican", "Mediterranean", "Thai",
];

const DIETS = [
  "Gluten Free", "Ketogenic", "Vegetarian", "Vegan",
  "Pescetarian", "Paleo", "Whole30",
];

export default function RecipeSearch({ onSearch, isLoading }: RecipeSearchProps) {
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [cuisine, setCuisine] = useState("");
  const [diet, setDiet] = useState("");
  const [maxReadyTime, setMaxReadyTime] = useState<number | undefined>();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query, {
      cuisine: cuisine || undefined,
      diet: diet || undefined,
      maxReadyTime,
    });
  };

  const activeFilterCount = [cuisine, diet, maxReadyTime].filter(Boolean).length;

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search recipes..."
            className="input-field !pl-10"
          />
        </div>
        <button type="submit" disabled={isLoading} className="btn-primary shrink-0">
          {isLoading ? (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            "Search"
          )}
        </button>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary shrink-0 relative ${showFilters ? "!border-primary-300 !bg-primary-50" : ""}`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
          </svg>
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary-600 text-white text-2xs rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white rounded-xl border border-gray-100 animate-slide-down">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Cuisine
            </label>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="input-field"
            >
              <option value="">Any</option>
              {CUISINES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Diet
            </label>
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="input-field"
            >
              <option value="">Any</option>
              {DIETS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Max Time (min)
            </label>
            <input
              type="number"
              value={maxReadyTime || ""}
              onChange={(e) =>
                setMaxReadyTime(e.target.value ? parseInt(e.target.value) : undefined)
              }
              placeholder="Any"
              className="input-field"
            />
          </div>
        </div>
      )}
    </form>
  );
}
