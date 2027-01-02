/** Short articles at /insights/<slug>/. Use public sources only, and link every fact to one. */
export interface Insight {
  slug: string;
  topic: string;
  title: string;
  /** The point in one sentence. Also used on cards and in search results. */
  point: string;
  published: string;
  sections: readonly { heading: string; text: readonly string[]; list?: readonly string[] }[];
  sources: readonly { name: string; url: string }[];
}

export const insights: readonly Insight[] = [
  {
    slug: "failed-payments",
    topic: "UPI",
    title: "A failed payment now has a deadline and a price",
    point: "New RBI rules make late reversals cost ₹100 a day. That turns reconciliation into a product feature.",
    published: "January 2027",
    sections: [
      { heading: "What changed", text: ["In late December 2026, the Reserve Bank of India issued its Digital Payments – Customer Protection Directions. They took effect at once. If a failed payment is not reversed in time, the customer gets ₹100 for each day of delay, without having to complain."], list: [
        "UPI transfer, receiver not credited: reversed by the next day (T+1).",
        "UPI payment to a shop, no confirmation: reversed within five days (T+5).",
        "Wallet payment inside one provider: reversed by the next day (T+1).",
      ] },
      { heading: "Why this is a product problem", text: ["“Automatic” is the important word. A support team can’t pay compensation nobody asked for. The system has to know that a payment failed, which clock applies, and when that clock ran out.", "So every payment needs a clear state. “Pending” can’t be a place where payments go to be forgotten."] },
      { heading: "What I would build first", text: [], list: [
        "One deadline on every uncertain payment, set when it becomes uncertain.",
        "A daily list of payments close to their deadline, so people fix causes and not complaints.",
        "A customer message with the date the money is due back.",
      ] },
      { heading: "The trade-off", text: ["Reversing quickly protects the customer, but a shop’s confirmation can arrive late. Reverse too early and the shop has handed over goods without payment. I would use the time allowed for shop payments to check first, and show the customer the date while they wait."] },
    ],
    sources: [
      { name: "Business Standard, 25 December 2026", url: "https://www.business-standard.com/finance/news/new-rbi-rules-100-daily-compensation-delayed-digital-payment-reversals-126122500111_1.html" },
      { name: "Free Press Journal, 25 December 2026", url: "https://www.freepressjournal.in/business/failed-upi-transaction-rbi-mandates-100-per-day-compensation-for-delayed-refunds-under-new-digital-payment-rules" },
    ],
  },
  {
    slug: "ncmc-two-balances",
    topic: "NCMC",
    title: "The hard part of NCMC is not the tap",
    point: "India’s transit card can hold money in two places. Travellers only expect one.",
    published: "January 2027",
    sections: [
      { heading: "How the card works", text: ["The National Common Mobility Card is meant to work across cities and transport systems. Terminals in stations and buses can be completely offline, so the card carries its own stored balance. The gate reads the card and doesn’t need to ask a bank.", "That makes the tap work without a network. It also creates a second balance."] },
      { heading: "Where travellers get stuck", text: ["An online top-up first reaches an account linked to the card. A separate step, called a balance update, writes the money onto the card itself. NPCI describes this being done at station machines or bus conductor terminals, and now by tapping the card on a phone with NFC.", "So a traveller can pay, see a success message, and still be stopped at the gate. Nothing has failed. The money is just in the wrong place."] },
      { heading: "What I would design", text: [], list: [
        "Show two lines, “On your card” and “Waiting to be added”, and never one combined total.",
        "End the top-up with the update step, and don’t say “done” before it.",
        "On phones without NFC, name the nearest place to update the card.",
        "At the gate, say “update your card” when that is the cause, not “low balance”.",
      ] },
      { heading: "The trade-off", text: ["Showing two balances makes the app look more complicated. I would accept that. A simpler screen that is wrong at the gate costs the traveller more."] },
    ],
    sources: [
      { name: "NPCI: RuPay NCMC, Leading the way in Smart Mobility Payments (PDF)", url: "https://www.npci.org.in/PDF/npci/knowledge-center/partner-whitepapers/RuPay-NCMC-Leading-the-way-in-Smart-Mobility-Payments.pdf" },
      { name: "NPCI: NCMC, Tap and Transit Pan India with RuPay (PDF)", url: "https://www.npci.org.in/PDF/npci/knowledge-center/partner-whitepapers/NCMC-Tap-and-Transit-Pan-India-with-RuPay.pdf" },
    ],
  },
  {
    slug: "upi-lite-trade-off",
    topic: "UPI Lite",
    title: "UPI Lite removes the PIN. What replaces it?",
    point: "Small payments get faster because a limit does the job the PIN used to do.",
    published: "January 2027",
    sections: [
      { heading: "The idea", text: ["UPI Lite keeps a small balance on the phone, so a small payment needs no UPI PIN. Since December 2024 the limits have been ₹1,000 for a payment and ₹5,000 for the balance. Adding money still needs the PIN."] },
      { heading: "A limit instead of a check", text: ["A PIN asks “is this you?” every time. UPI Lite asks once, when money is added, and then limits how much can go wrong. For a cup of tea, that is a fair exchange.", "It also moves work elsewhere. Google Pay’s help page says a lost phone means contacting the bank, and that it can take 10 business days to resolve. Refunds go to the bank account, not back to the Lite balance."] },
      { heading: "What I would design", text: [], list: [
        "At set-up, say what happens if the phone is lost, before money is added.",
        "Suggest a balance based on the customer’s small payments, not the maximum.",
        "After a refund, say which account it went to.",
      ] },
      { heading: "The trade-off", text: ["Each of these adds a little friction to a product built to remove it. I would put it at set-up, where it happens once, and keep the payment itself untouched."] },
    ],
    sources: [
      { name: "ThePrint, 4 December 2024, on the new limits", url: "https://theprint.in/economy/rbi-raises-upi-lite-wallet-limit-to-rs-5000/2387524/" },
      { name: "Google Pay Help: UPI Lite", url: "https://support.google.com/pay/india/answer/13327133?hl=en" },
    ],
  },
];

export const insightPath = (insight: Insight) => `/insights/${insight.slug}/`;
