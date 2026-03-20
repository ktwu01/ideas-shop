import type { IdeaPlan } from "@/lib/schemas/idea";
import SkeletonCard from "./SkeletonCard";

interface PlanStepsProps {
  plan: IdeaPlan | null;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
}

export default function PlanSteps({ plan, loading, error, onRetry }: PlanStepsProps) {
  if (loading) {
    return (
      <div>
        <h2
          className="text-xs font-medium uppercase tracking-wider mb-3"
          style={{ color: "var(--color-muted)" }}
        >
          探索计划
        </h2>
        <SkeletonCard lines={4} />
        <p className="text-xs mt-2" style={{ color: "var(--color-muted)" }}>
          正在生成计划……
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h2
          className="text-xs font-medium uppercase tracking-wider mb-3"
          style={{ color: "var(--color-muted)" }}
        >
          探索计划
        </h2>
        <p className="text-sm mb-2" style={{ color: "var(--color-muted)" }}>
          ⚠ 计划生成失败
        </p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-sm underline"
            style={{ color: "var(--color-accent)" }}
          >
            重试
          </button>
        )}
      </div>
    );
  }

  if (!plan || plan.steps.length === 0) {
    return (
      <p className="text-sm" style={{ color: "var(--color-muted)" }}>
        暂无计划。
      </p>
    );
  }

  return (
    <div>
      <h2
        className="text-xs font-medium uppercase tracking-wider mb-3"
        style={{ color: "var(--color-muted)" }}
      >
        探索计划
      </h2>
      <ol
        className="space-y-3"
        aria-label="AI 生成的探索计划"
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
        AI 生成 — 请自行验证后再行动
      </p>
    </div>
  );
}
