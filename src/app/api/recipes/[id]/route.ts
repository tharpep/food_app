import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/recipes/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const recipe = await prisma.recipe.findUnique({
    where: { id: params.id },
    include: { ingredients: true },
  });

  if (!recipe) {
    return NextResponse.json({ error: "Recipe not found." }, { status: 404 });
  }

  return NextResponse.json(recipe);
}

// PUT /api/recipes/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const recipe = await prisma.recipe.findUnique({
    where: { id: params.id },
  });

  if (!recipe || recipe.createdBy !== session.user.id) {
    return NextResponse.json({ error: "Not found or unauthorized." }, { status: 404 });
  }

  const body = await request.json();

  // If ingredients are provided, replace them all (delete old, create new)
  if (body.ingredients) {
    await prisma.ingredient.deleteMany({ where: { recipeId: params.id } });
  }

  const updated = await prisma.recipe.update({
    where: { id: params.id },
    data: {
      title: body.title ?? recipe.title,
      description: body.description ?? recipe.description,
      imageUrl: body.imageUrl ?? recipe.imageUrl,
      prepTimeMinutes: body.prepTimeMinutes ?? recipe.prepTimeMinutes,
      cookTimeMinutes: body.cookTimeMinutes ?? recipe.cookTimeMinutes,
      servings: body.servings ?? recipe.servings,
      instructions: body.instructions
        ? JSON.stringify(body.instructions)
        : recipe.instructions,
      tags: body.tags ? JSON.stringify(body.tags) : recipe.tags,
      ...(body.ingredients
        ? {
            ingredients: {
              create: body.ingredients.map(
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
            },
          }
        : {}),
    },
    include: { ingredients: true },
  });

  return NextResponse.json(updated);
}

// DELETE /api/recipes/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const recipe = await prisma.recipe.findUnique({
    where: { id: params.id },
  });

  if (!recipe || recipe.createdBy !== session.user.id) {
    return NextResponse.json({ error: "Not found or unauthorized." }, { status: 404 });
  }

  await prisma.recipe.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
