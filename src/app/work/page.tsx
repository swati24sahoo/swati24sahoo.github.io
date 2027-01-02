import type { Metadata } from "next";
import { companies, companyPath, studyPath } from "@/content/companies";

const title = "Work | Swati Sahoo";
const description = "Product case studies by Swati Sahoo, grouped by company: quick-commerce margin, customer trust and dispatch.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/work/" },
  openGraph: { title, description, url: "/work/", type: "website", images: ["/og-zepto.png"] },
};

export default function WorkPage() {
  return (
    <section className="band hero">
      <div className="in grid gap-5">
        <div className="glass dark">
          <h1 className="text-h1">Case studies</h1>
          <p className="mt-4 max-w-[60ch] text-lead text-lime">How I think through product problems: the numbers, the trade-offs, and what would make me stop.</p>
        </div>
        {companies.map(c => (
          <article key={c.slug} className="glass cover tilt grid justify-items-start gap-4 !bg-figure">
            <h2 className="text-h2">{c.name}</h2>
            <p className="max-w-[60ch] text-lead">{c.card}</p>
            {/* These sit above the link that covers the card. */}
            <ul className="relative z-1 flex flex-wrap gap-2" aria-label={`${c.name} case studies`}>
              {c.studies.map(s => <li key={s.slug}><a className="inline-flex min-h-11 items-center rounded-full border px-4 text-label hover:bg-lime" href={studyPath(c, s)}>{s.name}</a></li>)}
            </ul>
            <a className="button" href={companyPath(c)}>See all {c.studies.length} {c.name} case studies</a>
          </article>
        ))}
      </div>
    </section>
  );
}
