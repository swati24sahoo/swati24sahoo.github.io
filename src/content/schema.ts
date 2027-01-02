/** Every number carries its source class. The three shapes cannot be swapped. */
export type Unit = "%" | "pp" | "INR" | "INR crore" | "lakh" | "crore" | "s" | "min" | "x" | "score" | "count";
export type Value = number | readonly [low: number, high: number];

export interface DossierFigure {
  source: "reported";
  label: string; value: Value; unit: Unit;
  period: "FY25" | "FY26" | "Q4 FY26";
  /** Set when the figure is a ratio of two dossier figures. */
  derivation?: string;
}
export interface ModelFigure {
  source: "model-estimate";
  label: string; value: Value; unit: Unit;
  /** Arithmetic, or "scenario assumption" for a chosen input. */
  basis: string;
}
export interface Hypothesis {
  source: "hypothesis";
  label: string; value: Value; unit: Unit;
  direction: "up" | "down";
  /** "level" is a value to reach, such as below 1.8%. The default is a change from the baseline. */
  kind?: "change" | "level";
  /** null = no baseline exists yet, and the page must say so. */
  baseline: string | null;
}
/** Limits are targets we chose, so they are tagged as hypotheses too. */
export interface Guardrail {
  source: "hypothesis";
  metric: string; limit: string; onBreach: string;
}

export type CaseId = "refunds" | "fees" | "inventory-eta" | "rider-safety" | "roadmap-5y" | "vision-10y";

export interface CaseStudy {
  id: CaseId;
  order: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  problem: string;
  baseline: readonly (DossierFigure | ModelFigure)[];
  fix: readonly string[];
  targets: readonly Hypothesis[];
  guardrails: readonly [Guardrail, ...Guardrail[]];
  tensions: readonly { with: CaseId; issue: string; resolution: string }[];
  openQuestions: readonly string[];
}

export interface TraceStep {
  at: string; // "mm:ss" after checkout
  actor: "customer" | "order-system" | "store" | "dispatch" | "rider" | "refund-router";
  event: string; decision: string;
  guardrail?: string;
}

/** Links to other projects carry no metrics, so projects cannot be blended. Add one only when its page exists. */
export interface SiblingLink { slug: string; name: string; domain: string }

export type Source = "reported" | "model-estimate" | "hypothesis";

/** One table, one source class. Omit `source` for a table with no figures. */
export interface SourcedTable {
  source?: Source;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

/** One store and rider pairing, in minutes after checkout. */
export interface DispatchOption {
  name: string; note: string; chosen: boolean;
  packed: number; riderArrives: number; delivered: number;
}

export interface Kpi { label: string; display: string; unit?: string; note: string; figure: DossierFigure }

export interface Tldr { term: string; text: string; source?: Source }
export interface PageLink { name: string; href: string }

export interface ZeptoPage {
  slug: "zepto";
  seo: { title: string; description: string; canonical: string };
  badges: readonly string[];
  title: string; tldr: readonly Tldr[];
  tagKey: readonly { source: Source; meaning: string }[];
  disclaimer: string;
  kpis: readonly Kpi[];
  decisions: readonly { title: string; text: string }[];
  dispatch: readonly DispatchOption[];
  scoring: readonly { term: string; text: string }[];
  leaks: SourcedTable; leakWorkings: SourcedTable; policies: SourcedTable; morePolicies: SourcedTable;
  roadmap: SourcedTable; tenYear: SourcedTable; failures: SourcedTable; moreFailures: SourcedTable;
  unknowns: string;
  cases: readonly CaseStudy[];
  trace: readonly TraceStep[];
  /** Only link to pages that exist. */
  previous: PageLink; next: PageLink;
  /** Slots for [REPO_URL] and [NOTES_URL]. null hides the link until an address is supplied. */
  links: { repoUrl: string | null; notesUrl: string | null };
}
