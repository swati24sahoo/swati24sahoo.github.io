import type { Company, DossierFigure, ModelFigure, Hypothesis, Guardrail, Screen, Study, Tldr, TraceStep, Unit, Value } from "./schema";

const fy = (label: string, value: Value, unit: Unit, period: DossierFigure["period"] = "FY26", derivation?: string): DossierFigure =>
  ({ source: "reported", label, value, unit, period, ...(derivation ? { derivation } : {}) });
const model = (label: string, value: Value, unit: Unit, basis = "scenario assumption"): ModelFigure =>
  ({ source: "model-estimate", label, value, unit, basis });
const target = (label: string, direction: "up" | "down", value: Value, unit: Unit, baseline: string | null, kind: Hypothesis["kind"] = "change"): Hypothesis =>
  ({ source: "hypothesis", label, direction, value, unit, baseline, kind });
const guard = (metric: string, limit: string, onBreach: string): Guardrail => ({ source: "hypothesis", metric, limit, onBreach });

const trace: readonly TraceStep[] = [
  { at: "00:00", actor: "customer", event: "Places a ₹500, five-item order in rain", decision: "Cart shows the all-in fee and a 14-minute ETA; that promise is frozen", guardrail: "No fee change after confirmation" },
  { at: "00:05", actor: "dispatch", event: "Scores two stores", decision: "Store B wins: 12 min against 14 min for the nearer Store A, because its rider arrives sooner" },
  { at: "00:06", actor: "order-system", event: "Reserves five items at Store B", decision: "Reservation expires if not picked" },
  { at: "02:30", actor: "store", event: "A ₹140 item is missing from its slot", decision: "Missing for the second order in a row, so the item is hidden until a cycle count", guardrail: "Hidden listings ≤ 3%" },
  { at: "02:40", actor: "customer", event: "Gets a swap-or-refund choice", decision: "No reply in 60 s means no swap" },
  { at: "03:40", actor: "refund-router", event: "Store system has confirmed the missing item", decision: "Tier 1: ₹140 goes to the original payment method, with no claim needed. The smaller basket does not raise any fee", guardrail: "Refunds plus bonuses ≤ 1.2% of GMV" },
  { at: "04:20", actor: "rider", event: "Reaches the hatch", decision: "Waits 40 s for packing", guardrail: "Hatch wait < 90 s" },
  { at: "05:00", actor: "dispatch", event: "Four items leave Store B", decision: "No second order is stacked in heavy rain" },
  { at: "07:30", actor: "dispatch", event: "Road flooding slows the route", decision: "ETA moves from 12 to 19 min; the customer is told at once and the rider sees no countdown", guardrail: "Zero speed prompts" },
  { at: "19:00", actor: "rider", event: "Delivers at the verified gate pin", decision: "Logged as 5 min late against the frozen promise, and not in full" },
];

const screen = (title: string, side: string, rows: Screen["rows"], note: string, buttons: readonly string[], caption: string): Screen => ({ title, side, rows, note, buttons, caption });
const at = (...times: string[]) => trace.filter(s => times.includes(s.at));
const status: Tldr = { term: "Status", text: "Concept study, not shipped. Published January 2027." };
const scenario = "A scenario of 3.0 crore orders a month at ₹500 each.";

