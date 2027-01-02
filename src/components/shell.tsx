import type { ReactNode } from "react";
import type { PageLink, Source } from "@/content/schema";
import { SourceTag } from "./ui";

export function SiteHeader() {
  return (
    <header className="menu">
      <div className="in">
        <div className="glass dark">
          {/* Plain links: the home page is a separate HTML file, not a Next.js route. */}
          <a href="/"><b className="font-display text-title">Swati Sahoo</b></a>
          <nav aria-label="Main" className="flex items-center gap-2 min-[481px]:gap-4">
            <a href="/work/">Work</a>
            <a className="max-[899px]:hidden" href="/#career">Career</a>
            <a className="max-[899px]:hidden" href="/#services">Services</a>
            <a className="max-[899px]:hidden" href="/insights/">Insights</a>
            <a className="max-[560px]:hidden" href="/#contact">Contact</a>
            <a className="book" href="https://calendly.com/swatisahoo/meetup" target="_blank" rel="noopener" aria-label="Book a meeting">Book<span className="max-[359px]:hidden">&nbsp;a meeting</span></a>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="band bg-coral !py-6">
      <div className="in flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
        <p>Swati Sahoo, building products end to end from Bengaluru</p>
        <p className="flex gap-5">
          <a className="inline-flex min-h-11 items-center underline" href="https://www.linkedin.com/in/swati-sahoo-27738215">LinkedIn</a>
          <a className="inline-flex min-h-11 items-center underline" href="https://github.com/swati24sahoo">GitHub</a>
        </p>
      </div>
    </footer>
  );
}

const TONES = { lime: "bg-lime", mist: "bg-mist" };

/** A full-width coloured band holding one glass card. */
export function Section({ id, title, tone, source, children }: { id: string; title: string; tone: keyof typeof TONES; source?: Source; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`band rise ${TONES[tone]}`}>
      <div className="in">
        <div className="grid gap-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h2 id={`${id}-title`} className="text-h2">{title}</h2>
            {source && <SourceTag source={source} />}
          </div>
          {children}
        </div>
      </div>
    </section>
  );
}

/** Point these only at pages that exist. */
export function PrevNext({ previous, next }: { previous: PageLink; next: PageLink }) {
  return (
    <nav aria-label="Previous and next" className="band bg-mid !py-0 text-white before:hidden">
      <div className="in grid gap-3 py-5 min-[700px]:grid-cols-2">
        <a href={previous.href} className="glass tint lift grid !p-5"><span className="text-label">Previous</span><b className="font-display text-title">{previous.name}</b></a>
        <a href={next.href} className="glass tint lift grid !p-5 min-[700px]:text-right"><span className="text-label">Next</span><b className="font-display text-title">{next.name}</b></a>
      </div>
    </nav>
  );
}
