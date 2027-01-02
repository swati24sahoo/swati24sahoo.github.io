import type { Metadata } from "next";
import { Section } from "@/components/shell";
import { DataTable, Lead, ResourceLink, SiblingCards } from "@/components/ui";
import { CaseRecord, DispatchLanes, KpiStrip } from "@/components/zepto";
import { zepto as page } from "@/content/zepto";

const { title, description, canonical } = page.seo;
export const metadata: Metadata = {
  title, description,
  alternates: { canonical },
  openGraph: { title, description, url: canonical, type: "article", images: ["/og-zepto.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og-zepto.png"] },
};

const caseTitles = Object.fromEntries(page.cases.map(c => [c.id, c.title]));
const fullTrace = {
  columns: ["Time", "What happens", "Decision", "Guardrail"],
  rows: page.trace.map(s => [s.at, s.event, s.decision, s.guardrail ?? "None"]),
};

export default function ZeptoPage() {
  return (
    <>
      <section className="band hero">
        <div className="in">
          <div className="glass dark grid gap-5">
            <nav aria-label="Breadcrumb" className="text-label"><a className="inline-flex min-h-11 items-center underline" href="/work/">Case studies</a> / Zepto</nav>
            <h1 className="max-w-[20ch] text-h1">{page.title}</h1>
            <p className="max-w-[64ch] text-lead text-lime">{page.summary}</p>
            <p className="text-label">{page.disclaimer}</p>
            {(page.links.repoUrl || page.links.notesUrl) && <p className="flex flex-wrap gap-2"><ResourceLink name="Repository" url={page.links.repoUrl} /><ResourceLink name="Notes" url={page.links.notesUrl} /></p>}
          </div>
          <KpiStrip items={page.kpis} />
        </div>
      </section>

      <Section id="decisions" title="My three decisions" tone="lime">
        <ol className="grid gap-5 min-[700px]:grid-cols-3">
          {page.decisions.map(d => <li key={d.title} className="rounded-[14px] bg-inner p-5"><h3 className="mb-2 text-title">{d.title}</h3><p>{d.text}</p></li>)}
        </ol>
      </Section>

      <Section id="dispatch" title="The nearest store can lose" tone="mist">
        <Lead source="illustrative-model">The store and the rider are chosen together. Packing takes 5 minutes at both stores here, so the rider decides it.</Lead>
        <DispatchLanes options={page.dispatch} />
        <details>
          <summary>How each store and rider pair is scored</summary>
          <ul className="grid gap-2 pb-5 text-label">{page.scoring.map(s => <li key={s.term}><b>{s.term}:</b> {s.text}</li>)}</ul>
        </details>
      </Section>

      <Section id="leaks" title="Where trust leaks" tone="lime">
        <Lead source={page.leaks.source}>A scenario of 3.0 crore orders a month at ₹500 each. These are my workings, not company data.</Lead>
        <DataTable table={page.leaks} label="Where trust leaks" />
      </Section>

      <Section id="policies" title="What I would test, and what would stop me" tone="mist">
        <Lead source={page.policies.source}>Targets and limits, not results.</Lead>
        <DataTable table={page.policies} label="Policies, targets and guardrails" />
        <div>
          <h3 className="mb-3 text-title">Six case records</h3>
          {page.cases.map(c => <CaseRecord key={c.id} study={c} titles={caseTitles} />)}
        </div>
      </Section>

      <Section id="trace" title="One order, when things go wrong" tone="lime">
        <Lead source="illustrative-model">An invented order that meets a missing item and a flooded road.</Lead>
        <ol className="grid gap-5 min-[700px]:grid-cols-2 min-[1000px]:grid-cols-4">
          {page.traceHighlights.map(s => (
            <li key={s.at} className="rounded-[14px] bg-inner p-5">
              <p className="font-display text-h3 font-bold">{s.at}</p>
              <h3 className="mb-2 text-title">{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
        <details><summary>All ten steps</summary><DataTable table={fullTrace} label="All ten steps of the order" /></details>
      </Section>

      <Section id="roadmap" title="Roadmap with gates" tone="mist">
        <Lead source={page.roadmap.source}>The five-year plan ends in 2032. The ten-year view continues it and does not assume it succeeds.</Lead>
        <DataTable table={page.roadmap} label="Roadmap with gates" />
      </Section>

      <Section id="failures" title="How this could fail" tone="lime">
        <DataTable table={page.failures} label="Failure modes" />
        <div><h3 className="mb-2 text-title">What I do not know</h3><Lead>{page.unknowns}</Lead></div>
      </Section>

      {page.siblings.length > 0 && (
        <Section id="more" title="More case studies" tone="mist">
          <SiblingCards items={page.siblings} />
        </Section>
      )}
    </>
  );
}
