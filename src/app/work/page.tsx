import type { Metadata } from "next";
import { Section } from "@/components/shell";
import { SiblingCards } from "@/components/ui";
import { siblings } from "@/content/zepto";

const title = "Case studies | Swati Sahoo";
const description = "Product case studies by Swati Sahoo on quick-commerce margin, customer trust and dispatch.";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "/work/" },
  openGraph: { title, description, url: "/work/", type: "website", images: ["/og-zepto.png"] },
};

export default function WorkPage() {
  return (
    <>
      <section className="band hero">
        <div className="in grid gap-5">
          <div className="glass dark">
            <h1 className="text-h1">Case studies</h1>
            <p className="mt-4 max-w-[60ch] text-lead text-lime">How I think through product problems: the numbers, the trade-offs, and what would make me stop.</p>
          </div>
          <article className="glass cover tilt grid justify-items-start gap-4 !bg-figure">
            <h2 className="text-h2">Zepto</h2>
            <p className="max-w-[60ch] text-lead">Quick-commerce in India has the growth. I looked at where each order loses margin and trust, from checkout to the door.</p>
            <p className="text-label">Refunds, fees, stock accuracy, rider dispatch and a ten-year roadmap</p>
            <a className="button" href="/work/zepto/">Read the Zepto case study</a>
          </article>
        </div>
      </section>
      {siblings.length > 0 && (
        <Section id="more" title="More case studies" tone="lime">
          <SiblingCards items={siblings} />
        </Section>
      )}
    </>
  );
}
