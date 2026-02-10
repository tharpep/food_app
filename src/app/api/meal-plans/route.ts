import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/meal-plans - List user's meal plans
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get("limit") || "20");

  const plans = await prisma.mealPlan.findMany({
    where: { userId: session.user.id },
    include: { _count: { select: { entries: true } } },
    orderBy: { startDate: "desc" },
    take: limit,
  });

  return NextResponse.json(plans);
}

// POST /api/meal-plans - Create empty meal plan
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { name, startDate, endDate } = await request.json();

  if (!startDate || !endDate) {
    return NextResponse.json(
      { error: "startDate and endDate are required." },
      { status: 400 }
    );
  }

  const plan = await prisma.mealPlan.create({
    data: {
      userId: session.user.id,
      name: name || `Week of ${new Date(startDate).toLocaleDateString()}`,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    },
    include: {
      entries: { include: { recipe: { include: { ingredients: true } } } },
    },
  });

  return NextResponse.json(plan, { status: 201 });
}
