import type { IdeaBrief as IdeaBriefType } from "@/lib/schemas/idea";

export default function IdeaBrief({ brief }: { brief: IdeaBriefType }) {
  return (
    <div className="space-y-5">
      {/* Original words — immutable record */}
      {brief.raw_input && (
        <blockquote
          className="border-l-2 pl-4 text-sm italic"
          style={{ borderColor: "var(--color-accent)", color: "var(--color-muted)" }}
        >
          "{brief.raw_input}"
          {brief.captured_at && (
            <span className="block text-xs mt-1 not-italic" style={{ color: "var(--color-muted)", opacity: 0.6 }}>
              {new Date(brief.captured_at).toLocaleString("zh-CN", { timeZone: "UTC", hour12: false })} UTC
            </span>
          )}
        </blockquote>
      )}

      <h1 style={{ fontFamily: "var(--font-serif)", color: "var(--color-text)" }}>
        {brief.title}
      </h1>

      <section>
        <h2
          className="text-xs font-medium uppercase tracking-wider mb-1"
          style={{ color: "var(--color-muted)" }}
        >
          问题
        </h2>
        <p style={{ color: "var(--color-text)" }}>{brief.problem}</p>
      </section>

      <section>
        <h2
          className="text-xs font-medium uppercase tracking-wider mb-1"
          style={{ color: "var(--color-muted)" }}
        >
          假设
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
            下一步行动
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
