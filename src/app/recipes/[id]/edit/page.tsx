"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import RecipeForm, {
  RecipeFormData,
  IngredientInput,
} from "@/components/RecipeForm";
import { RecipeWithIngredients } from "@/types";

export default function EditRecipePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [recipe, setRecipe] = useState<RecipeWithIngredients | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session && params.id) {
      fetch(`/api/recipes/${params.id}`)
        .then((r) => {
          if (!r.ok) throw new Error("Not found");
          return r.json();
        })
        .then((data) => {
          setRecipe({
            ...data,
            instructions:
              typeof data.instructions === "string"
                ? JSON.parse(data.instructions)
                : data.instructions,
            tags:
              typeof data.tags === "string"
                ? JSON.parse(data.tags)
                : data.tags,
          });
        })
        .catch(() => setError("Recipe not found"))
        .finally(() => setIsLoading(false));
    }
  }, [session, params.id]);

  const handleSubmit = async (data: RecipeFormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/recipes/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          imageUrl: data.imageUrl || null,
          prepTimeMinutes: data.prepTimeMinutes,
          cookTimeMinutes: data.cookTimeMinutes,
          servings: data.servings,
          instructions: data.instructions,
          tags: data.tags,
          ingredients: data.ingredients.map((ing) => ({
            name: ing.name,
            quantity: parseFloat(ing.quantity) || 0,
            unit: ing.unit || "whole",
            rawText: [ing.quantity, ing.unit, ing.name]
              .filter(Boolean)
              .join(" "),
          })),
        }),
      });

      if (res.ok) {
        router.push(`/recipes/${params.id}`);
      }
    } catch {
      // handled by form
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="max-w-lg mx-auto page-enter">
        <div className="skeleton h-4 w-28 mb-4" />
        <div className="card p-6 space-y-4">
          <div className="skeleton h-8 w-3/4" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-full" />
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="text-center py-20 page-enter">
        <p className="text-sm font-medium text-gray-900">
          {error || "Recipe not found"}
        </p>
        <Link
          href="/recipes"
          className="text-sm text-primary-600 font-medium mt-3 inline-block hover:text-primary-700 transition-colors"
        >
          Back to recipes
        </Link>
      </div>
    );
  }

  const initialData: Partial<RecipeFormData> = {
    title: recipe.title,
    description: recipe.description,
    imageUrl: recipe.imageUrl || "",
    prepTimeMinutes: recipe.prepTimeMinutes,
    cookTimeMinutes: recipe.cookTimeMinutes,
    servings: recipe.servings,
    instructions: recipe.instructions,
    tags: recipe.tags,
    ingredients: recipe.ingredients.map(
      (ing): IngredientInput => ({
        name: ing.name,
        quantity: ing.quantity ? String(ing.quantity) : "",
        unit: ing.unit === "whole" ? "" : ing.unit,
      })
    ),
    isQuickAdd:
      recipe.instructions.length === 0 &&
      recipe.prepTimeMinutes === 0 &&
      recipe.cookTimeMinutes === 0,
  };

  return (
    <div className="max-w-lg mx-auto page-enter">
      <Link
        href={`/recipes/${recipe.id}`}
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-4"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15.75 19.5L8.25 12l7.5-7.5"
          />
        </svg>
        Back to recipe
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-6">
        Edit Recipe
      </h1>

      <div className="card p-5 sm:p-6">
        <RecipeForm
          initialData={initialData}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
