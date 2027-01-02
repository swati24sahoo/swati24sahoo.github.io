import type { Company, Study } from "./schema";
import { zepto } from "./zepto";

/** Every company on /work, in order. Add a company here, and its pages are built from its content. */
export const companies: readonly Company[] = [zepto];

export const companyPath = (company: Company) => `/work/${company.slug}/`;
export const studyPath = (company: Company, study: Study) => `/work/${company.slug}/${study.slug}/`;

/** These stop the build when an address or a link between case studies is wrong. */
export function findCompany(slug: string): Company {
  const company = companies.find(c => c.slug === slug);
  if (!company) throw new Error(`No company called "${slug}"`);
  return company;
}
export function findStudy(company: Company, slug: string): Study {
  const study = company.studies.find(s => s.slug === slug);
  if (!study) throw new Error(`No ${company.name} case study called "${slug}"`);
  return study;
}
