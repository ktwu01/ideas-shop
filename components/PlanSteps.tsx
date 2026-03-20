import type { IdeaPlan } from "@/lib/schemas/idea";
import SkeletonCard from "./SkeletonCard";

interface PlanStepsProps {
  plan: IdeaPlan | null;
  loading?: boolean;
}

export default function PlanSteps({ plan, loading }: PlanStepsProps) {
  if (loading) {
    return (
      <div>
        <h2
          className="text-xs font-medium uppercase tracking-wider mb-3"
          style={{ color: "var(--color-muted)" }}
        >
          Exploration plan
        </h2>
        <SkeletonCard lines={4} />
        <p className="text-xs mt-2" style={{ color: "var(--color-muted)" }}>
          Generating plan…
        </p>
      </div>
    );
  }

  if (!plan || plan.steps.length === 0) {
    return (
      <p className="text-sm" style={{ color: "var(--color-muted)" }}>
        Plan unavailable.
      </p>
    );
  }

  return (
    <div>
      <h2
        className="text-xs font-medium uppercase tracking-wider mb-3"
        style={{ color: "var(--color-muted)" }}
      >
        Exploration plan
      </h2>
      <ol
        className="space-y-3"
        aria-label="AI generated exploration plan"
      >
        {plan.steps.map((step, i) => (
          <li key={i} className="flex gap-3 text-sm" style={{ color: "var(--color-text)" }}>
            <span
              className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium"
              style={{ backgroundColor: "var(--color-border)", color: "var(--color-muted)" }}
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <span style={{ fontStyle: "italic" }}>{step}</span>
          </li>
        ))}
      </ol>
      {/* Disclaimer — always visible, tested */}
      <p className="text-xs mt-4 pt-3 border-t" style={{ borderColor: "var(--color-border)", color: "var(--color-muted)" }}>
        AI-generated — verify before acting
      </p>
    </div>
  );
}
