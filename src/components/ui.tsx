import type { ReactNode } from "react";
import type { SiblingLink, Source, SourcedTable } from "@/content/schema";

const SOURCE_NAMES: Record<Source, string> = {
  "reported": "Reported",
  "model-estimate": "Model / Estimate",
  "hypothesis": "Hypothesis",
};

export const SourceTag = ({ source }: { source: Source }) => <span className={`tag tag-${source}`}>{SOURCE_NAMES[source]}</span>;

export function Lead({ children, source }: { children: ReactNode; source?: Source }) {
  return <p className="max-w-[64ch] text-lead">{children} {source && <SourceTag source={source} />}</p>;
}

export function DataTable({ table, label }: { table: SourcedTable; label: string }) {
  return (
    <table className="data" aria-label={label}>
      <thead><tr>{table.columns.map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
      <tbody>
        {table.rows.map(([head, ...cells]) => (
          <tr key={head}>
            <th scope="row">{head}</th>
            {cells.map((cell, i) => <td key={i} data-label={table.columns[i + 1]}><span>{cell}</span></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Where each kind of number comes from. Shown once, near the top of the page. */
export function TagKey({ items }: { items: readonly { source: Source; meaning: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-label">
      {items.map(i => <li key={i.source}><SourceTag source={i.source} /> {i.meaning}</li>)}
    </ul>
  );
}

/** Shows nothing until the address is known, so there is never a dead link. */
export const ResourceLink = ({ name, url }: { name: string; url: string | null }) =>
  url && <a className="inline-flex min-h-11 items-center rounded-full border px-4 text-label underline" href={url}>{name}</a>;

export function SiblingCards({ items }: { items: readonly SiblingLink[] }) {
  return (
    <ul className="grid gap-5 min-[700px]:grid-cols-3">
      {items.map(s => (
        <li key={s.slug} className="grid justify-items-start gap-2 rounded-[14px] bg-inner p-5">
          <h3 className="text-title"><a className="underline" href={`/work/${s.slug}/`}>{s.name}</a></h3>
          <p>{s.domain}</p>
        </li>
      ))}
    </ul>
  );
}
