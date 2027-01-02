import type { CaseStudy, DossierFigure, ModelFigure, Hypothesis, Guardrail, SiblingLink, TraceStep, ZeptoPage, Unit, Value } from "./schema";

const fy = (label: string, value: Value, unit: Unit, period: DossierFigure["period"] = "FY26", derivation?: string): DossierFigure =>
  ({ source: "reported", label, value, unit, period, ...(derivation ? { derivation } : {}) });
const model = (label: string, value: Value, unit: Unit, basis = "scenario assumption"): ModelFigure =>
  ({ source: "model-estimate", label, value, unit, basis });
const target = (label: string, direction: "up" | "down", value: Value, unit: Unit, baseline: string | null, kind: Hypothesis["kind"] = "change"): Hypothesis =>
  ({ source: "hypothesis", label, direction, value, unit, baseline, kind });
const guard = (metric: string, limit: string, onBreach: string): Guardrail => ({ source: "hypothesis", metric, limit, onBreach });

const cases: readonly CaseStudy[] = [
  {
    id: "refunds", order: 1, title: "Refunds and store-credit lock-in",
    problem: "Refunds default to store credit and disputes stall in bot loops.",
    baseline: [
      model("Orders per month", 3, "crore"),
      model("Average order value", 500, "INR"),
      model("Refunds per month", 16.8, "INR crore", "3.0 crore orders × 4.0% claims × ₹140"),
      model("Refunds as a share of GMV", 1.12, "%", "₹16.8 crore ÷ ₹1,500 crore"),
      model("Refunds sent to credit", 80, "%"),
    ],
    fix: ["Original payment method by default", "Automatic evidence checks for unclear claims", "Human review with order telemetry for high-risk claims"],
    targets: [
      target("30-day repeat rate", "up", [4, 7], "pp", null),
      target("Refund CSAT", "up", 4.2, "score", null),
      target("Refund abuse", "down", [15, 25], "%", null),
    ],
    guardrails: [
      guard("Refunds plus bonuses ÷ GMV", "≤ 1.2%", "Cut the bonus first, never the original-payment default"),
      guard("Chargeback rate", "< 0.15%", "Pause auto-approval for the affected segment"),
    ],
    tensions: [{ with: "inventory-eta", issue: "Short-picks may be up to 80% of refund claims, so both cases could claim the same saving", resolution: "Short-pick savings are credited to case 3 only" }],
    openQuestions: ["Share of claims that are short-picks", "Current abuse rate", "Human review capacity"],
  },
  {
    id: "fees", order: 2, title: "Fee layering and checkout trust",
    problem: "Handling, rain and tax lines appear late and cause abandonment.",
    baseline: [
      model("Checkout conversion", 58, "%"),
      model("Fee stack per order", [12, 25], "INR"),
      model("Payment-page drop-off in rain or peak", [9, 12], "%"),
    ],
    fix: ["All-in fee estimate on the cart", "One set of fee rules", "Ask again if the fee rises during checkout"],
    targets: [
      target("Checkout conversion", "up", [1.5, 3], "pp", "58% (model)"),
      target("Fee-related tickets", "down", [30, 40], "%", null),
      target("Contribution per order", "up", [4, 8], "INR", null),
    ],
    guardrails: [
      guard("Contribution per order", "Not below control", "Stop the test"),
      guard("Pass renewal", "Down no more than 1.5 pp", "Hold the rollout to members"),
    ],
    tensions: [{ with: "rider-safety", issue: "Customers could pay a rain fee and also get a slower promise", resolution: "Show fee and ETA together, and fund rider rain pay from the fee" }],
    openQuestions: ["What produces the ₹4–₹8 contribution gain", "Renewal period for the Pass limit"],
  },
  {
    id: "inventory-eta", order: 3, title: "Phantom inventory and ETA drift",
    problem: "Stock shown as available is missing, and fixed timers break at peak.",
    baseline: [
      model("Short-pick rate", 3.2, "%"),
      model("Short-picked orders per month", 9.6, "lakh", "3.0 crore orders × 3.2%"),
      model("Orders more than 8 minutes late", 18, "%"),
      model("On time and in full", [79, 82], "%", "Implied by 18% late and 3.2% short; range depends on overlap"),
    ],
    fix: ["Stock reservations that expire", "Hide an item after two consecutive short-picks until it is counted", "Separate Café prep capacity", "ETA bands that reflect rain and load"],
    targets: [
      target("Short-pick rate", "down", 1.8, "%", "3.2% (model)", "level"),
      target("On time and in full", "up", [5, 9], "pp", "79–82% (model)"),
      target("Where-is-my-order contacts", "down", [20, 30], "%", null),
    ],
    guardrails: [
      guard("Listings hidden, weighted by sales", "≤ 3%", "Trigger cycle counts before hiding more"),
      guard("Rider wait at the hatch", "< 90 s", "Delay rider assignment or throttle Café"),
      guard("Median quoted ETA", "Reported beside every on-time figure", "Reject a gain that comes only from longer quotes"),
    ],
    tensions: [{ with: "rider-safety", issue: "Wider ETA bands raise the on-time rate without faster delivery", resolution: "Freeze the promise at checkout and track quoted minutes" }],
    openQuestions: ["Baseline hatch wait in seconds", "Whether the hidden-listing limit counts items or sales"],
  },
  {
    id: "rider-safety", order: 4, title: "Rider safety, batching and compliance",
    problem: "Tight promises and dense clusters create fatigue and safety risk.",
    baseline: [
      model("Orders per 8-hour shift", [18, 24], "count"),
      model("Rejection spike in rain", [2.5, 3.5], "x"),
      model("Orders delayed over 3 min by pin or gate", [4, 6], "%"),
    ],
    fix: ["Weather-adjusted ETA bands", "Stacking caps", "Verified gate pins", "Store compliance checklists"],
    targets: [
      target("Orders per shift, from less idle time", "up", [5, 10], "%", "18–24 (model)"),
      target("Peak order rejections", "down", [20, 30], "%", "2.5–3.5x spike (model)"),
    ],
    guardrails: [
      guard("Speed prompts or penalties linked to ETA", "Zero", "Remove the prompt and review"),
      guard("Incidents per 1 lakh deliveries", "No worse than control", "Stop the test"),
      guard("Active riding minutes per shift", "No increase", "Lower the stacking cap"),
    ],
    tensions: [{ with: "inventory-eta", issue: "Assignment scoring that uses past acceptance can punish riders who refuse unsafe trips", resolution: "Exclude rain-time refusals from rider scores" }],
    openQuestions: ["Incident baseline", "Where the remaining shift time comes from: pin fixes free about 1%"],
  },
  {
    id: "roadmap-5y", order: 5, title: "Five-year roadmap, 2027–2032",
    problem: "Losses require more margin per order, not only more orders.",
    baseline: [
      fy("Retail media revenue", 1636, "INR crore"),
      fy("Retail media ÷ operating revenue", 7.2, "%", "FY26", "1,636 ÷ 22,623.58"),
      fy("Dark stores", 1139, "count", "Q4 FY26"),
    ],
    fix: ["Ads with a relevance cap", "Selective Café, beauty and electronics expansion", "One Pass with replenishment"],
    targets: [target("Retail media ÷ operating revenue", "up", [10, 14], "%", "7.2% (FY26 reported)", "level")],
    guardrails: [
      guard("Contribution in mature metros", "Positive before expansion", "Hold new categories"),
      guard("New vertical", "No more than two missed seasonal cycles", "Scale down or close"),
    ],
    tensions: [
      { with: "vision-10y", issue: "Category expansion overlaps the years set aside for capital discipline", resolution: "Expand only in stores that already have positive contribution" },
      { with: "inventory-eta", issue: "Ads can promote items that are hidden or unreliable", resolution: "No sponsored placement for suppressed items" },
    ],
    openQuestions: ["Current contribution per order", "Length of a seasonal cycle"],
  },
  {
    id: "vision-10y", order: 6, title: "Ten-year vision, 2027–2037",
    problem: "Early automation can strand capital.",
    baseline: [
      fy("Operating cash used", 3462.44, "INR crore"),
      fy("Closing cash balance including investments, 31 March 2026", 5680.53, "INR crore"),
      fy("Cash balance ÷ operating cash used", 1.6, "x", "FY26", "5,680.53 ÷ 3,462.44"),
    ],
    fix: ["Years 1–3: discipline and hub ergonomics", "Years 4–7: merchant fulfilment and business APIs", "Years 8–10: resilient local utility"],
    targets: [target("New-store return above cost of capital", "up", 0, "pp", null)],
    guardrails: [guard("Return on new store cohorts", "Above cost of capital", "Pause capital spending at the gate")],
    tensions: [{ with: "roadmap-5y", issue: "The plan starts when simple runway is already short", resolution: "Gate 0 is funding or cash break-even, before year-1 expansion" }],
    openQuestions: ["Capital spending, which the runway ratio excludes", "Payback period per store"],
  },
];

