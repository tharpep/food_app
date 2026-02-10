"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface DashboardData {
  currentPlan: {
    id: string;
    name: string;
    entryCount: number;
  } | null;
  recipeCount: number;
  planCount: number;
}

export default function HomePage() {
  const { data: session, status } = useSession();
  const [dashData, setDashData] = useState<DashboardData | null>(null);

  useEffect(() => {
    if (session) {
      fetch("/api/meal-plans?limit=1")
        .then((r) => r.json())
        .then((plans) => {
          const currentPlan = plans[0]
            ? {
                id: plans[0].id,
                name: plans[0].name,
                entryCount: plans[0]._count?.entries ?? 0,
              }
            : null;
          setDashData((prev) => ({ ...prev!, currentPlan, planCount: plans.length || 0, recipeCount: prev?.recipeCount ?? 0 }));
        })
        .catch(() => {});

      fetch("/api/recipes?limit=1")
        .then((r) => r.json())
        .then((data) => {
          setDashData((prev) => ({
            ...prev!,
            recipeCount: data.total ?? data.length ?? 0,
            currentPlan: prev?.currentPlan ?? null,
            planCount: prev?.planCount ?? 0,
          }));
        })
        .catch(() => {});
    }
  }, [session]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center py-20">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Plan Smarter, Eat Better
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          Discover recipes, build weekly meal plans with AI, and generate
          grocery lists automatically. Your personal meal planning assistant.
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/register" className="btn-primary text-lg px-8 py-3">
            Get Started
          </Link>
          <Link href="/login" className="btn-secondary text-lg px-8 py-3">
            Log In
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 max-w-4xl mx-auto">
          <div className="text-center">
            <div className="text-4xl mb-3">🔍</div>
            <h3 className="font-semibold text-lg mb-2">Discover Recipes</h3>
            <p className="text-gray-600 text-sm">
              Search thousands of recipes from Spoonacular or add your own
              favorites.
            </p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">🤖</div>
            <h3 className="font-semibold text-lg mb-2">AI Meal Plans</h3>
            <p className="text-gray-600 text-sm">
              Let AI generate personalized weekly meal plans based on your
              preferences.
            </p>
          </div>
          <div className="text-center">
            <div className="text-4xl mb-3">🛒</div>
            <h3 className="font-semibold text-lg mb-2">Grocery Lists</h3>
            <p className="text-gray-600 text-sm">
              Auto-generate consolidated grocery lists from your meal plan.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        Welcome back, {session.user?.name || "Chef"}!
      </h1>
      <p className="text-gray-600 mb-8">Here&apos;s your meal planning overview.</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500 uppercase">
            Saved Recipes
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {dashData?.recipeCount ?? "—"}
          </p>
          <Link
            href="/recipes"
            className="text-primary-600 text-sm hover:underline mt-2 inline-block"
          >
            Browse recipes →
          </Link>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500 uppercase">
            Meal Plans
          </h3>
          <p className="text-3xl font-bold text-gray-900 mt-1">
            {dashData?.planCount ?? "—"}
          </p>
          <Link
            href="/meal-plans"
            className="text-primary-600 text-sm hover:underline mt-2 inline-block"
          >
            View plans →
          </Link>
        </div>
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500 uppercase">
            Current Plan
          </h3>
          <p className="text-lg font-semibold text-gray-900 mt-1">
            {dashData?.currentPlan?.name ?? "No active plan"}
          </p>
          {dashData?.currentPlan ? (
            <Link
              href={`/meal-plans/${dashData.currentPlan.id}`}
              className="text-primary-600 text-sm hover:underline mt-2 inline-block"
            >
              View plan →
            </Link>
          ) : (
            <Link
              href="/meal-plans/new"
              className="text-primary-600 text-sm hover:underline mt-2 inline-block"
            >
              Create one →
            </Link>
          )}
        </div>
      </div>

      <div className="flex gap-4">
        <Link href="/meal-plans/new" className="btn-primary">
          Create Meal Plan
        </Link>
        <Link href="/recipes" className="btn-secondary">
          Browse Recipes
        </Link>
      </div>
    </div>
  );
}
