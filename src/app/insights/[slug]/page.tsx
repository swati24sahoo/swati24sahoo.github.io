import type { Metadata } from "next";
import { Crumb, pageMetadata } from "@/components/case-study";
import { insightImage } from "@/components/insight";
import { PrevNext } from "@/components/shell";
import { insightPath, insights, type Insight } from "@/content/insights";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => insights.map(a => ({ slug: a.slug }));

async function load({ params }: Props): Promise<Insight> {
  const { slug } = await params;
  const insight = insights.find(a => a.slug === slug);
  if (!insight) throw new Error(`No article called "${slug}"`);
  return insight;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const insight = await load(props);
  return pageMetadata({ title: `${insight.title} | Swati Sahoo`, description: insight.point }, insightPath(insight), insightImage(insight));
}

export default async function InsightPage(props: Props) {
  const insight = await load(props);
  const i = insights.indexOf(insight);
  const all = { name: "All insights", href: "/insights/" };
  const link = (a?: Insight) => (a ? { name: a.title, href: insightPath(a) } : all);
  return (
    <>
      <div className="readbar" aria-hidden="true" />
      <section className="band hero">
        <div className="in">
          <div className="glass dark grid gap-5">
            <nav aria-label="Breadcrumb" className="text-label"><Crumb href="/insights/">Insights</Crumb>{insight.topic}</nav>
            <h1 className="max-w-[20ch] text-h1">{insight.title}</h1>
            <p className="max-w-[54ch] text-lead text-lime">{insight.point}</p>
            <p className="text-label">By Swati Sahoo, {insight.published}</p>
          </div>
        </div>
      </section>
      <article className="band bg-lime">
        <div className="in">
          <div className="grid max-w-[68ch] gap-9">
            {insight.sections.map(s => (
              <section key={s.heading} className="grid gap-3">
                <h2 className="text-h3">{s.heading}</h2>
                {s.text.map(t => <p key={t} className="text-lead">{t}</p>)}
                {s.list && <ul className="grid list-disc gap-2 pl-5 text-lead">{s.list.map(l => <li key={l}>{l}</li>)}</ul>}
              </section>
            ))}
            <section className="grid gap-2 border-t border-hairline pt-6">
              <h2 className="text-title">Sources</h2>
              <ul>{insight.sources.map(s => <li key={s.url}><a className="inline-flex min-h-11 items-center underline" href={s.url}>{s.name}</a></li>)}</ul>
              <p className="text-label">My own views, from public information only.</p>
            </section>
          </div>
        </div>
      </article>
      <PrevNext previous={link(insights[i - 1])} next={link(insights[i + 1])} />
    </>
  );
}
