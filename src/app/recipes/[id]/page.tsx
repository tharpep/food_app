"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { RecipeWithIngredients } from "@/types";

export default function RecipeDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [recipe, setRecipe] = useState<RecipeWithIngredients | null>(null);
  const [isLoading, setIsLoading] = useState(true);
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
          if (!r.ok) throw new Error("Recipe not found");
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

  if (status === "loading" || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500 text-lg">{error || "Recipe not found"}</p>
        <Link href="/recipes" className="text-primary-600 hover:underline mt-4 inline-block">
          Back to recipes
        </Link>
      </div>
    );
  }

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <div className="max-w-4xl mx-auto">
      <Link
        href="/recipes"
        className="text-primary-600 hover:underline text-sm mb-4 inline-block"
      >
        ← Back to recipes
      </Link>

      <div className="card">
        {recipe.imageUrl && (
          <div className="relative h-64 sm:h-96">
            <Image
              src={recipe.imageUrl}
              alt={recipe.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-bold text-gray-900">{recipe.title}</h1>

          {recipe.description && (
            <p className="text-gray-600 mt-2">{recipe.description}</p>
          )}

          <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-500">
            {recipe.prepTimeMinutes > 0 && (
              <span>Prep: {recipe.prepTimeMinutes} min</span>
            )}
            {recipe.cookTimeMinutes > 0 && (
              <span>Cook: {recipe.cookTimeMinutes} min</span>
            )}
            {totalTime > 0 && <span>Total: {totalTime} min</span>}
            <span>{recipe.servings} servings</span>
          </div>

          {recipe.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {recipe.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-primary-50 text-primary-700 text-sm rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {recipe.ingredients.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-3">Ingredients</h2>
              <ul className="space-y-2">
                {recipe.ingredients.map((ing) => (
                  <li key={ing.id} className="flex items-start gap-2">
                    <span className="text-primary-500 mt-1">•</span>
                    <span>{ing.rawText}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {recipe.instructions.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-3">Instructions</h2>
              <ol className="space-y-3">
                {recipe.instructions.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex-shrink-0 w-7 h-7 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center text-sm font-medium">
                      {i + 1}
                    </span>
                    <span className="text-gray-700 pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {recipe.sourceUrl && (
            <div className="mt-8 pt-4 border-t">
              <a
                href={recipe.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-600 hover:underline text-sm"
              >
                View original recipe →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
