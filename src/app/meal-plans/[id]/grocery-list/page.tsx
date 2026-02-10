"use client";

import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import GroceryList from "@/components/GroceryList";

interface GroceryItem {
  name: string;
  totalQuantity: number;
  unit: string;
  rawItems: string[];
  category: string;
  checked: boolean;
}

export default function GroceryListPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const [items, setItems] = useState<Record<string, GroceryItem[]>>({});
  const [planName, setPlanName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session && params.id) {
      fetch(`/api/meal-plans/${params.id}/grocery-list`)
        .then((r) => r.json())
        .then((data) => {
          setItems(data.grouped || {});
          setPlanName(data.planName || "");
        })
        .catch(() => {})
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

  return (
    <div className="max-w-2xl mx-auto">
      <Link
        href={`/meal-plans/${params.id}`}
        className="text-primary-600 hover:underline text-sm"
      >
        ← Back to meal plan
      </Link>
      <h1 className="text-3xl font-bold mt-2 mb-1">Grocery List</h1>
      {planName && (
        <p className="text-gray-500 text-sm mb-6">For: {planName}</p>
      )}

      <div className="card p-6">
        <GroceryList items={items} />
      </div>

      <div className="mt-4 text-center">
        <button
          onClick={() => window.print()}
          className="btn-secondary text-sm"
        >
          Print List
        </button>
      </div>
    </div>
  );
}
