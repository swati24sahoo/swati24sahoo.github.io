import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { companyPath, findStudy, studyPath } from "@/content/companies";
import type { Company, Decision, DispatchOption, Hypothesis, Kpi, Screen, Seo, SourcedTable, Study, Tension, Tldr, TraceStep, Unit, Value } from "@/content/schema";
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

export function KpiStrip({ title, items }: { title: string; items: readonly Kpi[] }) {
  return (
    <div className="mt-5">
      <p className="mb-3 text-white">{title} <SourceTag source="reported" /></p>
      <dl className="figures grid grid-cols-2 gap-2.5 min-[700px]:gap-4 min-[900px]:grid-cols-4">
        {items.map((k, i) => (
          <div key={k.label} style={{ "--i": i } as CSSProperties} className="lift rounded-3xl border border-white/60 bg-figure p-3.5 text-label min-[700px]:p-5">
            <dt>{k.label}</dt>
            <dd className="my-1 font-display text-h3 font-bold leading-tight tracking-tight">{k.display}{k.unit && <>{" "}<small className="inline-block text-label tracking-normal">{k.unit}</small></>}</dd>
            <dd>{k.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function TldrStrip({ items }: { items: readonly Tldr[] }) {
  return (
    <dl aria-label="Summary" className="grid gap-x-6 border-y border-white/30 min-[700px]:grid-cols-2 min-[1000px]:grid-cols-4">
      {items.map(i => (
        <div key={i.term} className="grid content-start gap-1 py-4">
          <dt className="text-label font-semibold text-lime">{i.term}</dt>
          <dd className="text-label">{i.text} {i.source && <SourceTag source={i.source} />}</dd>
        </div>
      ))}
    </dl>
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
          <div key={o.name} className="rise lift grid gap-2 rounded-[14px] bg-inner p-5">
            <h3 className="text-title">{o.name}</h3>
            <div className="grid grid-cols-[44px_1fr] items-center gap-x-1.5 gap-y-2 text-label" aria-hidden="true">
              <span>Store</span>
              <div className="track">
                <Bar from={0} to={o.packed} className="bg-leaf">Pack</Bar>
                {leaves > o.packed && <Bar from={o.packed} to={leaves} className="bg-coral">Waits</Bar>}
              </div>
              <span>Rider</span>
              <div className="track">
                <Bar from={0} to={o.riderArrives} className="border-[1.5px] border-green">Pickup</Bar>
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

interface ShareImage { url: string; width: number; height: number; alt: string }

/** The picture shown when a page's link is shared. scripts/make-share-pictures.mjs draws it. */
export const shareImage = (company: Company, study?: Study): ShareImage => ({
  url: `/share/${study ? `${company.slug}-${study.slug}` : company.slug}.png`,
  width: 1200, height: 630,
  alt: study ? `${company.name} case study by Swati Sahoo: ${study.name}. ${study.title}` : `${company.name} case studies by Swati Sahoo. ${company.title}`,
});

export const pageMetadata = ({ title, description }: Seo, path: string, image: ShareImage, type: "article" | "website" = "article"): Metadata => ({
  title, description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
});

/** The opening card of a company page or a case study. */
export function Opening({ crumbs, badges, title, tldr, children }: { crumbs: ReactNode; badges: readonly string[]; title: string; tldr: readonly Tldr[]; children: ReactNode }) {
  return (
    <div className="glass dark opened grid gap-5">
      <nav aria-label="Breadcrumb" className="text-label">{crumbs}</nav>
      <ul className="flex flex-wrap gap-2">{badges.map(b => <li key={b} className="rounded-full bg-lime px-3.5 py-0.5 text-label font-semibold text-deep">{b}</li>)}</ul>
      <h1 className="max-w-[20ch] text-h1">{title}</h1>
      <TldrStrip items={tldr} />
      {children}
    </div>
  );
}

export const Crumb = ({ href, children }: { href: string; children: ReactNode }) => <><a className="inline-flex min-h-11 items-center underline" href={href}>{children}</a> / </>;

export function StudyCards({ company }: { company: Company }) {
  return (
    <ul className="study-cards">
      {company.studies.map(s => (
        <li key={s.slug}>
          <article className="glass cover rise lift flex h-full flex-col items-start gap-3 !bg-figure">
            <h3 className="text-h3">{s.name}</h3>
            <p>{s.card.text}</p>
            <p className="text-label"><b className="block font-display text-h3 tracking-tight">{s.card.figure}</b>{s.card.label} <SourceTag source={s.card.source} /></p>
            <a className="button mt-auto" href={studyPath(company, s)}>Read<span className="sr-only"> the {s.name} case study</span></a>
          </article>
        </li>
      ))}
    </ul>
  );
}

export const traceTable = (steps: readonly TraceStep[]): SourcedTable => ({
  columns: ["Time", "What happens", "Decision", "Guardrail"],
  rows: steps.map(s => [s.at, s.event, s.decision, s.guardrail ?? "None"]),
});

const sentence = (text: string) => text[0].toUpperCase() + text.slice(1);

export const baselineTable = ({ baseline }: Study): SourcedTable => ({
  columns: ["Measure", "Value", "Where it comes from"],
  rows: baseline.map(b => [b.label, format(b.value, b.unit), b.source === "model-estimate" ? sentence(b.basis) : b.derivation ? `${b.period}, calculated: ${b.derivation}` : `${b.period} company figure`]),
});

export const guardrailTable = ({ guardrails }: Study): SourcedTable => ({
  columns: ["Guardrail", "Limit", "If it breaks"],
  rows: guardrails.map(g => [g.metric, g.limit, g.onBreach]),
});

export function TargetCards({ items }: { items: readonly Hypothesis[] }) {
  return (
    <ul className="grid gap-5 min-[700px]:grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
      {items.map(t => (
        <li key={t.label} className="rise lift grid content-start gap-1 rounded-[14px] bg-inner p-5">
          <b className="font-display text-h3 leading-tight tracking-tight">{formatTarget(t)}</b>
          <span>{t.label}</span>
          <span className="text-label">Today: {t.baseline ?? "not known yet"}</span>
        </li>
      ))}
    </ul>
  );
}

export function Tensions({ company, items }: { company: Company; items: readonly Tension[] }) {
  return (
    <ul className="grid gap-5">
      {items.map(t => {
        const other = t.with ? findStudy(company, t.with) : null;
        return (
          <li key={t.issue} className="rounded-[14px] bg-inner p-5">
            <p>{t.issue}. <b>{t.resolution}.</b></p>
            {other && <p className="text-label">Related: <a className="inline-flex min-h-11 items-center underline" href={studyPath(company, other)}>{other.name}</a></p>}
          </li>
        );
      })}
    </ul>
  );
}

/** Steps through the company's case studies. Both ends lead back to the company page. */
export function neighbours(company: Company, study: Study) {
  const i = company.studies.indexOf(study);
  const overview = { name: `${company.name} overview`, href: companyPath(company) };
  const link = (s?: Study) => (s ? { name: s.name, href: studyPath(company, s) } : overview);
  return { previous: link(company.studies[i - 1]), next: link(company.studies[i + 1]) };
}

export function DecisionCards({ decision }: { decision: Decision }) {
  const cards = [["I chose", decision.chosen, "bg-green text-white"], ["I turned down", decision.rejected, "bg-inner"], ["What it costs", decision.cost, "bg-inner"]];
  return (
    <dl className="grid gap-5 min-[800px]:grid-cols-3">
      {cards.map(([term, text, look]) => <div key={term} className={`rise lift rounded-[14px] p-5 ${look}`}><dt className="text-label font-semibold">{term}</dt><dd className="mt-1 font-display text-title font-bold leading-snug">{text}</dd></div>)}
    </dl>
  );
}

/** Mock screens in real text. The same markup is written by hand on the home page. */
export function MockScreens({ screens, company }: { screens: readonly Screen[]; company: Company }) {
  return (
    <div>
      <h3 className="text-title">On the screen <SourceTag source="model-estimate" /></h3>
      <p className="mt-2 text-label">My own mock-ups of one invented order, not {company.name}’s app.</p>
      <ol className="mt-5 grid gap-6 min-[800px]:grid-cols-3">
        {screens.map((s, i) => (
          <li key={s.title} className="rise flex">
            <figure className="flex w-full flex-col items-center gap-3">
              <div className="mock flex-1">
                <p className="top-line"><b>{s.title}</b><span>{s.side}</span></p>
                <ul>{s.rows.map(([label, value]) => <li key={label}><span>{label}</span><b>{value}</b></li>)}</ul>
                <p className="note">{s.note}</p>
                {s.buttons.map(b => <p key={b} className="press">{b}</p>)}
              </div>
              <figcaption className="max-w-[300px] text-label min-[800px]:min-h-[4.7em]"><b>{i + 1}.</b> {s.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ol>
    </div>
  );
}
