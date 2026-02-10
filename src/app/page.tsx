"use client";

import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface DashboardData {
  currentPlan: {
    id: string;
    name: string;
    entryCount: number;
  } | null;
  recipeCount: number;
  planCount: number;
}

function SkeletonDashboard() {
  return (
    <div className="page-enter">
      <div className="skeleton h-8 w-64 mb-2" />
      <div className="skeleton h-5 w-48 mb-8" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card p-5">
            <div className="skeleton h-3 w-20 mb-3" />
            <div className="skeleton h-8 w-12 mb-2" />
            <div className="skeleton h-3 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const { data: session, status } = useSession();
  const [dashData, setDashData] = useState<DashboardData | null>(null);

  useEffect(() => {
    if (session) {
      fetch("/api/meal-plans?limit=1")
        .then((r) => r.json())
        .then((plans) => {
          const currentPlan = plans[0]
            ? {
                id: plans[0].id,
                name: plans[0].name,
                entryCount: plans[0]._count?.entries ?? 0,
              }
            : null;
          setDashData((prev) => ({
            ...prev!,
            currentPlan,
            planCount: plans.length || 0,
            recipeCount: prev?.recipeCount ?? 0,
          }));
        })
        .catch(() => {});

      fetch("/api/recipes?limit=1")
        .then((r) => r.json())
        .then((data) => {
          setDashData((prev) => ({
            ...prev!,
            recipeCount: data.total ?? data.length ?? 0,
            currentPlan: prev?.currentPlan ?? null,
            planCount: prev?.planCount ?? 0,
          }));
        })
        .catch(() => {});
    }
  }, [session]);

  if (status === "loading") {
    return <SkeletonDashboard />;
  }

  // ── Landing page (unauthenticated) ──
  if (!session) {
    return (
      <div className="page-enter">
        {/* Hero */}
        <div className="text-center pt-12 pb-16 sm:pt-20 sm:pb-24">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-[1.1]">
            Plan smarter,
            <br />
            eat better.
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-500 max-w-md mx-auto leading-relaxed">
            Discover recipes, build weekly meal plans with AI, and generate
            grocery lists — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
            <Link
              href="/register"
              className="btn-primary text-base px-6 py-3"
            >
              Get started
            </Link>
            <Link
              href="/login"
              className="btn-secondary text-base px-6 py-3"
            >
              Log in
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto pb-12">
          {[
            {
              title: "Discover Recipes",
              desc: "Search thousands of recipes or save your own favorites to build a personal collection.",
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              ),
            },
            {
              title: "AI Meal Plans",
              desc: "Generate personalized weekly meal plans based on your dietary preferences and goals.",
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
                </svg>
              ),
            },
            {
              title: "Grocery Lists",
              desc: "Auto-generate consolidated shopping lists from your meal plan, grouped by category.",
              icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15a2.25 2.25 0 012.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                </svg>
              ),
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="card p-6 text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-3">
                {feature.icon}
              </div>
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-500 leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Dashboard (authenticated) ──
  return (
    <div className="page-enter">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Welcome back{session.user?.name ? `, ${session.user.name}` : ""}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Here&apos;s your meal planning overview.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {/* Saved Recipes stat */}
        <div className="card p-5 group">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Saved Recipes
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">
            {dashData?.recipeCount ?? <span className="skeleton inline-block w-8 h-7" />}
          </p>
          <Link
            href="/recipes"
            className="text-sm text-primary-600 font-medium mt-2 inline-block hover:text-primary-700 transition-colors"
          >
            Browse recipes
          </Link>
        </div>

        {/* Meal Plans stat */}
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Meal Plans
          </p>
          <p className="text-2xl font-bold text-gray-900 mt-1 tabular-nums">
            {dashData?.planCount ?? <span className="skeleton inline-block w-8 h-7" />}
          </p>
          <Link
            href="/meal-plans"
            className="text-sm text-primary-600 font-medium mt-2 inline-block hover:text-primary-700 transition-colors"
          >
            View plans
          </Link>
        </div>

        {/* Current Plan stat */}
        <div className="card p-5">
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            Current Plan
          </p>
          <p className="text-base font-semibold text-gray-900 mt-1 truncate">
            {dashData?.currentPlan?.name ?? "No active plan"}
          </p>
          {dashData?.currentPlan ? (
            <Link
              href={`/meal-plans/${dashData.currentPlan.id}`}
              className="text-sm text-primary-600 font-medium mt-2 inline-block hover:text-primary-700 transition-colors"
            >
              View plan
            </Link>
          ) : (
            <Link
              href="/meal-plans/new"
              className="text-sm text-primary-600 font-medium mt-2 inline-block hover:text-primary-700 transition-colors"
            >
              Create one
            </Link>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/meal-plans/new" className="btn-primary">
          Create Meal Plan
        </Link>
        <Link href="/recipes" className="btn-secondary">
          Browse Recipes
        </Link>
      </div>
    </div>
  );
}
