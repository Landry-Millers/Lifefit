type Props = {
  label: string;
  value: string;
  percent: number;
  fill: "green" | "blue";
};

export function LinearMacroBar({ label, value, percent, fill }: Props) {
  const color = fill === "blue" ? "var(--accent-blue)" : "var(--accent)";
  const p = Math.min(100, Math.max(0, percent));
  return (
    <div style={{ marginTop: 14 }}>
      <div className="row-between" style={{ marginBottom: 8 }}>
        <span
          className="uppercase-tracked"
          style={{ color: "var(--muted)", letterSpacing: "0.14em" }}
        >
          {label}
        </span>
        <span style={{ fontWeight: 700, fontSize: 13, color }}>{value}</span>
      </div>
      <div
        style={{
          height: 8,
          borderRadius: 999,
          background: "rgba(255,255,255,0.06)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${p}%`,
            height: "100%",
            borderRadius: 999,
            background: color,
            boxShadow: fill === "green" ? "0 0 12px rgba(34,197,94,0.4)" : "none",
          }}
        />
      </div>
    </div>
  );
}
