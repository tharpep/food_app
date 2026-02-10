"use client";

import { useState } from "react";

export interface IngredientInput {
  name: string;
  quantity: string;
  unit: string;
}

export interface RecipeFormData {
  title: string;
  description: string;
  imageUrl: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  instructions: string[];
  tags: string[];
  ingredients: IngredientInput[];
  isQuickAdd: boolean;
}

interface RecipeFormProps {
  initialData?: Partial<RecipeFormData>;
  onSubmit: (data: RecipeFormData) => Promise<void>;
  submitLabel: string;
  isSubmitting: boolean;
}

const TAG_SUGGESTIONS = [
  "breakfast",
  "lunch",
  "dinner",
  "snack",
  "dessert",
  "quick",
  "meal-prep",
  "high-protein",
  "low-carb",
  "vegetarian",
  "vegan",
  "gluten-free",
  "dairy-free",
  "premade",
  "takeout",
  "leftovers",
];

const UNIT_OPTIONS = [
  "",
  "whole",
  "cup",
  "tbsp",
  "tsp",
  "oz",
  "lb",
  "g",
  "kg",
  "ml",
  "L",
  "slice",
  "piece",
  "can",
  "bottle",
  "package",
  "bunch",
  "clove",
  "pinch",
];

export default function RecipeForm({
  initialData,
  onSubmit,
  submitLabel,
  isSubmitting,
}: RecipeFormProps) {
  const [isQuickAdd, setIsQuickAdd] = useState(
    initialData?.isQuickAdd ?? false
  );
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(
    initialData?.description ?? ""
  );
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl ?? "");
  const [prepTime, setPrepTime] = useState(
    initialData?.prepTimeMinutes ?? 0
  );
  const [cookTime, setCookTime] = useState(
    initialData?.cookTimeMinutes ?? 0
  );
  const [servings, setServings] = useState(initialData?.servings ?? 1);
  const [instructions, setInstructions] = useState<string[]>(
    initialData?.instructions?.length ? initialData.instructions : [""]
  );
  const [tags, setTags] = useState<string[]>(initialData?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [ingredients, setIngredients] = useState<IngredientInput[]>(
    initialData?.ingredients?.length
      ? initialData.ingredients
      : [{ name: "", quantity: "", unit: "" }]
  );
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      imageUrl: imageUrl.trim(),
      prepTimeMinutes: prepTime,
      cookTimeMinutes: cookTime,
      servings,
      instructions: isQuickAdd
        ? []
        : instructions.filter((s) => s.trim()),
      tags,
      ingredients: ingredients.filter((i) => i.name.trim()),
      isQuickAdd,
    });
  };

  // Ingredient helpers
  const addIngredient = () => {
    setIngredients([...ingredients, { name: "", quantity: "", unit: "" }]);
  };

  const removeIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const updateIngredient = (
    index: number,
    field: keyof IngredientInput,
    value: string
  ) => {
    const updated = [...ingredients];
    updated[index] = { ...updated[index], [field]: value };
    setIngredients(updated);
  };

  // Instruction helpers
  const addInstruction = () => {
    setInstructions([...instructions, ""]);
  };

  const removeInstruction = (index: number) => {
    setInstructions(instructions.filter((_, i) => i !== index));
  };

  const updateInstruction = (index: number, value: string) => {
    const updated = [...instructions];
    updated[index] = value;
    setInstructions(updated);
  };

  // Tag helpers
  const addTag = (tag: string) => {
    const cleaned = tag.trim().toLowerCase();
    if (cleaned && !tags.includes(cleaned)) {
      setTags([...tags, cleaned]);
    }
    setTagInput("");
    setShowTagSuggestions(false);
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const filteredSuggestions = TAG_SUGGESTIONS.filter(
    (s) =>
      s.includes(tagInput.toLowerCase()) && !tags.includes(s)
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Mode toggle */}
      <div className="flex items-center gap-2 p-1 bg-gray-100 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => setIsQuickAdd(false)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            !isQuickAdd
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Full Recipe
        </button>
        <button
          type="button"
          onClick={() => setIsQuickAdd(true)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            isQuickAdd
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Quick Add
        </button>
      </div>

      {isQuickAdd && (
        <p className="text-xs text-gray-400">
          For premade items, simple foods, or anything that doesn&apos;t need full
          instructions.
        </p>
      )}

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label
          htmlFor="title"
          className="block text-sm font-medium text-gray-700 mb-1.5"
        >
          Name
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={
            isQuickAdd
              ? "e.g., Rotisserie chicken, Protein bar, Leftover pasta"
              : "e.g., Chicken Stir Fry"
          }
          className="input-field"
          autoFocus
        />
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-1.5"
        >
          Description
          <span className="text-gray-400 font-normal ml-1">optional</span>
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder={
            isQuickAdd
              ? "Any notes about this item"
              : "Brief description of the dish"
          }
          className="input-field resize-none"
        />
      </div>

      {/* Image URL */}
      {!isQuickAdd && (
        <div>
          <label
            htmlFor="imageUrl"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Image URL
            <span className="text-gray-400 font-normal ml-1">optional</span>
          </label>
          <input
            id="imageUrl"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            className="input-field"
          />
        </div>
      )}

      {/* Time + Servings row */}
      <div
        className={`grid gap-4 ${
          isQuickAdd ? "grid-cols-1" : "grid-cols-3"
        }`}
      >
        {!isQuickAdd && (
          <>
            <div>
              <label
                htmlFor="prepTime"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Prep (min)
              </label>
              <input
                id="prepTime"
                type="number"
                min={0}
                value={prepTime || ""}
                onChange={(e) => setPrepTime(Number(e.target.value))}
                className="input-field"
                placeholder="0"
              />
            </div>
            <div>
              <label
                htmlFor="cookTime"
                className="block text-sm font-medium text-gray-700 mb-1.5"
              >
                Cook (min)
              </label>
              <input
                id="cookTime"
                type="number"
                min={0}
                value={cookTime || ""}
                onChange={(e) => setCookTime(Number(e.target.value))}
                className="input-field"
                placeholder="0"
              />
            </div>
          </>
        )}
        <div>
          <label
            htmlFor="servings"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Servings
          </label>
          <input
            id="servings"
            type="number"
            min={1}
            value={servings}
            onChange={(e) => setServings(Number(e.target.value) || 1)}
            className="input-field"
          />
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          Tags
          <span className="text-gray-400 font-normal ml-1">optional</span>
        </label>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="badge group cursor-pointer"
                onClick={() => removeTag(tag)}
              >
                {tag}
                <svg
                  className="w-3 h-3 ml-1 text-primary-400 group-hover:text-primary-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </span>
            ))}
          </div>
        )}

        <div className="relative">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => {
              setTagInput(e.target.value);
              setShowTagSuggestions(true);
            }}
            onFocus={() => setShowTagSuggestions(true)}
            onBlur={() => setTimeout(() => setShowTagSuggestions(false), 200)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && tagInput.trim()) {
                e.preventDefault();
                addTag(tagInput);
              }
            }}
            placeholder="Type or pick a tag"
            className="input-field"
          />

          {showTagSuggestions && filteredSuggestions.length > 0 && (
            <div className="absolute z-10 top-full mt-1 left-0 right-0 bg-white rounded-xl shadow-overlay border border-gray-100 py-1 max-h-48 overflow-y-auto">
              {filteredSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => addTag(s)}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Ingredients */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm font-medium text-gray-700">
            Ingredients
            <span className="text-gray-400 font-normal ml-1">optional</span>
          </label>
          <button
            type="button"
            onClick={addIngredient}
            className="text-xs text-primary-600 font-medium hover:text-primary-700 transition-colors"
          >
            + Add row
          </button>
        </div>

        <div className="space-y-2">
          {ingredients.map((ing, i) => (
            <div key={i} className="flex gap-2 items-start">
              <input
                type="text"
                value={ing.quantity}
                onChange={(e) =>
                  updateIngredient(i, "quantity", e.target.value)
                }
                placeholder="Qty"
                className="input-field w-16 shrink-0"
              />
              <select
                value={ing.unit}
                onChange={(e) =>
                  updateIngredient(i, "unit", e.target.value)
                }
                className="input-field w-20 shrink-0"
              >
                {UNIT_OPTIONS.map((u) => (
                  <option key={u} value={u}>
                    {u || "--"}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={ing.name}
                onChange={(e) =>
                  updateIngredient(i, "name", e.target.value)
                }
                placeholder="Ingredient name"
                className="input-field flex-1"
              />
              {ingredients.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeIngredient(i)}
                  className="shrink-0 w-9 h-9 mt-0.5 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Instructions (full recipe only) */}
      {!isQuickAdd && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-sm font-medium text-gray-700">
              Instructions
              <span className="text-gray-400 font-normal ml-1">optional</span>
            </label>
            <button
              type="button"
              onClick={addInstruction}
              className="text-xs text-primary-600 font-medium hover:text-primary-700 transition-colors"
            >
              + Add step
            </button>
          </div>

          <div className="space-y-2">
            {instructions.map((step, i) => (
              <div key={i} className="flex gap-2 items-start">
                <span className="shrink-0 w-6 h-9 flex items-center justify-center text-xs font-semibold text-gray-400">
                  {i + 1}.
                </span>
                <textarea
                  value={step}
                  onChange={(e) => updateInstruction(i, e.target.value)}
                  placeholder={`Step ${i + 1}`}
                  rows={2}
                  className="input-field flex-1 resize-none"
                />
                {instructions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeInstruction(i)}
                    className="shrink-0 w-9 h-9 mt-0.5 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Submit */}
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting || !title.trim()}
          className="btn-primary flex-1 sm:flex-none"
        >
          {isSubmitting && (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          )}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
