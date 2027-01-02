import type { Metadata } from "next";
import { Crumb, DispatchLanes, KpiStrip, Opening, pageMetadata, shareImage, StudyCards, traceTable } from "@/components/case-study";
import { PrevNext, Section } from "@/components/shell";
import { DataTable, Lead, ResourceLink, SourceTag, TagKey } from "@/components/ui";
import { companies, companyPath, findCompany, studyPath } from "@/content/companies";

type Props = { params: Promise<{ company: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => companies.map(c => ({ company: c.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const company = findCompany((await params).company);
  return pageMetadata(company.seo, companyPath(company), shareImage(company));
}

export default async function CompanyPage({ params }: Props) {
  const company = findCompany((await params).company);
  const { operation, links, studies } = company;
  return (
    <>
      <div className="readbar" aria-hidden="true" />
      <section className="band hero">
        <div className="in">
          <Opening crumbs={<><Crumb href="/work/">Work</Crumb>{company.name}</>} badges={company.badges} title={company.title} tldr={company.tldr}>
            <TagKey items={company.tagKey} />
            <p className="text-label">{company.disclaimer}</p>
            {(links.repoUrl || links.notesUrl) && <p className="flex flex-wrap gap-2"><ResourceLink name="Repository" url={links.repoUrl} /><ResourceLink name="Notes" url={links.notesUrl} /></p>}
          </Opening>
          <KpiStrip title={company.kpiTitle} items={company.kpis} />
        </div>
      </section>

      <Section id="case-studies" title={`${company.name} case studies`} tone="lime">
        <Lead>{company.studiesNote}</Lead>
        <StudyCards company={company} />
      </Section>

      {operation && (
        <Section id="operation" title={operation.title} tone="mist" source="model-estimate">
          <Lead>{operation.note}</Lead>
          <DispatchLanes options={operation.options} />
          <div>
            <details>
              <summary>How each store and rider pair is scored</summary>
              <ul className="grid gap-2 pb-5 text-label">{operation.scoring.map(s => <li key={s.term}><b>{s.term}:</b> {s.text}</li>)}</ul>
            </details>
            <details>
              <summary>One order, when things go wrong: every step</summary>
              <p className="text-label">{operation.traceNote} <SourceTag source="model-estimate" /></p>
              <DataTable table={traceTable(operation.trace)} label="Every step of the order" />
            </details>
          </div>
        </Section>
      )}

      <Section id="decisions" title="What ties them together" tone="lime">
        <ol className="grid gap-5 min-[700px]:grid-cols-3">
          {company.decisions.map(d => <li key={d.title} className="rise lift rounded-[14px] bg-inner p-5"><h3 className="mb-2 text-title">{d.title}</h3><p>{d.text}</p></li>)}
        </ol>
        <div><h3 className="mb-2 text-title">What I do not know</h3><Lead>{company.unknowns}</Lead></div>
      </Section>

      <PrevNext previous={{ name: "All work", href: "/work/" }} next={{ name: studies[0].name, href: studyPath(company, studies[0]) }} />
    </>
  );
}
