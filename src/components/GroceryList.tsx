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

  if (categories.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p>No items in this grocery list.</p>
        <p className="text-sm mt-1">Add recipes to your meal plan first.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {categories.map((category) => (
        <div key={category}>
          <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-1">
            {category}
          </h3>
          <ul className="space-y-1">
            {items[category].map((item) => {
              const key = `${item.name}|${item.unit}`;
              const isChecked = checkedItems.has(key);
              return (
                <li key={key}>
                  <label className="flex items-center gap-3 py-1.5 px-2 rounded hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleItem(key)}
                      className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <span
                      className={`flex-1 ${
                        isChecked ? "line-through text-gray-400" : "text-gray-700"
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
