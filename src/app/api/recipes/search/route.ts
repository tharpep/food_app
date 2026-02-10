import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { searchRecipes } from "@/lib/spoonacular";

// GET /api/recipes/search - Proxy to Spoonacular search
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json(
      { error: "Query parameter is required." },
      { status: 400 }
    );
  }

  try {
    const results = await searchRecipes(query, {
      offset: parseInt(searchParams.get("offset") || "0"),
      number: parseInt(searchParams.get("number") || "12"),
      cuisine: searchParams.get("cuisine") || undefined,
      diet: searchParams.get("diet") || undefined,
      maxReadyTime: searchParams.get("maxReadyTime")
        ? parseInt(searchParams.get("maxReadyTime")!)
        : undefined,
    });

    return NextResponse.json(results);
  } catch (error) {
    console.error("Spoonacular search error:", error);
    return NextResponse.json(
      { error: "Failed to search recipes. Check your Spoonacular API key." },
      { status: 502 }
    );
  }
}
