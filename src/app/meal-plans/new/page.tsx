"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import GeneratePlanModal, {
  GenerateOptions,
} from "@/components/GeneratePlanModal";

export default function NewMealPlanPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [days, setDays] = useState(7);
  const [isCreating, setIsCreating] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + days - 1);

  const handleCreateManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreating(true);
    setError("");

    try {
      const res = await fetch("/api/meal-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || `Week of ${new Date(startDate).toLocaleDateString()}`,
          startDate,
          endDate: endDate.toISOString().split("T")[0],
        }),
      });

      if (res.ok) {
        const plan = await res.json();
        router.push(`/meal-plans/${plan.id}`);
      } else {
        setError("Failed to create meal plan.");
      }
    } catch {
      setError("Something went wrong.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleGenerate = async (options: GenerateOptions) => {
    setIsGenerating(true);
    setError("");

    try {
      const res = await fetch("/api/meal-plans/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(options),
      });

      if (res.ok) {
        const plan = await res.json();
        setShowGenerateModal(false);
        router.push(`/meal-plans/${plan.id}`);
      } else {
        const data = await res.json();
        setError(data.error || "Failed to generate meal plan.");
      }
    } catch {
      setError("Something went wrong with AI generation.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="max-w-lg mx-auto page-enter">
        <div className="skeleton h-8 w-48 mb-6" />
        <div className="card p-6 space-y-4">
          <div className="skeleton h-5 w-32" />
          <div className="skeleton h-10 w-full" />
          <div className="skeleton h-10 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto page-enter">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-6">
        Create Meal Plan
      </h1>

      {error && (
        <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-5 font-medium">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Manual */}
        <div className="card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-1">
            Create Empty Plan
          </h2>
          <p className="text-xs text-gray-400 mb-4">
            Start blank and add recipes manually.
          </p>
          <form onSubmit={handleCreateManual} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">
                Plan Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={`Week of ${new Date(startDate).toLocaleDateString()}`}
                className="input-field"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Duration
                </label>
                <select
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value))}
                  className="input-field"
                >
                  {[3, 5, 7, 14].map((n) => (
                    <option key={n} value={n}>{n} days</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="btn-primary w-full"
            >
              {isCreating ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating...
                </span>
              ) : (
                "Create Empty Plan"
              )}
            </button>
          </form>
        </div>

        {/* Divider */}
        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-100" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-surface-50 px-3 text-xs text-gray-400">or</span>
          </div>
        </div>

        {/* AI */}
        <div className="card p-5 sm:p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-1">
            Generate with AI
          </h2>
          <p className="text-xs text-gray-400 mb-4">
            Let AI build a plan based on your preferences and dietary needs.
          </p>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="btn-primary w-full"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
            </svg>
            Generate Meal Plan
          </button>
        </div>
      </div>

      <GeneratePlanModal
        isOpen={showGenerateModal}
        onClose={() => setShowGenerateModal(false)}
        onGenerate={handleGenerate}
        isLoading={isGenerating}
      />
    </div>
  );
}
