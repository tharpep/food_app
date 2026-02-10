"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import RecipeCard from "@/components/RecipeCard";
import RecipeSearch from "@/components/RecipeSearch";

interface Recipe {
  id: string;
  title: string;
  imageUrl: string | null;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  tags: string[];
}

interface SpoonacularResult {
  id: number;
  title: string;
  image: string;
}

type Tab = "saved" | "search";

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="card">
          <div className="skeleton aspect-[4/3] !rounded-none" />
          <div className="p-3.5 space-y-2">
            <div className="skeleton h-4 w-3/4" />
            <div className="skeleton h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function RecipesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("saved");
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [searchResults, setSearchResults] = useState<SpoonacularResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/recipes")
        .then((r) => r.json())
        .then((data) => {
          const recipes = data.recipes || data;
          setSavedRecipes(
            recipes.map((r: Record<string, unknown>) => ({
              ...r,
              tags: typeof r.tags === "string" ? JSON.parse(r.tags as string) : r.tags,
            }))
          );
        })
        .catch(() => {})
        .finally(() => setInitialLoading(false));
    }
  }, [session]);

  const handleSearch = async (
    query: string,
    filters: { cuisine?: string; diet?: string; maxReadyTime?: number }
  ) => {
    if (!query.trim()) return;
    setIsLoading(true);
    try {
      const params = new URLSearchParams({ query });
      if (filters.cuisine) params.set("cuisine", filters.cuisine);
      if (filters.diet) params.set("diet", filters.diet);
      if (filters.maxReadyTime)
        params.set("maxReadyTime", String(filters.maxReadyTime));

      const res = await fetch(`/api/recipes/search?${params}`);
      const data = await res.json();
      setSearchResults(data.results || []);
      setTab("search");
    } catch {
      // silently fail
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveSpoonacular = async (spoonacularId: number) => {
    setSavingId(spoonacularId);
    try {
      const res = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ spoonacularId }),
      });
      if (res.ok) {
        const recipe = await res.json();
        setSavedRecipes((prev) => [
          {
            ...recipe,
            tags:
              typeof recipe.tags === "string"
                ? JSON.parse(recipe.tags)
                : recipe.tags,
          },
          ...prev,
        ]);
      }
    } catch {
      // silently fail
    } finally {
      setSavingId(null);
    }
  };

  if (status === "loading") {
    return (
      <div className="page-enter">
        <div className="skeleton h-8 w-32 mb-6" />
        <div className="skeleton h-11 w-full mb-4" />
        <SkeletonGrid />
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Recipes
        </h1>
        <Link href="/recipes/new" className="btn-primary text-sm">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Recipe
        </Link>
      </div>

      <RecipeSearch onSearch={handleSearch} isLoading={isLoading} />

      {/* Tabs */}
      <div className="flex gap-1 mt-6 mb-5 border-b border-gray-100">
        {(
          [
            { key: "saved" as Tab, label: "My Recipes", count: savedRecipes.length },
            { key: "search" as Tab, label: "Search Results", count: searchResults.length },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative pb-2.5 px-3 text-sm font-medium transition-colors ${
              tab === t.key
                ? "text-gray-900"
                : "text-gray-400 hover:text-gray-600"
            }`}
          >
            {t.label}
            <span className={`ml-1.5 text-xs tabular-nums ${
              tab === t.key ? "text-primary-600" : "text-gray-300"
            }`}>
              {t.count}
            </span>
            {tab === t.key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === "saved" && (
        <>
          {initialLoading ? (
            <SkeletonGrid />
          ) : savedRecipes.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900">No saved recipes yet</p>
              <p className="text-xs text-gray-400 mt-1 mb-4">
                Search for recipes above or create your own.
              </p>
              <Link href="/recipes/new" className="btn-secondary text-sm">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                Create Recipe
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  id={recipe.id}
                  title={recipe.title}
                  imageUrl={recipe.imageUrl}
                  prepTimeMinutes={recipe.prepTimeMinutes}
                  cookTimeMinutes={recipe.cookTimeMinutes}
                  servings={recipe.servings}
                  tags={recipe.tags}
                />
              ))}
            </div>
          )}
        </>
      )}

      {tab === "search" && (
        <>
          {searchResults.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-gray-900">No results yet</p>
              <p className="text-xs text-gray-400 mt-1">
                Search for recipes using the bar above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {searchResults.map((result) => (
                <RecipeCard
                  key={result.id}
                  id={String(result.id)}
                  title={result.title}
                  imageUrl={result.image}
                  prepTimeMinutes={0}
                  cookTimeMinutes={0}
                  servings={0}
                  tags={[]}
                  showSaveButton
                  onSave={() => handleSaveSpoonacular(result.id)}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Toast */}
      {savingId && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white text-sm px-4 py-3 rounded-xl shadow-overlay animate-slide-up flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Saving recipe...
        </div>
      )}
    </div>
  );
}