const trace: readonly TraceStep[] = [
  { at: "00:00", actor: "customer", event: "Places a ₹500, five-item order in rain", decision: "Cart shows the all-in fee and a 14-minute ETA; that promise is frozen", guardrail: "No fee change after confirmation" },
  { at: "00:05", actor: "dispatch", event: "Scores two stores", decision: "Store B wins: 12 min against 14 min for the nearer Store A, because its rider arrives sooner" },
  { at: "00:06", actor: "order-system", event: "Reserves five items at Store B", decision: "Reservation expires if not picked" },
  { at: "02:30", actor: "store", event: "A ₹140 item is missing from its slot", decision: "Second consecutive short-pick, so the item is hidden until a cycle count", guardrail: "Hidden listings ≤ 3%" },
  { at: "02:40", actor: "customer", event: "Gets a swap-or-refund choice", decision: "No reply in 60 s means no swap" },
  { at: "03:40", actor: "refund-router", event: "Store system has confirmed the short-pick", decision: "Tier 1: ₹140 goes to the original payment method, with no claim needed. The smaller basket does not raise any fee", guardrail: "Refunds plus bonuses ≤ 1.2% of GMV" },
  { at: "04:20", actor: "rider", event: "Reaches the hatch", decision: "Waits 40 s for packing", guardrail: "Hatch wait < 90 s" },
  { at: "05:00", actor: "dispatch", event: "Four items leave Store B", decision: "No second order is stacked in heavy rain" },
  { at: "07:30", actor: "dispatch", event: "Road flooding slows the route", decision: "ETA moves from 12 to 19 min; the customer is told at once and the rider sees no countdown", guardrail: "Zero speed prompts" },
  { at: "19:00", actor: "rider", event: "Delivers at the verified gate pin", decision: "Logged as 5 min late against the frozen promise, and not in full" },
];

