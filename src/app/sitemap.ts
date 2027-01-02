import type { MetadataRoute } from "next";
import { companies, companyPath, studyPath } from "@/content/companies";

export const dynamic = "force-static";

const SITE = "https://swatisahoo.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/work/", ...companies.flatMap(c => [companyPath(c), ...c.studies.map(s => studyPath(c, s))])];
  return paths.map(path => ({ url: SITE + path }));
}
