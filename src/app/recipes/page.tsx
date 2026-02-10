"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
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

export default function RecipesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("saved");
  const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
  const [searchResults, setSearchResults] = useState<SpoonacularResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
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
        .catch(() => {});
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
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Recipes</h1>
      </div>

      <RecipeSearch onSearch={handleSearch} isLoading={isLoading} />

      <div className="flex gap-4 mt-6 mb-4 border-b">
        <button
          onClick={() => setTab("saved")}
          className={`pb-2 px-1 font-medium text-sm ${
            tab === "saved"
              ? "border-b-2 border-primary-600 text-primary-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          My Recipes ({savedRecipes.length})
        </button>
        <button
          onClick={() => setTab("search")}
          className={`pb-2 px-1 font-medium text-sm ${
            tab === "search"
              ? "border-b-2 border-primary-600 text-primary-600"
              : "text-gray-500 hover:text-gray-700"
          }`}
        >
          Search Results ({searchResults.length})
        </button>
      </div>

      {tab === "saved" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {savedRecipes.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <p className="text-lg">No saved recipes yet.</p>
              <p className="text-sm mt-1">
                Search for recipes above to get started!
              </p>
            </div>
          ) : (
            savedRecipes.map((recipe) => (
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
            ))
          )}
        </div>
      )}

      {tab === "search" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {searchResults.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <p className="text-lg">No results yet.</p>
              <p className="text-sm mt-1">
                Search for recipes using the search bar above.
              </p>
            </div>
          ) : (
            searchResults.map((result) => (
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
            ))
          )}
          {savingId && (
            <div className="fixed bottom-4 right-4 bg-primary-600 text-white px-4 py-2 rounded-lg shadow-lg">
              Saving recipe...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
