import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateMealPlan } from "@/lib/llm";

// POST /api/meal-plans/generate - AI-generate a meal plan
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { startDate, days, mealsPerDay, preferences } = body;

  if (!startDate || !days || !mealsPerDay) {
    return NextResponse.json(
      { error: "startDate, days, and mealsPerDay are required." },
      { status: 400 }
    );
  }

  // Fetch user's existing recipes for the AI to reference
  const existingRecipes = await prisma.recipe.findMany({
    where: { createdBy: session.user.id },
    select: { id: true, title: true, tags: true },
  });

  // Fetch user preferences
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { dietaryPreferences: true },
  });

  let userPrefs = {};
  try {
    userPrefs =
      typeof user?.dietaryPreferences === "string"
        ? JSON.parse(user.dietaryPreferences)
        : {};
  } catch {
    // ignore parse errors
  }

  try {
    const meals = await generateMealPlan({
      startDate,
      days,
      mealsPerDay,
      preferences: {
        ...preferences,
        ...userPrefs,
      },
      existingRecipes: existingRecipes.map((r) => ({
        id: r.id,
        title: r.title,
        tags: typeof r.tags === "string" ? JSON.parse(r.tags) : [],
      })),
    });

    // Calculate end date
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + days - 1);

    // Create the meal plan
    const plan = await prisma.mealPlan.create({
      data: {
        userId: session.user.id,
        name: `AI Plan — ${new Date(startDate).toLocaleDateString()}`,
        startDate: new Date(startDate),
        endDate,
      },
    });

    // Create recipes and entries for each meal
    for (const meal of meals) {
      let recipeId: string;

      if (meal.existingRecipeId) {
        // Use existing recipe
        recipeId = meal.existingRecipeId;
      } else {
        // Create new recipe from AI suggestion
        const recipe = await prisma.recipe.create({
          data: {
            title: meal.recipeName,
            description: meal.description || "",
            prepTimeMinutes: meal.prepTimeMinutes || 0,
            cookTimeMinutes: 0,
            servings: meal.servings || 2,
            instructions: JSON.stringify(meal.instructions || []),
            tags: JSON.stringify(meal.tags || []),
            createdBy: session.user.id,
            ingredients: {
              create: (meal.ingredients || []).map((ing) => ({
                name: ing.name,
                quantity: ing.quantity || 0,
                unit: ing.unit || "whole",
                rawText: ing.rawText || `${ing.quantity} ${ing.unit} ${ing.name}`,
              })),
            },
          },
        });
        recipeId = recipe.id;
      }

      await prisma.mealPlanEntry.create({
        data: {
          mealPlanId: plan.id,
          recipeId,
          date: new Date(meal.date),
          mealType: meal.mealType,
        },
      });
    }

    // Return the complete plan
    const completePlan = await prisma.mealPlan.findUnique({
      where: { id: plan.id },
      include: {
        entries: {
          include: { recipe: { include: { ingredients: true } } },
          orderBy: [{ date: "asc" }, { sortOrder: "asc" }],
        },
      },
    });

    return NextResponse.json(completePlan, { status: 201 });
  } catch (error) {
    console.error("AI generation error:", error);
    return NextResponse.json(
      {
        error:
          "Failed to generate meal plan. Check your LLM API configuration.",
      },
      { status: 502 }
    );
  }
}
