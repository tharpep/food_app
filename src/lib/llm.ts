import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.LLM_API_KEY || "dummy-key",
  baseURL: process.env.LLM_API_BASE_URL || "https://api-gateway-252332699398.us-central1.run.app/ai",
});

const model = process.env.LLM_MODEL || "gpt-4o-mini";

export interface MealSuggestion {
  date: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  recipeName: string;
  description: string;
  prepTimeMinutes: number;
  servings: number;
  ingredients: {
    name: string;
    quantity: number;
    unit: string;
    rawText: string;
  }[];
  instructions: string[];
  tags: string[];
  existingRecipeId?: string;
}

export interface GeneratePlanRequest {
  startDate: string;
  days: number;
  mealsPerDay: string[];
  preferences: {
    dietaryRestrictions?: string[];
    cuisinePreferences?: string[];
    maxPrepTime?: number;
    avoidRecipeIds?: string[];
    notes?: string;
  };
  existingRecipes?: { id: string; title: string; tags: string[] }[];
}

export async function generateMealPlan(
  request: GeneratePlanRequest
): Promise<MealSuggestion[]> {
  const existingRecipesList = request.existingRecipes
    ?.map((r) => `- "${r.title}" (ID: ${r.id}, tags: ${r.tags.join(", ")})`)
    .join("\n");

  const prompt = `You are a meal planning assistant. Generate a meal plan based on the following requirements.

REQUIREMENTS:
- Start date: ${request.startDate}
- Number of days: ${request.days}
- Meals per day: ${request.mealsPerDay.join(", ")}
- Dietary restrictions: ${request.preferences.dietaryRestrictions?.join(", ") || "None"}
- Cuisine preferences: ${request.preferences.cuisinePreferences?.join(", ") || "Any"}
- Max prep time: ${request.preferences.maxPrepTime ? `${request.preferences.maxPrepTime} minutes` : "No limit"}
- Additional notes: ${request.preferences.notes || "None"}

${existingRecipesList ? `AVAILABLE SAVED RECIPES (prefer using these when they fit):\n${existingRecipesList}\n` : ""}

Generate a JSON array of meal suggestions. For each meal, provide:
- date (YYYY-MM-DD format)
- mealType (breakfast, lunch, dinner, or snack)
- recipeName
- description (1-2 sentences)
- prepTimeMinutes
- servings
- ingredients (array of {name, quantity, unit, rawText})
- instructions (array of step strings)
- tags (array of relevant tags like cuisine type, meal type, etc.)
- existingRecipeId (if using a saved recipe from the list above, include its ID)

Respond ONLY with a valid JSON array, no other text.`;

  const response = await openai.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 4000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response from LLM");
  }

  const parsed = JSON.parse(content);

  // Handle both { meals: [...] } and [...] formats
  const meals = Array.isArray(parsed) ? parsed : parsed.meals || parsed.plan || [];

  return meals as MealSuggestion[];
}
