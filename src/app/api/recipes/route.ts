import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getRecipeById } from "@/lib/spoonacular";

// GET /api/recipes - List user's saved recipes
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "50");
  const offset = parseInt(searchParams.get("offset") || "0");
  const tag = searchParams.get("tag");

  const where: Record<string, unknown> = { createdBy: session.user.id };
  if (tag) {
    where.tags = { contains: tag };
  }

  const [recipes, total] = await Promise.all([
    prisma.recipe.findMany({
      where,
      include: { ingredients: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.recipe.count({ where }),
  ]);

  return NextResponse.json({ recipes, total });
}

// POST /api/recipes - Create recipe (from Spoonacular or custom)
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  // If spoonacularId provided, fetch and save from Spoonacular
  if (body.spoonacularId) {
    const existing = await prisma.recipe.findUnique({
      where: { spoonacularId: body.spoonacularId },
      include: { ingredients: true },
    });

    if (existing) {
      // If already exists but not owned by this user, update createdBy
      if (!existing.createdBy) {
        await prisma.recipe.update({
          where: { id: existing.id },
          data: { createdBy: session.user.id },
        });
      }
      return NextResponse.json(existing);
    }

    try {
      const spoonRecipe = await getRecipeById(body.spoonacularId);

      const instructions = spoonRecipe.analyzedInstructions?.[0]?.steps?.map(
        (s) => s.step
      ) || [];

      const tags = [
        ...(spoonRecipe.cuisines || []),
        ...(spoonRecipe.dishTypes || []),
        ...(spoonRecipe.diets || []),
      ];

      const recipe = await prisma.recipe.create({
        data: {
          spoonacularId: spoonRecipe.id,
          title: spoonRecipe.title,
          description: spoonRecipe.summary?.replace(/<[^>]+>/g, "").slice(0, 500) || "",
          imageUrl: spoonRecipe.image,
          prepTimeMinutes: Math.round(spoonRecipe.readyInMinutes * 0.3),
          cookTimeMinutes: Math.round(spoonRecipe.readyInMinutes * 0.7),
          servings: spoonRecipe.servings,
          instructions: JSON.stringify(instructions),
          tags: JSON.stringify(tags),
          sourceUrl: spoonRecipe.sourceUrl,
          createdBy: session.user.id,
          ingredients: {
            create: (spoonRecipe.extendedIngredients || []).map((ing) => ({
              name: ing.name,
              quantity: ing.amount,
              unit: ing.unit || "whole",
              rawText: ing.original,
            })),
          },
        },
        include: { ingredients: true },
      });

      return NextResponse.json(recipe, { status: 201 });
    } catch (error) {
      console.error("Spoonacular fetch error:", error);
      return NextResponse.json(
        { error: "Failed to fetch recipe from Spoonacular." },
        { status: 502 }
      );
    }
  }

  // Custom recipe creation
  const { title, description, imageUrl, prepTimeMinutes, cookTimeMinutes, servings, instructions, tags, ingredients } = body;

  if (!title) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }

  const recipe = await prisma.recipe.create({
    data: {
      title,
      description: description || "",
      imageUrl: imageUrl || null,
      prepTimeMinutes: prepTimeMinutes || 0,
      cookTimeMinutes: cookTimeMinutes || 0,
      servings: servings || 1,
      instructions: JSON.stringify(instructions || []),
      tags: JSON.stringify(tags || []),
      createdBy: session.user.id,
      ingredients: ingredients
        ? {
            create: ingredients.map(
              (ing: {
                name: string;
                quantity: number;
                unit: string;
                rawText: string;
              }) => ({
                name: ing.name,
                quantity: ing.quantity || 0,
                unit: ing.unit || "whole",
                rawText: ing.rawText || `${ing.quantity} ${ing.unit} ${ing.name}`,
              })
            ),
          }
        : undefined,
    },
    include: { ingredients: true },
  });

  return NextResponse.json(recipe, { status: 201 });
}