const refunds: Study = {
  slug: "refunds", name: "Refunds",
  seo: {
    title: "Zepto refunds case study: money back by default | Swati Sahoo",
    description: "An independent product case study on quick-commerce refunds: original payment method by default, evidence checks for unclear claims, and limits on abuse.",
  },
  badges: ["Refunds", "Customer trust"],
  title: "Give the money back by default. Check only the doubtful claims.",
  tldr: [
    { term: "Problem", text: "Refunds default to store credit, and disputes stall in bot loops." },
    { term: "Primary bet", text: "Refund to the original payment method, and send only risky claims to a person." },
    { term: "Headline outcome", text: "30-day repeat rate up 4–7 points. A target to test, not a result.", source: "hypothesis" },
    status,
  ],
  card: { text: "Refunds default to store credit. I would return the money first and check only the doubtful claims.", figure: "₹16.8 crore", label: "refunded a month", source: "model-estimate" },
  baselineNote: scenario,
  baseline: [
    model("Orders per month", 3, "crore"),
    model("Average order value", 500, "INR"),
    model("Refunds per month", 16.8, "INR crore", "3.0 crore orders × 4.0% claims × ₹140"),
    model("Refunds as a share of GMV", 1.12, "%", "₹16.8 crore ÷ ₹1,500 crore"),
    model("Refunds sent to credit", 80, "%"),
  ],
  decision: {
    chosen: "Refund to the original payment method without waiting for a claim.",
    rejected: "Store credit by default, which keeps the money but loses trust.",
    cost: "Easier refunds can attract abuse, so refunds plus bonuses have a limit.",
  },
  fixes: [
    { title: "Original payment method by default", text: "Store credit stays as a choice, with a bonus for those who want it." },
    { title: "Evidence checks for unclear claims", text: "The order's own record settles the claim, so the customer does not argue with a bot." },
    { title: "A person for high-risk claims", text: "They see what happened to the order before they decide." },
  ],
  screens: [
    screen("Paneer is missing", "Your order", [["Paneer, 200 g", "₹140"], ["Everything else", "On its way"]], "No reply in 60 seconds means no swap.", ["Get ₹140 back", "Choose a swap"], "The store reports the missing item, so the customer hears first."),
    screen("Refund sent", "1 item", [["Paneer, 200 g", "Missing"], ["Back to your UPI account", "₹140"]], "You don’t need to make a claim.", ["Done", "Take store credit and a bonus"], "Money back is the default. Credit is a choice."),
    screen("Check a claim", "Support team", [["Store record", "Packed"], ["Delivery pin", "Matches"], ["Claims from this account", "Unusual"]], "Only claims like this one reach a person.", ["Approve refund", "Ask for a photo"], "A person sees the record before deciding."),
  ],
  steps: at("02:30", "02:40", "03:40"),
  targets: [
    target("30-day repeat rate", "up", [4, 7], "pp", null),
    target("Refund CSAT", "up", 4.2, "score", null),
    target("Refund abuse", "down", [15, 25], "%", null),
  ],
  guardrails: [
    guard("Refunds plus bonuses ÷ GMV", "≤ 1.2%", "Cut the bonus first, never the original-payment default"),
    guard("Chargeback rate", "< 0.15%", "Pause auto-approval for the affected segment"),
  ],
  tensions: [{ with: "stock-and-eta", issue: "Missing items may be up to 80% of refund claims, so both case studies could claim the same saving", resolution: "Savings from missing items are credited to stock and ETA only" }],
  failures: {
    columns: ["Failure", "Early signal", "Response"],
    rows: [["Refund default attracts abuse", "Claims rise in a small group of accounts", "Move that group to evidence checks"]],
  },
  unknowns: ["Share of claims that are missing items", "Current abuse rate", "Human review capacity"],
};

