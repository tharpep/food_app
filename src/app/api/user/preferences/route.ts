import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/user/preferences
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { dietaryPreferences: true },
  });

  let preferences = {};
  try {
    preferences =
      typeof user?.dietaryPreferences === "string"
        ? JSON.parse(user.dietaryPreferences)
        : {};
  } catch {
    // ignore
  }

  return NextResponse.json(preferences);
}

// PUT /api/user/preferences
export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();

  await prisma.user.update({
    where: { id: session.user.id },
    data: { dietaryPreferences: JSON.stringify(body) },
  });

  return NextResponse.json(body);
}
