import type { IdeaBrief as IdeaBriefType } from "@/lib/schemas/idea";

export default function IdeaBrief({ brief }: { brief: IdeaBriefType }) {
  return (
    <div className="space-y-5">
      <h1 style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}>
        {brief.title}
      </h1>

      <section>
        <h2
          className="text-xs font-medium uppercase tracking-wider mb-1"
          style={{ color: "var(--color-muted)" }}
        >
          Problem
        </h2>
        <p style={{ color: "var(--color-text)" }}>{brief.problem}</p>
      </section>

      <section>
        <h2
          className="text-xs font-medium uppercase tracking-wider mb-1"
          style={{ color: "var(--color-muted)" }}
        >
          Hypothesis
        </h2>
        <p style={{ color: "var(--color-text)" }}>{brief.hypothesis}</p>
      </section>

      {brief.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {brief.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs px-2 py-0.5 rounded border"
              style={{
                borderColor: "var(--color-border)",
                color: "var(--color-muted)",
                backgroundColor: "var(--color-surface)",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {brief.next_actions.length > 0 && (
        <section>
          <h2
            className="text-xs font-medium uppercase tracking-wider mb-2"
            style={{ color: "var(--color-muted)" }}
          >
            Next actions
          </h2>
          <ul className="space-y-1">
            {brief.next_actions.map((action, i) => (
              <li key={i} className="flex gap-2 text-sm" style={{ color: "var(--color-text)" }}>
                <span style={{ color: "var(--color-accent)" }}>→</span>
                {action}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
