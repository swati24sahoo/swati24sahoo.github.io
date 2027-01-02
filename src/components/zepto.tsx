import type { CaseStudy, DispatchOption, Hypothesis, Kpi, Unit, Value } from "@/content/schema";
import { SourceTag } from "./ui";

const number = (n: number) => n.toLocaleString("en-IN");

function format(value: Value, unit: Unit) {
  const text = typeof value === "number" ? number(value) : value.map(number).join("–");
  if (unit === "INR") return `₹${text}`;
  if (unit === "INR crore") return `₹${text} crore`;
  if (unit === "%" || unit === "x") return text + unit;
  return unit === "count" || unit === "score" ? text : `${text} ${unit}`;
}

function formatTarget({ value, unit, direction, kind }: Hypothesis) {
  if (kind === "level") return `${direction === "down" ? "Below " : ""}${format(value, unit)}`;
  if (value === 0) return "Above zero";
  if (unit === "score") return `${format(value, unit)} or higher`;
  return `${direction === "up" ? "Up" : "Down"} ${format(value, unit)}`;
}

export function KpiStrip({ items }: { items: readonly Kpi[] }) {
  return (
    <div className="mt-5">
      <p className="mb-3 text-white">FY26 at a glance <SourceTag source="dossier-summary" /></p>
      <dl className="grid grid-cols-2 gap-2.5 min-[700px]:gap-4 min-[900px]:grid-cols-4">
        {items.map(k => (
          <div key={k.label} className="rounded-3xl border border-white/60 bg-figure p-3.5 text-label min-[700px]:p-5">
            <dt>{k.label}</dt>
            <dd className="my-1 font-display text-h3 font-bold leading-tight tracking-tight">{k.display}{k.unit && <small className="ml-1 text-label tracking-normal">{k.unit}</small>}</dd>
            <dd>{k.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const SCALE = 15; // minutes shown across the full width

const Bar = ({ from, to, className, children }: { from: number; to: number; className: string; children: string }) => (
  <span className={className} style={{ left: `${(from / SCALE) * 100}%`, width: `${((to - from) / SCALE) * 100}%` }}>{children}</span>
);

export function DispatchLanes({ options }: { options: readonly DispatchOption[] }) {
  return (
    <div className="grid gap-5 min-[700px]:grid-cols-2">
      {options.map(o => {
        const leaves = Math.max(o.packed, o.riderArrives);
        return (
          <div key={o.name} className="grid gap-2 rounded-[14px] bg-inner p-5">
            <h3 className="text-title">{o.name}</h3>
            <div className="grid grid-cols-[48px_1fr] items-center gap-x-2.5 gap-y-2 text-label" aria-hidden="true">
              <span>Store</span>
              <div className="track">
                <Bar from={0} to={o.packed} className="bg-leaf">Pack</Bar>
                {leaves > o.packed && <Bar from={o.packed} to={leaves} className="bg-coral">Waits</Bar>}
              </div>
              <span>Rider</span>
              <div className="track">
                <Bar from={0} to={o.riderArrives} className="border-[1.5px] border-green">To store</Bar>
                <Bar from={leaves} to={o.delivered} className="bg-green text-white">To door</Bar>
              </div>
            </div>
            <p><b>{o.delivered} minutes</b> to the door. {o.note}</p>
          </div>
        );
      })}
    </div>
  );
}

export function CaseRecord({ study, titles }: { study: CaseStudy; titles: Record<string, string> }) {
  return (
    <details>
      <summary>{study.title}</summary>
      <div className="grid gap-5 pb-6 text-label">
        <p>{study.problem}</p>
        <div className="grid gap-x-10 gap-y-5 min-[700px]:grid-cols-2">
          <div><h4 className="mb-2">Baseline</h4>
            <ul className="grid gap-2">{study.baseline.map(b => <li key={b.label}><b>{format(b.value, b.unit)}</b> {b.label} <SourceTag source={b.source} /></li>)}</ul></div>
          <div><h4 className="mb-2">Fix</h4>
            <ul className="grid gap-2">{study.fix.map(f => <li key={f}>{f}</li>)}</ul></div>
          <div><h4 className="mb-2">Targets <SourceTag source="ab-hypothesis" /></h4>
            <ul className="grid gap-2">{study.targets.map(t => <li key={t.label}><b>{formatTarget(t)}</b> {t.label}. Baseline: {t.baseline ?? "none yet"}</li>)}</ul></div>
          <div><h4 className="mb-2">Guardrails <SourceTag source="ab-hypothesis" /></h4>
            <ul className="grid gap-2">{study.guardrails.map(g => <li key={g.metric}><b>{g.metric}:</b> {g.limit}. If it breaks: {g.onBreach[0].toLowerCase() + g.onBreach.slice(1)}</li>)}</ul></div>
        </div>
        {study.tensions.map(t => <div key={t.issue}><h4 className="mb-1">Conflict with “{titles[t.with]}”</h4><p>{t.issue}. <b>{t.resolution}.</b></p></div>)}
        <div><h4 className="mb-1">Still unknown</h4><p>{study.openQuestions.join("; ")}.</p></div>
      </div>
    </details>
  );
}
