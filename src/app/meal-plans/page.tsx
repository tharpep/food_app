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
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Meal Plans</h1>
        <Link href="/meal-plans/new" className="btn-primary">
          New Plan
        </Link>
      </div>

      {plans.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No meal plans yet.</p>
          <p className="text-sm mt-1">Create your first meal plan!</p>
          <Link href="/meal-plans/new" className="btn-primary mt-4 inline-block">
            Create Meal Plan
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {plans.map((plan) => (
            <div key={plan.id} className="card p-6 flex justify-between items-center">
              <div>
                <Link
                  href={`/meal-plans/${plan.id}`}
                  className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                >
                  {plan.name}
                </Link>
                <div className="flex gap-4 text-sm text-gray-500 mt-1">
                  <span>
                    {new Date(plan.startDate).toLocaleDateString()} —{" "}
                    {new Date(plan.endDate).toLocaleDateString()}
                  </span>
                  <span>{plan._count.entries} meals planned</span>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/meal-plans/${plan.id}`}
                  className="btn-secondary text-sm"
                >
                  View
                </Link>
                <Link
                  href={`/meal-plans/${plan.id}/grocery-list`}
                  className="btn-secondary text-sm"
                >
                  Grocery List
                </Link>
                <button
                  onClick={() => handleDelete(plan.id)}
                  className="btn-danger text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
