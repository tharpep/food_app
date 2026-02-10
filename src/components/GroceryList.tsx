"use client";

import { useState } from "react";

interface GroceryItem {
  name: string;
  totalQuantity: number;
  unit: string;
  rawItems: string[];
  category: string;
  checked: boolean;
}

interface GroceryListProps {
  items: Record<string, GroceryItem[]>;
}

export default function GroceryList({ items }: GroceryListProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const toggleItem = (key: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const categories = Object.keys(items).sort();
  const totalItems = categories.reduce(
    (sum, cat) => sum + items[cat].length,
    0
  );
  const checkedCount = checkedItems.size;

  if (categories.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-900">No items yet</p>
        <p className="text-xs text-gray-400 mt-1">Add recipes to your meal plan first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      {totalItems > 0 && (
        <div className="flex items-center gap-3">
          <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-primary-500 rounded-full transition-all duration-300"
              style={{ width: `${(checkedCount / totalItems) * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-400 tabular-nums shrink-0">
            {checkedCount}/{totalItems}
          </span>
        </div>
      )}

      {categories.map((category) => (
        <div key={category}>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            {category}
          </h3>
          <ul className="space-y-0.5">
            {items[category].map((item) => {
              const key = `${item.name}|${item.unit}`;
              const isChecked = checkedItems.has(key);
              return (
                <li key={key}>
                  <label className="flex items-center gap-3 py-2 px-2 -mx-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <div className="relative shrink-0">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleItem(key)}
                        className="sr-only peer"
                      />
                      <div className="w-5 h-5 border-2 border-gray-200 rounded-md peer-checked:border-primary-500 peer-checked:bg-primary-500 transition-colors flex items-center justify-center">
                        {isChecked && (
                          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        )}
                      </div>
                    </div>
                    <span
                      className={`flex-1 text-sm transition-colors ${
                        isChecked ? "line-through text-gray-300" : "text-gray-700"
                      }`}
                    >
                      <span className="font-medium">
                        {item.totalQuantity % 1 === 0
                          ? item.totalQuantity
                          : item.totalQuantity.toFixed(2)}{" "}
                        {item.unit !== "whole" ? item.unit : ""}
                      </span>{" "}
                      {item.name}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
