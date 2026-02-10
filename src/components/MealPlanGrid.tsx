"use client";

import { MealPlanEntryWithRecipe, MEAL_TYPES, MealType } from "@/types";
import MealPlanEntry from "./MealPlanEntry";

interface MealPlanGridProps {
  startDate: Date;
  entries: MealPlanEntryWithRecipe[];
  onRemoveEntry?: (entryId: string) => void;
  onSlotClick?: (date: string, mealType: MealType) => void;
}

function getDaysArray(start: Date, count: number = 7): Date[] {
  const days: Date[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    days.push(d);
  }
  return days;
}

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

function formatDayLabel(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function MealPlanGrid({
  startDate,
  entries,
  onRemoveEntry,
  onSlotClick,
}: MealPlanGridProps) {
  const days = getDaysArray(startDate);

  const getEntryForSlot = (date: Date, mealType: string) => {
    const dateStr = formatDate(date);
    return entries.find(
      (e) =>
        formatDate(new Date(e.date)) === dateStr && e.mealType === mealType
    );
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[800px]">
        {/* Header */}
        <div className="grid grid-cols-8 gap-1 mb-1">
          <div className="p-2 font-medium text-sm text-gray-500"></div>
          {days.map((day) => (
            <div
              key={formatDate(day)}
              className="p-2 text-center font-medium text-sm text-gray-700 bg-gray-100 rounded"
            >
              {formatDayLabel(day)}
            </div>
          ))}
        </div>

        {/* Rows by meal type */}
        {MEAL_TYPES.map((mealType) => (
          <div key={mealType} className="grid grid-cols-8 gap-1 mb-1">
            <div className="p-2 font-medium text-sm text-gray-500 capitalize flex items-start pt-3">
              {mealType}
            </div>
            {days.map((day) => {
              const entry = getEntryForSlot(day, mealType);
              const dateStr = formatDate(day);
              return (
                <div
                  key={`${dateStr}-${mealType}`}
                  className="min-h-[100px] bg-white border border-gray-200 rounded p-1"
                >
                  {entry ? (
                    <MealPlanEntry
                      entry={entry}
                      onRemove={
                        onRemoveEntry
                          ? () => onRemoveEntry(entry.id)
                          : undefined
                      }
                    />
                  ) : (
                    <button
                      onClick={() =>
                        onSlotClick?.(dateStr, mealType as MealType)
                      }
                      className="w-full h-full min-h-[90px] flex items-center justify-center text-gray-300 hover:text-gray-500 hover:bg-gray-50 rounded transition-colors"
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
                          d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                        />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
