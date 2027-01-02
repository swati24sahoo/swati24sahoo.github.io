import type { ReactNode } from "react";

export function SiteHeader() {
  return (
    <header className="menu">
      <div className="in">
        <div className="glass dark">
          {/* Plain links: the home page is a separate HTML file, not a Next.js route. */}
          <a href="/"><b className="font-display text-title">Swati Sahoo</b></a>
          <nav aria-label="Main" className="flex gap-2 min-[481px]:gap-4">
            <a href="/work/">Work</a>
            <a href="/#career">Career</a>
            <a href="/#contact">Contact</a>
          </nav>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-coral py-6">
      <div className="in flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
        <p>Swati Sahoo, senior product manager in Bengaluru</p>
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
export function Section({ id, title, tone, children }: { id: string; title: string; tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`band ${TONES[tone]}`}>
      <div className="in">
        <div className="glass grid gap-6">
          <h2 id={`${id}-title`} className="text-h2">{title}</h2>
          {children}
        </div>
      </div>
    </section>
  );
}
