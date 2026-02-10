"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

interface MealPlanSummary {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  _count: { entries: number };
}

export default function MealPlansPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [plans, setPlans] = useState<MealPlanSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (session) {
      fetch("/api/meal-plans")
        .then((r) => r.json())
        .then((data) => setPlans(data))
        .catch(() => {})
        .finally(() => setIsLoading(false));
    }
  }, [session]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this meal plan?")) return;
    await fetch(`/api/meal-plans/${id}`, { method: "DELETE" });
    setPlans((prev) => prev.filter((p) => p.id !== id));
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="page-enter">
        <div className="flex justify-between items-center mb-6">
          <div className="skeleton h-8 w-40" />
          <div className="skeleton h-10 w-28 rounded-xl" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card p-5">
              <div className="skeleton h-5 w-48 mb-2" />
              <div className="skeleton h-4 w-64" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Meal Plans</h1>
        <Link href="/meal-plans/new" className="btn-primary">
          New Plan
        </Link>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-900">No meal plans yet</p>
          <p className="text-xs text-gray-400 mt-1 mb-4">Create your first meal plan to get started.</p>
          <Link href="/meal-plans/new" className="btn-primary">
            Create Meal Plan
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {plans.map((plan) => (
            <div key={plan.id} className="card p-4 sm:p-5 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/meal-plans/${plan.id}`}
                    className="text-base font-semibold text-gray-900 hover:text-primary-600 transition-colors truncate block"
                  >
                    {plan.name}
                  </Link>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mt-1">
                    <span>
                      {new Date(plan.startDate).toLocaleDateString()} –{" "}
                      {new Date(plan.endDate).toLocaleDateString()}
                    </span>
                    <span className="tabular-nums">{plan._count.entries} meals</span>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Link
                    href={`/meal-plans/${plan.id}`}
                    className="btn-secondary text-xs !py-2"
                  >
                    View
                  </Link>
                  <Link
                    href={`/meal-plans/${plan.id}/grocery-list`}
                    className="btn-secondary text-xs !py-2"
                  >
                    Groceries
                  </Link>
                  <button
                    onClick={() => handleDelete(plan.id)}
                    className="btn-danger text-xs !py-2"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
