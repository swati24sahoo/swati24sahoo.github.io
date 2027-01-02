import type { Metadata } from "next";
import { baselineTable, Crumb, DecisionCards, guardrailTable, MockScreens, neighbours, Opening, pageMetadata, shareImage, TargetCards, Tensions, traceTable } from "@/components/case-study";
import { PrevNext, Section } from "@/components/shell";
import { DataTable, Lead, SourceTag, TagKey } from "@/components/ui";
import { companies, companyPath, findCompany, findStudy, studyPath } from "@/content/companies";

type Props = { params: Promise<{ company: string; study: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => companies.flatMap(c => c.studies.map(s => ({ company: c.slug, study: s.slug })));

async function load({ params }: Props) {
  const { company: companySlug, study: studySlug } = await params;
  const company = findCompany(companySlug);
  return { company, study: findStudy(company, studySlug) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { company, study } = await load(props);
  return pageMetadata(study.seo, studyPath(company, study), shareImage(company, study));
}

export default async function StudyPage(props: Props) {
  const { company, study } = await load(props);
  return (
    <>
      <div className="readbar" aria-hidden="true" />
      <section className="band hero">
        <div className="in">
          <Opening crumbs={<><Crumb href="/work/">Work</Crumb><Crumb href={companyPath(company)}>{company.name}</Crumb>{study.name}</>} badges={study.badges} title={study.title} tldr={study.tldr}>
            <TagKey items={company.tagKey} />
            <p className="text-label">{company.disclaimer}</p>
          </Opening>
        </div>
      </section>

      <Section id="fix" title="The decision" tone="lime">
        <DecisionCards decision={study.decision} />
        {study.screens && <MockScreens screens={study.screens} company={company} />}
        <h3 className="text-title">What I would change</h3>
        <ol className="grid gap-5 min-[700px]:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
          {study.fixes.map(f => <li key={f.title} className="rise lift rounded-[14px] bg-inner p-5"><h4 className="mb-2 text-title">{f.title}</h4><p>{f.text}</p></li>)}
        </ol>
        {study.steps && (
          <details>
            <summary>The same order, step by step</summary>
            <p className="text-label">{company.operation?.traceNote} Times are minutes and seconds after checkout. <SourceTag source="model-estimate" /></p>
            <DataTable table={traceTable(study.steps)} label="The change at work in one order" />
          </details>
        )}
      </Section>

      <Section id="baseline" title="The starting point" tone="mist" source={study.baseline[0].source}>
        {study.baselineNote && <Lead>{study.baselineNote}</Lead>}
        <DataTable table={baselineTable(study)} label="The starting point" />
      </Section>

      {study.plan && (
        <Section id="plan" title={study.plan.title} tone="lime" source="hypothesis">
          {study.plan.phases.map(p => <div key={p.title}><h3 className="text-title">{p.title}</h3>{p.note && <p className="mt-2 text-label">{p.note}</p>}<DataTable table={p.table} label={p.title} /></div>)}
        </Section>
      )}

      <Section id="targets" title="What I would test, and what would stop me" tone={study.plan ? "mist" : "lime"} source="hypothesis">
        <TargetCards items={study.targets} />
        <DataTable table={guardrailTable(study)} label="Guardrails" />
      </Section>

      <Section id="risks" title="Trade-offs and unknowns" tone={study.plan ? "lime" : "mist"}>
        <Tensions company={company} items={study.tensions} />
        {study.failures && <div><h3 className="text-title">How this could fail</h3><DataTable table={study.failures} label="How this could fail" /></div>}
        <div><h3 className="mb-2 text-title">What I do not know</h3><ul className="grid list-disc gap-1 pl-5">{study.unknowns.map(u => <li key={u}>{u}</li>)}</ul></div>
      </Section>

      <PrevNext {...neighbours(company, study)} />
    </>
  );
}
