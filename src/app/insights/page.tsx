import type { Metadata } from "next";
import { pageMetadata } from "@/components/case-study";
import { insightImage } from "@/components/insight";
import { insightPath, insights } from "@/content/insights";

export const metadata: Metadata = pageMetadata({
  title: "Insights on payments | Swati Sahoo",
  description: "Short articles by Swati Sahoo on UPI, NCMC and payment products in India, with a decision and a trade-off in each.",
}, "/insights/", insightImage(), "website");

export default function InsightsPage() {
  return (
    <section className="band hero">
      <div className="in grid gap-5">
        <div className="glass dark">
          <h1 className="text-h1">Insights on payments</h1>
          <p className="mt-4 max-w-[60ch] text-lead text-lime">What a change in Indian payments means for the people building the product.</p>
        </div>
        <ul className="study-cards">
          {insights.map(a => (
            <li key={a.slug}>
              <article className="glass cover lift flex h-full flex-col items-start gap-3 !bg-figure">
                <p className="rounded-full bg-mist px-3.5 py-0.5 text-label font-semibold">{a.topic}</p>
                <h2 className="text-h3">{a.title}</h2>
                <p>{a.point}</p>
                <a className="button mt-auto" href={insightPath(a)}>Read<span className="sr-only">: {a.title}</span></a>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
