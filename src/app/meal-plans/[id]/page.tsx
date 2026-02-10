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
      <div className="page-enter">
        <div className="skeleton h-4 w-32 mb-3" />
        <div className="skeleton h-8 w-64 mb-2" />
        <div className="skeleton h-4 w-40 mb-6" />
        <div className="card p-6">
          <div className="grid grid-cols-8 gap-2">
            {Array.from({ length: 32 }).map((_, i) => (
              <div key={i} className="skeleton h-20 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !plan) {
    return (
      <div className="text-center py-20 page-enter">
        <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-900">{error || "Plan not found"}</p>
        <Link
          href="/meal-plans"
          className="text-sm text-primary-600 font-medium mt-3 inline-block hover:text-primary-700 transition-colors"
        >
          Back to meal plans
        </Link>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-6">
        <div>
          <Link
            href="/meal-plans"
            className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
            Meal Plans
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {plan.name}
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {new Date(plan.startDate).toLocaleDateString()} –{" "}
            {new Date(plan.endDate).toLocaleDateString()}
          </p>
        </div>
        <Link
          href={`/meal-plans/${plan.id}/grocery-list`}
          className="btn-secondary shrink-0"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
          </svg>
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
        <>
          <div className="overlay" onClick={() => setShowAddRecipe(null)} />
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
            <div
              className="bg-white rounded-t-2xl sm:rounded-2xl shadow-overlay w-full sm:max-w-sm max-h-[80vh] overflow-y-auto animate-slide-up sm:animate-scale-in"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sm:hidden flex justify-center pt-3 pb-1">
                <div className="w-8 h-1 rounded-full bg-gray-200" />
              </div>

              <div className="p-5">
                <div className="flex justify-between items-center mb-1">
                  <h2 className="text-base font-semibold text-gray-900">
                    Add Recipe
                  </h2>
                  <button
                    onClick={() => setShowAddRecipe(null)}
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-xs text-gray-400 mb-4 capitalize">
                  {showAddRecipe.mealType} &middot;{" "}
                  {new Date(showAddRecipe.date).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </p>

                {savedRecipes.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm text-gray-500">No saved recipes.</p>
                    <Link
                      href="/recipes"
                      className="text-sm text-primary-600 font-medium mt-2 inline-block hover:text-primary-700 transition-colors"
                    >
                      Browse recipes first
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {savedRecipes.map((recipe) => (
                      <button
                        key={recipe.id}
                        onClick={() => handleAddRecipe(recipe.id)}
                        className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50 active:bg-gray-100 transition-colors"
                      >
                        {recipe.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
