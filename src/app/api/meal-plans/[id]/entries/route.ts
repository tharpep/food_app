import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// POST /api/meal-plans/[id]/entries - Add recipe to plan
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const plan = await prisma.mealPlan.findUnique({
    where: { id: params.id, userId: session.user.id },
  });

  if (!plan) {
    return NextResponse.json({ error: "Meal plan not found." }, { status: 404 });
  }

  const { recipeId, date, mealType, servingsOverride } = await request.json();

  if (!recipeId || !date || !mealType) {
    return NextResponse.json(
      { error: "recipeId, date, and mealType are required." },
      { status: 400 }
    );
  }

  const entry = await prisma.mealPlanEntry.create({
    data: {
      mealPlanId: params.id,
      recipeId,
      date: new Date(date),
      mealType,
      servingsOverride: servingsOverride || null,
    },
    include: { recipe: { include: { ingredients: true } } },
  });

  return NextResponse.json(entry, { status: 201 });
}

// PUT /api/meal-plans/[id]/entries - Update an entry
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const plan = await prisma.mealPlan.findUnique({
    where: { id: params.id, userId: session.user.id },
  });

  if (!plan) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const { entryId, date, mealType, servingsOverride, sortOrder } =
    await request.json();

  if (!entryId) {
    return NextResponse.json(
      { error: "entryId is required." },
      { status: 400 }
    );
  }

  const entry = await prisma.mealPlanEntry.update({
    where: { id: entryId },
    data: {
      ...(date && { date: new Date(date) }),
      ...(mealType && { mealType }),
      ...(servingsOverride !== undefined && { servingsOverride }),
      ...(sortOrder !== undefined && { sortOrder }),
    },
    include: { recipe: { include: { ingredients: true } } },
  });

  return NextResponse.json(entry);
}

// DELETE /api/meal-plans/[id]/entries - Remove entry from plan
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const plan = await prisma.mealPlan.findUnique({
    where: { id: params.id, userId: session.user.id },
  });

  if (!plan) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const { entryId } = await request.json();

  if (!entryId) {
    return NextResponse.json(
      { error: "entryId is required." },
      { status: 400 }
    );
  }

  await prisma.mealPlanEntry.delete({ where: { id: entryId } });

  return NextResponse.json({ success: true });
}
