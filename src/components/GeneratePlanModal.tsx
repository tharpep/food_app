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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Generate Meal Plan with AI</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Number of Days
                </label>
                <select
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value))}
                  className="input-field"
                >
                  {[3, 5, 7, 14].map((n) => (
                    <option key={n} value={n}>
                      {n} days
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Meals to Plan
              </label>
              <div className="flex gap-2">
                {MEAL_TYPES.map((meal) => (
                  <button
                    key={meal}
                    type="button"
                    onClick={() => toggleMeal(meal)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
                      mealsPerDay.includes(meal)
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {meal}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dietary Restrictions
              </label>
              <input
                type="text"
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
                placeholder="e.g., no shellfish, vegetarian, gluten-free"
                className="input-field"
              />
              <p className="text-xs text-gray-500 mt-1">
                Comma-separated list
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cuisine Preferences
              </label>
              <input
                type="text"
                value={cuisines}
                onChange={(e) => setCuisines(e.target.value)}
                placeholder="e.g., italian, japanese, mexican"
                className="input-field"
              />
              <p className="text-xs text-gray-500 mt-1">
                Comma-separated list
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Additional Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., I want high protein meals, trying to eat healthier"
                className="input-field"
                rows={2}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || mealsPerDay.length === 0}
              className="btn-primary w-full"
            >
              {isLoading ? "Generating..." : "Generate Meal Plan"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
