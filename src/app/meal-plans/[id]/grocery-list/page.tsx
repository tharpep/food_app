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
      <div className="max-w-lg mx-auto page-enter">
        <div className="skeleton h-4 w-32 mb-3" />
        <div className="skeleton h-8 w-48 mb-2" />
        <div className="skeleton h-4 w-36 mb-6" />
        <div className="card p-6 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="skeleton h-5 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto page-enter">
      <Link
        href={`/meal-plans/${params.id}`}
        className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-3"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Meal Plan
      </Link>
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-0.5">
        Grocery List
      </h1>
      {planName && (
        <p className="text-xs text-gray-400 mb-6">{planName}</p>
      )}

      <div className="card p-5 sm:p-6">
        <GroceryList items={items} />
      </div>

      <div className="mt-5 flex justify-center no-print">
        <button
          onClick={() => window.print()}
          className="btn-secondary text-xs"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />
          </svg>
          Print List
        </button>
      </div>
    </div>
  );
}
