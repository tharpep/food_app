"use client";

import { useState } from "react";
import { MEAL_TYPES, MealType } from "@/types";

interface GeneratePlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (options: GenerateOptions) => void;
  isLoading?: boolean;
}

export interface GenerateOptions {
  startDate: string;
  days: number;
  mealsPerDay: MealType[];
  preferences: {
    dietaryRestrictions: string[];
    cuisinePreferences: string[];
    maxPrepTime?: number;
    notes: string;
  };
}

export default function GeneratePlanModal({
  isOpen,
  onClose,
  onGenerate,
  isLoading,
}: GeneratePlanModalProps) {
  const today = new Date().toISOString().split("T")[0];
  const [startDate, setStartDate] = useState(today);
  const [days, setDays] = useState(7);
  const [mealsPerDay, setMealsPerDay] = useState<MealType[]>([
    "breakfast",
    "lunch",
    "dinner",
  ]);
  const [restrictions, setRestrictions] = useState("");
  const [cuisines, setCuisines] = useState("");
  const [maxPrepTime, setMaxPrepTime] = useState<string>("");
  const [notes, setNotes] = useState("");

  if (!isOpen) return null;

  const toggleMeal = (meal: MealType) => {
    setMealsPerDay((prev) =>
      prev.includes(meal) ? prev.filter((m) => m !== meal) : [...prev, meal]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate({
      startDate,
      days,
      mealsPerDay,
      preferences: {
        dietaryRestrictions: restrictions
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        cuisinePreferences: cuisines
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        maxPrepTime: maxPrepTime ? parseInt(maxPrepTime) : undefined,
        notes,
      },
    });
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div
          className="bg-white rounded-t-2xl sm:rounded-2xl shadow-overlay w-full sm:max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up sm:animate-scale-in"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle bar (mobile) */}
          <div className="sm:hidden flex justify-center pt-3 pb-1">
            <div className="w-8 h-1 rounded-full bg-gray-200" />
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-gray-900">Generate Meal Plan</h2>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">
                    Duration
                  </label>
                  <select
                    value={days}
                    onChange={(e) => setDays(parseInt(e.target.value))}
                    className="input-field"
                  >
                    {[3, 5, 7, 14].map((n) => (
                      <option key={n} value={n}>{n} days</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">
                  Meals to Plan
                </label>
                <div className="flex flex-wrap gap-2">
                  {MEAL_TYPES.map((meal) => (
                    <button
                      key={meal}
                      type="button"
                      onClick={() => toggleMeal(meal)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                        mealsPerDay.includes(meal)
                          ? "bg-primary-600 text-white"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {meal}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Dietary Restrictions
                </label>
                <input
                  type="text"
                  value={restrictions}
                  onChange={(e) => setRestrictions(e.target.value)}
                  placeholder="e.g., vegetarian, gluten-free"
                  className="input-field"
                />
                <p className="text-2xs text-gray-400 mt-1">Comma-separated</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Cuisine Preferences
                </label>
                <input
                  type="text"
                  value={cuisines}
                  onChange={(e) => setCuisines(e.target.value)}
                  placeholder="e.g., italian, japanese, mexican"
                  className="input-field"
                />
                <p className="text-2xs text-gray-400 mt-1">Comma-separated</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Max Prep Time (minutes)
                </label>
                <input
                  type="number"
                  value={maxPrepTime}
                  onChange={(e) => setMaxPrepTime(e.target.value)}
                  placeholder="No limit"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Notes
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., high protein, budget-friendly"
                  className="input-field resize-none"
                  rows={2}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || mealsPerDay.length === 0}
                className="btn-primary w-full"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Generating...
                  </span>
                ) : (
                  "Generate Meal Plan"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
