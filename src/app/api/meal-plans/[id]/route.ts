import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/meal-plans/[id] - Get plan with entries and recipes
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
        include: { recipe: { include: { ingredients: true } } },
        orderBy: [{ date: "asc" }, { sortOrder: "asc" }],
      },
    },
  });

  if (!plan) {
    return NextResponse.json({ error: "Meal plan not found." }, { status: 404 });
  }

  return NextResponse.json(plan);
}

// PUT /api/meal-plans/[id] - Update plan metadata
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

  const body = await request.json();

  const updated = await prisma.mealPlan.update({
    where: { id: params.id },
    data: {
      name: body.name ?? plan.name,
      startDate: body.startDate ? new Date(body.startDate) : plan.startDate,
      endDate: body.endDate ? new Date(body.endDate) : plan.endDate,
    },
  });

  return NextResponse.json(updated);
}

// DELETE /api/meal-plans/[id]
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

  await prisma.mealPlan.delete({ where: { id: params.id } });

  return NextResponse.json({ success: true });
}
