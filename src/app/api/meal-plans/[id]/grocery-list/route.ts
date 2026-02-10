import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { aggregateGroceryList, groupByCategory } from "@/lib/grocery";

// GET /api/meal-plans/[id]/grocery-list
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const plan = await prisma.mealPlan.findUnique({
    where: { id: params.id, userId: session.user.id },
    include: {
      entries: {
        include: {
          recipe: {
            include: { ingredients: true },
          },
        },
      },
    },
  });

  if (!plan) {
    return NextResponse.json({ error: "Meal plan not found." }, { status: 404 });
  }

  // Collect all ingredients from all entries
  const allIngredients = plan.entries.flatMap((entry) =>
    entry.recipe.ingredients.map((ing) => ({
      name: ing.name,
      quantity: ing.quantity * (entry.servingsOverride
        ? entry.servingsOverride / entry.recipe.servings
        : 1),
      unit: ing.unit,
      rawText: ing.rawText,
    }))
  );

  const aggregated = aggregateGroceryList(allIngredients);
  const grouped = groupByCategory(aggregated);

  return NextResponse.json({
    planName: plan.name,
    items: aggregated,
    grouped,
  });
}
