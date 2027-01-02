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

/** A clash with another case study of the same company. Leave `with` out when the clash is inside this one. */
export interface Tension { with?: string; issue: string; resolution: string }

export interface TraceStep {
  at: string; // "mm:ss" after checkout
  actor: "customer" | "order-system" | "store" | "dispatch" | "rider" | "refund-router";
  event: string; decision: string;
  guardrail?: string;
}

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

export interface Seo { title: string; description: string }

/** A mock screen, drawn in text. Never copy the company's own app. */
export interface Screen { title: string; side: string; rows: readonly (readonly [label: string, value: string])[]; note: string; buttons: readonly string[]; caption: string }

/** What I chose, what I turned down, and what the choice costs. */
export interface Decision { chosen: string; rejected: string; cost: string }

/** One case study, at /work/<company>/<slug>/. Leave out an optional part when there is nothing real to say. */
export interface Study {
  slug: string;
  /** Short name for cards, the breadcrumb and Previous / Next. */
  name: string;
  seo: Seo;
  badges: readonly string[];
  title: string; tldr: readonly Tldr[];
  card: { text: string; figure: string; label: string; source: Source };
  /** All figures here share one source class, which is shown beside the heading. */
  baseline: readonly [DossierFigure | ModelFigure, ...(DossierFigure | ModelFigure)[]];
  baselineNote?: string;
  decision: Decision;
  fixes: readonly { title: string; text: string }[];
  /** Mock screens of one invented order, in the order they happen. */
  screens?: readonly Screen[];
  /** Steps of the company's example order that show the fixes at work. */
  steps?: readonly TraceStep[];
  plan?: { title: string; phases: readonly { title: string; note?: string; table: SourcedTable }[] };
  targets: readonly Hypothesis[];
  guardrails: readonly [Guardrail, ...Guardrail[]];
  tensions: readonly Tension[];
  failures?: SourcedTable;
  unknowns: readonly string[];
}

/** One company, at /work/<slug>/, holding any number of case studies in reading order. */
export interface Company {
  slug: string; name: string;
  seo: Seo;
  /** Shown on /work. */
  card: string;
  badges: readonly string[];
  title: string; tldr: readonly Tldr[];
  tagKey: readonly { source: Source; meaning: string }[];
  disclaimer: string;
  kpiTitle: string; kpis: readonly Kpi[];
  studiesNote: string;
  studies: readonly [Study, ...Study[]];
  operation?: {
    title: string; note: string; options: readonly DispatchOption[];
    scoring: readonly { term: string; text: string }[];
    traceNote: string; trace: readonly TraceStep[];
  };
  decisions: readonly { title: string; text: string }[];
  unknowns: string;
  /** Slots for [REPO_URL] and [NOTES_URL]. null hides the link until an address is supplied. */
  links: { repoUrl: string | null; notesUrl: string | null };
}