const fees: Study = {
  slug: "checkout-fees", name: "Checkout fees",
  seo: {
    title: "Zepto checkout fees case study: one honest total | Swati Sahoo",
    description: "An independent product case study on quick-commerce checkout fees: the full fee on the cart, one set of fee rules, and limits that protect contribution.",
  },
  badges: ["Checkout", "Pricing trust"],
  title: "Show the full fee before the customer reaches payment.",
  tldr: [
    { term: "Problem", text: "Handling, rain and tax lines appear late, and customers leave." },
    { term: "Primary bet", text: "Put one all-in fee on the cart, and do not change it without asking." },
    { term: "Headline outcome", text: "Checkout conversion up 1.5–3 points. A target to test, not a result.", source: "hypothesis" },
    status,
  ],
  card: { text: "Handling, rain and tax lines appear late. I would show one all-in fee on the cart and keep to it.", figure: "9–12%", label: "leave at payment in rain or peak", source: "model-estimate" },
  baseline: [
    model("Checkout conversion", 58, "%"),
    model("Fee stack per order", [12, 25], "INR"),
    model("Payment-page drop-off in rain or peak", [9, 12], "%"),
  ],
  decision: {
    chosen: "Show one full fee on the cart, and freeze it at confirmation.",
    rejected: "Adding fees line by line at payment, which makes the cart look cheaper.",
    cost: "A higher total shows earlier, so some customers may leave sooner.",
  },
  fixes: [
    { title: "All-in fee on the cart", text: "Handling, rain and tax are in one total before payment." },
    { title: "One set of fee rules", text: "The cart and the payment page read the same rules, so they cannot disagree." },
    { title: "Ask again if the fee rises", text: "The customer accepts the new total or leaves. Nothing changes after confirmation." },
  ],
  screens: [
    screen("Your cart", "Rain", [["5 items", "₹500"], ["All fees and tax", "₹20"], ["Total", "₹520"]], "Arrives in 14 minutes.", ["Go to payment"], "Handling, rain and tax are one line."),
    screen("Payment", "UPI", [["Total", "₹520"], ["Same as your cart", "Yes"]], "Nothing is added here.", ["Pay ₹520"], "The payment page reads the same fee rules."),
    screen("The fee has changed", "Before you pay", [["Old total", "₹520"], ["New total", "₹525"]], "Heavier rain raised the fee by ₹5.", ["Accept ₹525", "Leave the cart"], "If the fee rises, the customer decides."),
  ],
  steps: at("00:00", "03:40"),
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
  unknowns: ["What produces the ₹4–₹8 contribution gain", "Renewal period for the Pass limit"],
};

const stock: Study = {
  slug: "stock-and-eta", name: "Stock and ETA",
  seo: {
    title: "Zepto stock and ETA case study: promises it can keep | Swati Sahoo",
    description: "An independent product case study on phantom inventory and late orders in quick commerce: expiring reservations, hidden items and honest delivery times.",
  },
  badges: ["Inventory", "Delivery promise"],
  title: "Promise only what is on the shelf, and when it can really arrive.",
  tldr: [
    { term: "Problem", text: "Stock shown as available is missing, and fixed timers break at peak." },
    { term: "Primary bet", text: "Reserve stock, hide what cannot be found, and set the ETA from rain and load." },
    { term: "Headline outcome", text: "On-time, in-full orders up 5–9 points. A target to test, not a result.", source: "hypothesis" },
    status,
  ],
  card: { text: "Items shown as available are missing, and fixed timers break at peak. I would fix the promise at its source.", figure: "9.6 lakh", label: "orders a month with a missing item", source: "model-estimate" },
  baselineNote: scenario + " A short-pick is an item the store cannot find.",
  baseline: [
    model("Short-pick rate", 3.2, "%"),
    model("Short-picked orders per month", 9.6, "lakh", "3.0 crore orders × 3.2%"),
    model("Orders more than 8 minutes late", 18, "%"),
    model("On time and in full", [79, 82], "%", "Implied by 18% late and 3.2% short; range depends on overlap"),
  ],
  decision: {
    chosen: "Hide an item after two straight short-picks, until someone counts the shelf.",
    rejected: "Trusting the stock system and refunding later.",
    cost: "The store looks smaller for a while, and some sales are lost.",
  },
  fixes: [
    { title: "Reservations that expire", text: "Items are held when the order is placed, and released if nobody picks them." },
    { title: "Hide an item after two straight short-picks", text: "It stays hidden until someone counts the shelf." },
    { title: "Separate Café capacity", text: "Café preparation stops competing with grocery packing." },
    { title: "ETAs that reflect rain and load", text: "The promise comes from current conditions, then freezes at checkout." },
  ],
  screens: [
    screen("Store picker", "Shelf check", [["Paneer, 200 g", "Not found"], ["Orders that missed it", "2 in a row"]], "Hidden from customers until it is counted.", ["Count the shelf"], "The second miss hides the item."),
    screen("Paneer is missing", "Your order", [["Paneer, 200 g", "₹140"], ["Everything else", "On its way"]], "No reply in 60 seconds means no swap.", ["Get ₹140 back", "Choose a swap"], "The customer chooses while the order is packed."),
    screen("Running late", "Flooded road", [["We promised", "14 min"], ["Now expected", "19 min"]], "We still count this order as late.", ["See the route"], "The new time is shown at once, and the first promise stays on record."),
  ],
  steps: at("00:06", "02:30", "07:30", "19:00"),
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
  failures: {
    columns: ["Failure", "Early signal", "Response"],
    rows: [
      ["ETA bands hide slow service", "On-time rate and quoted minutes rise together", "Reject the gain"],
      ["Hidden listings shrink the store", "Lost sales rise faster than short-picks fall", "Count stock sooner"],
      ["Café slows grocery orders", "Hatch wait nears the limit", "Limit Café orders at that store"],
    ],
  },
  unknowns: ["Baseline hatch wait in seconds", "Whether the hidden-listing limit counts items or sales"],
};

