export default function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div
      className="rounded-lg p-5 border"
      style={{ borderColor: "var(--color-border)", backgroundColor: "var(--color-surface)" }}
      aria-hidden="true"
    >
      <div className="skeleton h-5 w-2/3 rounded mb-3" />
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <div key={i} className={`skeleton h-3 rounded mb-2 ${i === lines - 2 ? "w-1/2" : "w-full"}`} />
      ))}
    </div>
  );
}
