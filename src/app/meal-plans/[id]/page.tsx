"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import MealPlanGrid from "@/components/MealPlanGrid";
import { MealPlanWithEntries, MealType } from "@/types";

export default function MealPlanDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [plan, setPlan] = useState<MealPlanWithEntries | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddRecipe, setShowAddRecipe] = useState<{
    date: string;
    mealType: MealType;
  } | null>(null);
  const [savedRecipes, setSavedRecipes] = useState<
    { id: string; title: string }[]
  >([]);

  const fetchPlan = useCallback(async () => {
    try {
      const res = await fetch(`/api/meal-plans/${params.id}`);
      if (!res.ok) throw new Error("Plan not found");
      const data = await res.json();
      setPlan(data);
    } catch {
      setError("Meal plan not found");
    } finally {
      setIsLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session && params.id) {
      fetchPlan();
    }
  }, [session, params.id, fetchPlan]);

  useEffect(() => {
    if (session) {
      fetch("/api/recipes")
        .then((r) => r.json())
        .then((data) => {
          const recipes = data.recipes || data;
          setSavedRecipes(
            recipes.map((r: { id: string; title: string }) => ({
              id: r.id,
              title: r.title,
            }))
          );
        })
        .catch(() => {});
    }
  }, [session]);

  const handleRemoveEntry = async (entryId: string) => {
    await fetch(`/api/meal-plans/${params.id}/entries`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entryId }),
    });
    fetchPlan();
  };

  const handleAddRecipe = async (recipeId: string) => {
    if (!showAddRecipe) return;
    await fetch(`/api/meal-plans/${params.id}/entries`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipeId,
        date: showAddRecipe.date,
        mealType: showAddRecipe.mealType,
      }),
    });
    setShowAddRecipe(null);
    fetchPlan();
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">{error || "Plan not found"}</p>
        <Link
          href="/meal-plans"
          className="text-primary-600 hover:underline mt-4 inline-block"
        >
          Back to meal plans
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <Link
            href="/meal-plans"
            className="text-primary-600 hover:underline text-sm"
          >
            ← Back to meal plans
          </Link>
          <h1 className="text-3xl font-bold mt-2">{plan.name}</h1>
          <p className="text-gray-500 text-sm">
            {new Date(plan.startDate).toLocaleDateString()} —{" "}
            {new Date(plan.endDate).toLocaleDateString()}
          </p>
        </div>
        <Link
          href={`/meal-plans/${plan.id}/grocery-list`}
          className="btn-primary"
        >
          Grocery List
        </Link>
      </div>

      <MealPlanGrid
        startDate={new Date(plan.startDate)}
        entries={plan.entries}
        onRemoveEntry={handleRemoveEntry}
        onSlotClick={(date, mealType) => setShowAddRecipe({ date, mealType })}
      />

      {/* Add recipe modal */}
      {showAddRecipe && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[80vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">
                Add Recipe — {showAddRecipe.mealType} on{" "}
                {new Date(showAddRecipe.date).toLocaleDateString()}
              </h2>
              <button
                onClick={() => setShowAddRecipe(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {savedRecipes.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No saved recipes.</p>
                <Link
                  href="/recipes"
                  className="text-primary-600 hover:underline text-sm mt-2 inline-block"
                >
                  Browse recipes first
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {savedRecipes.map((recipe) => (
                  <button
                    key={recipe.id}
                    onClick={() => handleAddRecipe(recipe.id)}
                    className="w-full text-left p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                  >
                    {recipe.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