const riders: Study = {
  slug: "rider-safety", name: "Rider safety",
  seo: {
    title: "Zepto rider safety case study: less waiting, no rushing | Swati Sahoo",
    description: "An independent product case study on rider safety and batching in quick commerce: weather-adjusted times, stacking caps and no speed prompts.",
  },
  badges: ["Rider safety", "Dispatch"],
  title: "Better shifts should come from less waiting, never from faster riding.",
  tldr: [
    { term: "Problem", text: "Tight promises and dense clusters create fatigue and safety risk." },
    { term: "Primary bet", text: "Let rain change the ETA, cap stacking, and remove every speed prompt." },
    { term: "Headline outcome", text: "Peak order rejections down 20–30%. A target to test, not a result.", source: "hypothesis" },
    status,
  ],
  card: { text: "Tight promises create fatigue and risk. I would take time out of the waiting, not out of the ride.", figure: "2.5–3.5x", label: "spike in order rejections in rain", source: "model-estimate" },
  baseline: [
    model("Orders per 8-hour shift", [18, 24], "count"),
    model("Rejection spike in rain", [2.5, 3.5], "x"),
    model("Orders delayed over 3 min by pin or gate", [4, 6], "%"),
  ],
  decision: {
    chosen: "Let rain change the promise, and take time out of the waiting.",
    rejected: "Asking riders to make up the time on the road.",
    cost: "Customers see longer delivery times in the rain.",
  },
  fixes: [
    { title: "Weather-adjusted ETAs", text: "Rain adds time to the promise, not pressure on the rider." },
    { title: "Stacking caps", text: "A limit on orders carried together, and no second order in heavy rain." },
    { title: "Verified gate pins", text: "The rider goes straight to the right entrance." },
    { title: "Store compliance checklists", text: "Every store works through the same checks." },
  ],
  screens: [
    screen("New order", "Heavy rain", [["Store", "4 min away"], ["Orders to carry", "1"]], "Refusing in the rain does not affect your score.", ["Accept", "Not now"], "No second order is stacked in heavy rain."),
    screen("Wait inside", "Store B", [["Packing", "40 s more"], ["Gate", "Verified pin"]], "Your order is nearly ready.", ["I have the order"], "The rider waits seconds at the hatch, not minutes."),
    screen("Road flooded", "On the way", [["Customer", "Already told"], ["New time", "Set for you"]], "There is no countdown. Take the safe route.", ["Open the map"], "The delay changes the promise, not the speed."),
  ],
  steps: at("00:05", "04:20", "05:00", "07:30"),
  targets: [
    target("Orders per shift, from less idle time", "up", [5, 10], "%", "18–24 (model)"),
    target("Peak order rejections", "down", [20, 30], "%", "2.5–3.5x spike (model)"),
  ],
  guardrails: [
    guard("Speed prompts or penalties linked to ETA", "Zero", "Remove the prompt and review"),
    guard("Incidents per 1 lakh deliveries", "No worse than control", "Stop the test"),
    guard("Active riding minutes per shift", "No increase", "Lower the stacking cap"),
  ],
  tensions: [{ with: "stock-and-eta", issue: "Assignment scoring that uses past acceptance can punish riders who refuse unsafe trips", resolution: "Exclude rain-time refusals from rider scores" }],
  unknowns: ["Incident baseline", "Where the remaining shift time comes from: pin fixes free about 1%"],
};

