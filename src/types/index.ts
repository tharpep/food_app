export interface RecipeWithIngredients {
  id: string;
  spoonacularId: number | null;
  title: string;
  description: string;
  imageUrl: string | null;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  instructions: string[];
  tags: string[];
  sourceUrl: string | null;
  createdBy: string | null;
  createdAt: Date;
  updatedAt: Date;
  ingredients: {
    id: string;
    name: string;
    quantity: number;
    unit: string;
    rawText: string;
  }[];
}

export interface MealPlanWithEntries {
  id: string;
  userId: string;
  name: string;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
  entries: MealPlanEntryWithRecipe[];
}

export interface MealPlanEntryWithRecipe {
  id: string;
  mealPlanId: string;
  recipeId: string;
  date: Date;
  mealType: string;
  servingsOverride: number | null;
  sortOrder: number;
  recipe: RecipeWithIngredients;
}

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export const MEAL_TYPES: MealType[] = ["breakfast", "lunch", "dinner", "snack"];

export const DAYS_OF_WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
