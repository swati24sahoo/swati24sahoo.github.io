import type { Metadata } from "next";
import { PrevNext, Section } from "@/components/shell";
import { DataTable, Lead, ResourceLink, SourceTag, TagKey } from "@/components/ui";
import { CaseRecord, DispatchLanes, KpiStrip, TldrStrip } from "@/components/zepto";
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
      <div className="readbar" aria-hidden="true" />
      <section className="band hero">
        <div className="in">
          <div className="glass dark opened grid gap-5">
            <nav aria-label="Breadcrumb" className="text-label"><a className="inline-flex min-h-11 items-center underline" href="/work/">Work</a> / Zepto</nav>
            <ul className="flex flex-wrap gap-2">{page.badges.map(b => <li key={b} className="rounded-full bg-lime px-3.5 py-0.5 text-label font-semibold text-deep">{b}</li>)}</ul>
            <h1 className="max-w-[20ch] text-h1">{page.title}</h1>
            <TldrStrip items={page.tldr} />
            <TagKey items={page.tagKey} />
            <p className="text-label">{page.disclaimer}</p>
            {(page.links.repoUrl || page.links.notesUrl) && <p className="flex flex-wrap gap-2"><ResourceLink name="Repository" url={page.links.repoUrl} /><ResourceLink name="Notes" url={page.links.notesUrl} /></p>}
          </div>
          <KpiStrip items={page.kpis} />
        </div>
      </section>

      <Section id="decisions" title="My three decisions" tone="lime">
        <ol className="grid gap-5 min-[700px]:grid-cols-3">
          {page.decisions.map(d => <li key={d.title} className="rise lift rounded-[14px] bg-inner p-5"><h3 className="mb-2 text-title">{d.title}</h3><p>{d.text}</p></li>)}
        </ol>
      </Section>

      <Section id="dispatch" title="The nearest store can lose" tone="mist" source="model-estimate">
        <Lead>The store and the rider are chosen together. Packing takes 5 minutes at both stores here, so the rider decides it.</Lead>
        <DispatchLanes options={page.dispatch} />
        <details>
          <summary>How each store and rider pair is scored</summary>
          <ul className="grid gap-2 pb-5 text-label">{page.scoring.map(s => <li key={s.term}><b>{s.term}:</b> {s.text}</li>)}</ul>
        </details>
      </Section>

      <Section id="leaks" title="Where trust leaks" tone="lime" source={page.leaks.source}>
        <Lead>A scenario of 3.0 crore orders a month at ₹500 each.</Lead>
        <DataTable table={page.leaks} label="Where trust leaks" />
        <details><summary>Show the workings</summary><DataTable table={page.leakWorkings} label="Workings behind each leak" /></details>
      </Section>

      <Section id="policies" title="What I would test, and what would stop me" tone="mist" source={page.policies.source}>
        <DataTable table={page.policies} label="Main policies, targets and guardrails" />
        <details><summary>Three more policies: refunds, rider safety and ads</summary><DataTable table={page.morePolicies} label="More policies, targets and guardrails" /></details>
      </Section>

      <Section id="roadmap" title="Five-year roadmap with gates" tone="mist" source={page.roadmap.source}>
        <DataTable table={page.roadmap} label="Five-year roadmap with gates" />
        <details><summary>Ten-year view, to 2037</summary><p className="text-label">It continues the five-year plan and does not assume it succeeds.</p><DataTable table={page.tenYear} label="Ten-year roadmap with gates" /></details>
      </Section>

      <Section id="failures" title="How this could fail" tone="lime">
        <DataTable table={page.failures} label="Main failure modes" />
        <details><summary>More failure modes</summary><DataTable table={page.moreFailures} label="More failure modes" /></details>
        <div><h3 className="mb-2 text-title">What I do not know</h3><Lead>{page.unknowns}</Lead></div>
      </Section>

      <Section id="appendix" title="Appendix" tone="mist">
        <div>
          <details><summary>One order, when things go wrong: all ten steps</summary><p className="text-label">An invented order that meets a missing item and a flooded road. <SourceTag source="model-estimate" /></p><DataTable table={fullTrace} label="All ten steps of the order" /></details>
          {page.cases.map(c => <CaseRecord key={c.id} study={c} titles={caseTitles} />)}</div>
      </Section>

      <PrevNext previous={page.previous} next={page.next} />
    </>
  );
}
