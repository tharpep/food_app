"use client";

import Link from "next/link";
import { MealPlanEntryWithRecipe } from "@/types";

interface MealPlanEntryProps {
  entry: MealPlanEntryWithRecipe;
  onRemove?: () => void;
}

export default function MealPlanEntry({ entry, onRemove }: MealPlanEntryProps) {
  return (
    <div className="group relative p-1">
      <Link
        href={`/recipes/${entry.recipeId}`}
        className="block text-xs hover:text-primary-700"
      >
        <p className="font-medium line-clamp-2">{entry.recipe.title}</p>
        {(entry.recipe.prepTimeMinutes + entry.recipe.cookTimeMinutes > 0) && (
          <p className="text-gray-400 mt-0.5">
            {entry.recipe.prepTimeMinutes + entry.recipe.cookTimeMinutes} min
          </p>
        )}
      </Link>
      {onRemove && (
        <button
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
          className="absolute top-0 right-0 hidden group-hover:block p-0.5 text-red-400 hover:text-red-600"
          title="Remove"
        >
          <svg
            className="w-3.5 h-3.5"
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
      )}
    </div>
  );
}