const roadmap: Study = {
  slug: "growth-roadmap", name: "Growth roadmap",
  seo: {
    title: "Zepto growth roadmap case study: 2027 to 2037, with gates | Swati Sahoo",
    description: "An independent product case study on quick-commerce growth: a five-year plan and a ten-year view, where each phase must be funded before it starts.",
  },
  badges: ["Strategy", "Roadmap"],
  title: "Fund the next phase before opening the next category.",
  tldr: [
    { term: "Problem", text: "Losses need more margin per order, not only more orders. Early automation can strand capital." },
    { term: "Primary bet", text: "Put a gate before every phase, starting with funding or cash break-even." },
    { term: "Headline outcome", text: "Retail media at 10–14% of revenue by 2032. A target to test, not a result.", source: "hypothesis" },
    status,
  ],
  card: { text: "A five-year plan and a ten-year view. Each phase has to earn the right to the next one.", figure: "1.6x", label: "cash balance ÷ yearly operating cash used", source: "reported" },
  baseline: [
    fy("Retail media revenue", 1636, "INR crore"),
    fy("Retail media ÷ operating revenue", 7.2, "%", "FY26", "1,636 ÷ 22,623.58"),
    fy("Dark stores", 1139, "count", "Q4 FY26"),
    fy("Operating cash used", 3462.44, "INR crore"),
    fy("Closing cash balance including investments, 31 March 2026", 5680.53, "INR crore"),
    fy("Cash balance ÷ operating cash used", 1.6, "x", "FY26", "5,680.53 ÷ 3,462.44"),
  ],
  decision: {
    chosen: "Put a gate before every phase, starting with funding or cash break-even.",
    rejected: "Opening categories and automating early to outrun competitors.",
    cost: "New categories start later, even if a competitor moves first.",
  },
  fixes: [
    { title: "Ads with a relevance cap", text: "Sponsored items still have to match the search, and hidden items are never promoted." },
    { title: "Selective expansion", text: "Café, beauty and electronics open only in stores that already make a positive contribution." },
    { title: "One Pass with replenishment", text: "A single membership that also covers repeat purchases." },
  ],
  plan: {
    title: "The plan, with gates",
    phases: [
      { title: "Five years, 2027–2032", table: {
        source: "hypothesis",
        columns: ["Horizon", "Focus", "Gate to continue"],
        rows: [
          ["Gate 0, before expansion", "Funding or cash break-even", "Enough cash to finish the next phase"],
          ["2027–2029", "Stock accuracy, honest ETAs, hub ergonomics", "Positive contribution in mature metros"],
          ["2030–2032", "Ads at 10–14% of revenue, selective Café, beauty and electronics, one Pass", "No vertical misses two seasonal cycles"],
        ],
      } },
      { title: "Ten-year view, to 2037", note: "It continues the five-year plan and does not assume it succeeds.", table: {
        source: "hypothesis",
        columns: ["Horizon", "Focus", "Gate to continue"],
        rows: [
          ["2030–2033", "Fulfilment for local merchants, business APIs", "New stores return more than their cost of capital"],
          ["2034–2037", "Resilient local utility", "Sustained positive free cash flow"],
        ],
      } },
    ],
  },
  targets: [
    target("Retail media ÷ operating revenue", "up", [10, 14], "%", "7.2% (FY26 reported)", "level"),
    target("New-store return above cost of capital", "up", 0, "pp", null),
  ],
  guardrails: [
    guard("Contribution in mature metros", "Positive before expansion", "Hold new categories"),
    guard("New vertical", "No more than two missed seasonal cycles", "Scale down or close"),
    guard("Return on new store cohorts", "Above cost of capital", "Pause capital spending at the gate"),
  ],
  tensions: [
    { issue: "The plan starts when simple runway is already short", resolution: "Gate 0 is funding or cash break-even, before year-1 expansion" },
    { issue: "Category expansion overlaps the years set aside for capital discipline", resolution: "Expand only in stores that already have positive contribution" },
    { with: "stock-and-eta", issue: "Ads can promote items that are hidden or unreliable", resolution: "No sponsored placement for suppressed items" },
  ],
  failures: {
    columns: ["Failure", "Early signal", "Response"],
    rows: [
      ["Cash runs short mid-plan", "Gate 0 not met", "Pause new stores and automation"],
      ["Ads crowd out relevance", "Search conversion falls", "Reduce ad load"],
    ],
  },
  unknowns: ["Current contribution per order", "Length of a seasonal cycle", "Capital spending, which the runway ratio excludes", "Payback period per store"],
};

