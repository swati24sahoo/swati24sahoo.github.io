import type { Insight } from "@/content/insights";

/** The picture shown when a link is shared. scripts/make-share-pictures.mjs draws it. */
export const insightImage = (insight?: Insight) => ({
  url: `/share/${insight ? `insight-${insight.slug}` : "insights"}.png`,
  width: 1200, height: 630,
  alt: insight ? `${insight.title}. An article by Swati Sahoo.` : "Insights on payments by Swati Sahoo",
});