/** Other finished case studies. While this is empty, no "More work" section is shown. */
export const siblings: readonly SiblingLink[] = [];

export const zepto: ZeptoPage = {
  slug: "zepto",
  seo: {
    title: "Zepto case study: margin, trust and dispatch | Swati Sahoo",
    description: "An independent product case study on quick-commerce unit economics, dark-store dispatch, refunds and guardrails.",
    canonical: "https://swatisahoo.com/work/zepto/",
  },
  disclaimer: "Independent analysis. Not affiliated with or endorsed by Zepto. Modelled figures are not company data.",
  title: "Zepto has the growth. Each order still has to earn trust and margin.",
  badges: ["Quick commerce", "Product strategy"],
  tldr: [
    { term: "Problem", text: "Revenue doubled in FY26, and the loss still grew. Margin and trust leak between checkout and the door." },
    { term: "Primary bet", text: "Freeze an honest fee and ETA at checkout, and choose the store and rider together to keep it." },
    { term: "Headline outcome", text: "On-time, in-full orders up 5–9 points. A target to test, not a result.", source: "hypothesis" },
    { term: "Status", text: "Concept study, not shipped. Published January 2027, using FY26 figures." },
  ],
  tagKey: [
    { source: "reported", meaning: "FY26 company figures" },
    { source: "model-estimate", meaning: "my arithmetic" },
    { source: "hypothesis", meaning: "a target to test" },
  ],
  kpis: [
    { label: "Operating revenue", display: "₹22,624", unit: "crore", note: "Up 103.6% on FY25", figure: fy("Operating revenue", 22623.58, "INR crore") },
    { label: "Net loss", display: "₹5,905", unit: "crore", note: "26.1% of revenue, from 42.3%", figure: fy("Net loss", 5905.19, "INR crore") },
    { label: "Retail media", display: "₹1,636", unit: "crore", note: "7.2% of revenue", figure: fy("Retail media revenue", 1636, "INR crore") },
    { label: "Orders per store per day", display: "2,140", note: "Q4 FY26, 1,139 stores", figure: fy("Orders per store per day", 2140, "count", "Q4 FY26") },
  ],
  decisions: [
    { title: "Make the promise honest", text: "Show the full fee and a realistic ETA on the cart, then freeze both." },
    { title: "Fix stock before refunds", text: "A missing item costs a pick, a refund and some trust. Prevent it first, then refund it without an argument." },
    { title: "Earn the right to expand", text: "New categories open only in stores that already make a positive contribution." },
  ],
  dispatch: [
    { name: "Store A, nearer", note: "Nearest to the customer, but its rider is 9 minutes away.", chosen: false, packed: 5, riderArrives: 9, delivered: 14 },
    { name: "Store B, chosen", note: "Farther away, but its rider is nearly there.", chosen: true, packed: 5, riderArrives: 4.33, delivered: 12 },
  ],
  scoring: [
    { term: "Filter", text: "in range, open, items in stock, enough pickers." },
    { term: "Time", text: "two-wheeler road route, adjusted for rain, traffic and the last 100 metres." },
    { term: "Score", text: "packing time against rider arrival, cost of substitutes, store load and item expiry." },
    { term: "Fallbacks", text: "higher rider pay, wider search area, backup riders, or an openly revised ETA." },
  ],
  leaks: {
    source: "model-estimate",
    columns: ["Leak", "Size"],
    rows: [
      ["Refunds", "₹16.8 crore a month, 1.12% of GMV"],
      ["Missing items", "9.6 lakh orders a month"],
      ["Late orders", "18% of orders, more than 8 minutes past the promise"],
      ["Rain and peak checkouts", "9–12% leave at payment"],
    ],
  },
  leakWorkings: {
    source: "model-estimate",
    columns: ["Leak", "How it is worked out"],
    rows: [
      ["Refunds", "3.0 crore orders × 4.0% claims × ₹140 = ₹16.8 crore. Divided by ₹1,500 crore GMV = 1.12%"],
      ["Missing items", "3.0 crore orders × 3.2% short-pick rate"],
      ["Late orders", "Scenario assumption"],
      ["Rain and peak checkouts", "Scenario assumption"],
    ],
  },
  policies: {
    source: "hypothesis",
    columns: ["Policy", "Target", "Guardrail", "If it breaks"],
    rows: [
      ["Full fee on the cart", "Checkout conversion up 1.5–3.0 pp", "Contribution per order not below control", "Stop the test"],
      ["ETA that reflects rain and load", "On time and in full up 5–9 pp", "Median quoted ETA shown beside it", "Reject gains that come from longer quotes"],
      ["Hide an item after two straight short-picks", "Short-picks below 1.8%", "Hidden listings at or below 3% of sales", "Count stock before hiding more"],
    ],
  },
  morePolicies: {
    source: "hypothesis",
    columns: ["Policy", "Target", "Guardrail", "If it breaks"],
    rows: [
      ["Refund to the original payment method by default", "Repeat rate up 4–7 pp", "Refunds plus bonuses at or below 1.2% of GMV", "Cut the bonus, keep the default"],
      ["Stacking caps and verified gate pins", "Peak rejections down 20–30%", "No speed prompts, and incidents no worse than control", "Stop the test"],
      ["Ads with a relevance cap", "10–14% of revenue by 2032", "No ads for hidden items", "Reduce ad load"],
    ],
  },
  roadmap: {
    source: "hypothesis",
    columns: ["Horizon", "Focus", "Gate to continue"],
    rows: [
      ["Gate 0, before expansion", "Funding or cash break-even", "Enough cash to finish the next phase"],
      ["2027–2029", "Stock accuracy, honest ETAs, hub ergonomics", "Positive contribution in mature metros"],
      ["2030–2032", "Ads at 10–14% of revenue, selective Café, beauty and electronics, one Pass", "No vertical misses two seasonal cycles"],
    ],
  },
  tenYear: {
    source: "hypothesis",
    columns: ["Horizon", "Focus", "Gate to continue"],
    rows: [
      ["2030–2033", "Fulfilment for local merchants, business APIs", "New stores return more than their cost of capital"],
      ["2034–2037", "Resilient local utility", "Sustained positive free cash flow"],
    ],
  },
  failures: {
    columns: ["Failure", "Early signal", "Response"],
    rows: [
      ["Refund default attracts abuse", "Claims rise in a small group of accounts", "Move that group to evidence checks"],
      ["ETA bands hide slow service", "On-time rate and quoted minutes rise together", "Reject the gain"],
      ["Cash runs short mid-plan", "Gate 0 not met", "Pause new stores and automation"],
    ],
  },
  moreFailures: {
    columns: ["Failure", "Early signal", "Response"],
    rows: [
      ["Hidden listings shrink the store", "Lost sales rise faster than short-picks fall", "Count stock sooner"],
      ["Café slows grocery orders", "Hatch wait nears 90 seconds", "Limit Café orders at that store"],
      ["Ads crowd out relevance", "Search conversion falls", "Reduce ad load"],
    ],
  },
  unknowns: "I have no internal data. Contribution per order, refund abuse, rider incidents and repeat-rate baselines would be my first requests.",
  cases, trace,
  previous: { name: "All case studies", href: "/work/" },
  next: { name: "Results in payments and banking", href: "/#work" },
  links: { repoUrl: null, notesUrl: null },
};
