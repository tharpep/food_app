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

function formatDayShort(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "short" });
}

function formatDayNum(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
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
    <>
      {/* ── Desktop: wide grid ── */}
      <div className="hidden md:block overflow-x-auto">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-8 gap-1 mb-1">
            <div />
            {days.map((day) => (
              <div
                key={formatDate(day)}
                className="text-center py-2 px-1"
              >
                <p className="text-2xs font-medium text-gray-400 uppercase">
                  {formatDayShort(day)}
                </p>
                <p className="text-xs font-semibold text-gray-700 mt-0.5">
                  {formatDayNum(day)}
                </p>
              </div>
            ))}
          </div>

          {/* Rows */}
          {MEAL_TYPES.map((mealType) => (
            <div key={mealType} className="grid grid-cols-8 gap-1 mb-1">
              <div className="flex items-start pt-3 pr-2">
                <span className="text-xs font-medium text-gray-400 capitalize">
                  {mealType}
                </span>
              </div>
              {days.map((day) => {
                const entry = getEntryForSlot(day, mealType);
                const dateStr = formatDate(day);
                return (
                  <div
                    key={`${dateStr}-${mealType}`}
                    className="min-h-[80px] bg-white border border-gray-100 rounded-xl p-1.5 transition-colors"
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
                        className="w-full h-full min-h-[70px] flex items-center justify-center text-gray-200 hover:text-gray-400 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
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

      {/* ── Mobile: stacked cards ── */}
      <div className="md:hidden space-y-4">
        {days.map((day) => (
          <div key={formatDate(day)} className="card animate-fade-in">
            <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50">
              <p className="text-xs font-semibold text-gray-900">
                {day.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
            <div className="divide-y divide-gray-50">
              {MEAL_TYPES.map((mealType) => {
                const entry = getEntryForSlot(day, mealType);
                const dateStr = formatDate(day);
                return (
                  <div key={mealType} className="px-4 py-3 flex items-center gap-3">
                    <span className="text-2xs font-medium text-gray-400 uppercase w-16 shrink-0">
                      {mealType}
                    </span>
                    {entry ? (
                      <div className="flex-1 min-w-0">
                        <MealPlanEntry
                          entry={entry}
                          onRemove={
                            onRemoveEntry
                              ? () => onRemoveEntry(entry.id)
                              : undefined
                          }
                        />
                      </div>
                    ) : (
                      <button
                        onClick={() =>
                          onSlotClick?.(dateStr, mealType as MealType)
                        }
                        className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-gray-500 transition-colors py-1"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                        </svg>
                        Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
