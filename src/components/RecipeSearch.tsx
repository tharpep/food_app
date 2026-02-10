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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search recipes..."
          className="input-field flex-1"
        />
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? "Searching..." : "Search"}
        </button>
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary"
        >
          Filters
        </button>
      </div>

      {showFilters && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Cuisine
            </label>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="input-field"
            >
              <option value="">Any</option>
              {CUISINES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Diet
            </label>
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="input-field"
            >
              <option value="">Any</option>
              {DIETS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Time (min)
            </label>
            <input
              type="number"
              value={maxReadyTime || ""}
              onChange={(e) =>
                setMaxReadyTime(
                  e.target.value ? parseInt(e.target.value) : undefined
                )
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
