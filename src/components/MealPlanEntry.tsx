"use client";

import Link from "next/link";
import { MealPlanEntryWithRecipe } from "@/types";

interface MealPlanEntryProps {
  entry: MealPlanEntryWithRecipe;
  onRemove?: () => void;
}

export default function MealPlanEntry({ entry, onRemove }: MealPlanEntryProps) {
  const totalTime = entry.recipe.prepTimeMinutes + entry.recipe.cookTimeMinutes;

  return (
    <div className="group relative">
      <Link
        href={`/recipes/${entry.recipeId}`}
        className="block text-xs hover:text-primary-700 transition-colors"
      >
        <p className="font-medium text-gray-800 line-clamp-2 leading-snug">
          {entry.recipe.title}
        </p>
        {totalTime > 0 && (
          <p className="text-2xs text-gray-400 mt-0.5">{totalTime}m</p>
        )}
      </Link>
      {onRemove && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
          className="absolute -top-1 -right-1 hidden group-hover:flex w-5 h-5 items-center justify-center rounded-full bg-white border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors shadow-sm"
          title="Remove"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