export const zepto: Company = {
  slug: "zepto", name: "Zepto",
  seo: {
    title: "Zepto case studies: margin, trust and dispatch | Swati Sahoo",
    description: "Five independent product case studies on Zepto: refunds, checkout fees, stock and ETA, rider safety, and a growth roadmap with gates.",
  },
  card: "Quick-commerce in India has the growth. I looked at where each order loses margin and trust, from checkout to the door.",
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
  kpiTitle: "FY26 at a glance",
  kpis: [
    { label: "Operating revenue", display: "₹22,624", unit: "crore", note: "Up 103.6% on FY25", figure: fy("Operating revenue", 22623.58, "INR crore") },
    { label: "Net loss", display: "₹5,905", unit: "crore", note: "26.1% of revenue, from 42.3%", figure: fy("Net loss", 5905.19, "INR crore") },
    { label: "Retail media", display: "₹1,636", unit: "crore", note: "7.2% of revenue", figure: fy("Retail media revenue", 1636, "INR crore") },
    { label: "Orders per store per day", display: "2,140", note: "Q4 FY26, 1,139 stores", figure: fy("Orders per store per day", 2140, "count", "Q4 FY26") },
  ],
  studiesNote: "Each one stands alone: the problem, what I would change, and what would make me stop.",
  studies: [refunds, fees, stock, riders, roadmap],
  operation: {
    title: "The nearest store can lose",
    note: "The store and the rider are chosen together. Packing takes 5 minutes at both stores here, so the rider decides it.",
    options: [
      { name: "Store A, nearer", note: "Nearest to the customer, but its rider is 9 minutes away.", chosen: false, packed: 5, riderArrives: 9, delivered: 14 },
      { name: "Store B, chosen", note: "Farther away, but its rider is nearly there.", chosen: true, packed: 5, riderArrives: 4.33, delivered: 12 },
    ],
    scoring: [
      { term: "Filter", text: "in range, open, items in stock, enough pickers." },
      { term: "Time", text: "two-wheeler road route, adjusted for rain, traffic and the last 100 metres." },
      { term: "Score", text: "packing time against rider arrival, cost of substitutes, store load and item expiry." },
      { term: "Fallbacks", text: "higher rider pay, wider search area, backup riders, or an openly revised ETA." },
    ],
    traceNote: "An invented order that meets a missing item and a flooded road.",
    trace,
  },
  decisions: [
    { title: "Make the promise honest", text: "Show the full fee and a realistic ETA on the cart, then freeze both." },
    { title: "Fix stock before refunds", text: "A missing item costs a pick, a refund and some trust. Prevent it first, then refund it without an argument." },
    { title: "Earn the right to expand", text: "New categories open only in stores that already make a positive contribution." },
  ],
  unknowns: "I have no internal data. Contribution per order, refund abuse, rider incidents and repeat-rate baselines would be my first requests.",
  links: { repoUrl: null, notesUrl: null },
};
