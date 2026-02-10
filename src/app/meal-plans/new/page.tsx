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
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Create Meal Plan</h1>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-lg mb-4 text-sm">
          {error}
        </div>
      )}

      <div className="grid gap-6">
        {/* Manual creation */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">Create Empty Plan</h2>
          <p className="text-gray-600 text-sm mb-4">
            Create a blank meal plan and add recipes manually.
          </p>
          <form onSubmit={handleCreateManual} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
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
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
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
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Days
                </label>
                <select
                  value={days}
                  onChange={(e) => setDays(parseInt(e.target.value))}
                  className="input-field"
                >
                  {[3, 5, 7, 14].map((n) => (
                    <option key={n} value={n}>
                      {n} days
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={isCreating}
              className="btn-primary w-full"
            >
              {isCreating ? "Creating..." : "Create Empty Plan"}
            </button>
          </form>
        </div>

        {/* AI generation */}
        <div className="card p-6">
          <h2 className="text-xl font-semibold mb-4">
            Generate with AI
          </h2>
          <p className="text-gray-600 text-sm mb-4">
            Let AI create a personalized meal plan based on your preferences,
            dietary needs, and favorite cuisines.
          </p>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="btn-primary w-full"
          >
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
