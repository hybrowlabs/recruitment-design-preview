/* Developer hand-off table: every backend field of a doctype with the metadata the build team needs. */
import React, { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { Chip, EmptyState, Segmented, TextInput } from "../oxygen/ui";
import { DOCTYPES, DField, isTable, labelOf } from "./schema";

const FILTERS = ["All", "Mandatory", "List view", "Standard filter", "Read only"] as const;
type FilterKey = (typeof FILTERS)[number];
const match: Record<FilterKey, (f: DField) => boolean> = {
  All: () => true,
  Mandatory: (f) => Boolean(f.reqd),
  "List view": (f) => Boolean(f.in_list_view),
  "Standard filter": (f) => Boolean(f.in_standard_filter),
  "Read only": (f) => Boolean(f.read_only),
};

const target = (f: DField) => (f.fieldtype === "Select" ? f.options?.split("\n").filter(Boolean).join(" | ") : f.options);
const Flag: React.FC<{ on?: number; label: string }> = ({ on, label }) => (on ? <span className="inline-flex items-center text-[#067647]"><Check className="h-4 w-4" aria-label={label} /></span> : <span aria-hidden className="text-[var(--oxy-text-disabled)]">·</span>);
const mono = "font-mono text-[12px]";

export const FieldReference: React.FC<{ doctype: string }> = ({ doctype }) => {
  const [q, setQ] = useState("");
  const [flt, setFlt] = useState<FilterKey>("All");
  const fields = DOCTYPES[doctype]?.fields;
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (fields ?? []).filter((f) => match[flt](f) && (!needle || `${f.fieldname} ${f.label ?? ""} ${f.fieldtype} ${f.options ?? ""} ${f.tab ?? ""} ${f.section ?? ""}`.toLowerCase().includes(needle)));
  }, [fields, q, flt]);
  if (!fields) return <EmptyState title="Unknown doctype" why={`${doctype} is not in the field dump.`} />;
  const place = (f: DField) => [f.tab, f.section].filter(Boolean).join(" › ") || "—";
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-sm"><TextInput aria-label="Search fields" leading={<Search className="h-4 w-4" />} placeholder="Search fieldname, label, type, link…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="max-w-full overflow-x-auto"><Segmented label="Filter fields" options={[...FILTERS]} value={flt} onChange={(v) => setFlt(v as FilterKey)} /></div>
        <span role="status" className="text-[13px] text-[var(--oxy-text-muted)]">{rows.length} of {fields.length} fields</span>
      </div>
      {rows.length === 0 ? <EmptyState title="No fields match" why="Clear the search or pick All to see every field." /> : (
        <>
          <div className="overflow-auto rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] max-md:hidden">
            <table className="w-full border-collapse text-left text-[13px]">
              <thead className="sticky top-0 z-10 bg-[var(--oxy-surface-sunken)]"><tr>
                {["Fieldname", "Label", "Fieldtype", "Options / link target", "Req", "List", "Filter", "RO", "Depends on", "Fetch from", "Tab › Section"].map((h) => (
                  <th key={h} scope="col" className="whitespace-nowrap px-3 py-2.5 text-[12px] font-semibold uppercase tracking-wide text-[var(--oxy-text-muted)]">{h}</th>))}
              </tr></thead>
              <tbody>{rows.map((f) => (
                <tr key={f.fieldname} className="border-t border-[var(--oxy-border)] bg-[var(--oxy-surface)] align-top hover:bg-[#F8F7FF]">
                  <td className={`px-3 py-2 ${mono} text-[var(--oxy-text-primary)]`}>{f.fieldname}</td>
                  <td className="px-3 py-2">{labelOf(f)}</td>
                  <td className="whitespace-nowrap px-3 py-2">{f.fieldtype}</td>
                  <td className={`max-w-[260px] px-3 py-2 ${mono} break-words`}>{target(f) ?? "—"}</td>
                  <td className="px-3 py-2 text-center"><Flag on={f.reqd} label="Mandatory" /></td>
                  <td className="px-3 py-2 text-center"><Flag on={f.in_list_view} label="In list view" /></td>
                  <td className="px-3 py-2 text-center"><Flag on={f.in_standard_filter} label="In standard filter" /></td>
                  <td className="px-3 py-2 text-center"><Flag on={f.read_only} label="Read only" /></td>
                  <td className={`max-w-[260px] px-3 py-2 ${mono} break-words`}>{f.depends_on ?? "—"}</td>
                  <td className={`px-3 py-2 ${mono}`}>{f.fetch_from ?? "—"}</td>
                  <td className="px-3 py-2 text-[var(--oxy-text-muted)]">{place(f)}</td>
                </tr>))}</tbody>
            </table>
          </div>
          <ul className="flex flex-col gap-2 md:hidden">
            {rows.map((f) => (
              <li key={f.fieldname} className="rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface)] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-[var(--oxy-text-primary)]">{labelOf(f)}</span>
                  <span className="flex flex-wrap gap-1">{f.reqd ? <Chip>Mandatory</Chip> : null}{f.in_list_view ? <Chip>List</Chip> : null}{f.in_standard_filter ? <Chip>Filter</Chip> : null}{f.read_only ? <Chip>Read only</Chip> : null}</span></div>
                <p className={`${mono} mt-0.5 text-[var(--oxy-text-muted)]`}>{f.fieldname} · {f.fieldtype}{isTable(f.fieldtype) || f.fieldtype === "Link" ? ` → ${f.options}` : ""}</p>
                <dl className="mt-2 grid grid-cols-1 gap-1 text-[13px]">
                  {f.fieldtype === "Select" && <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Options</dt><dd className={`${mono} break-words`}>{target(f)}</dd></div>}
                  {f.depends_on && <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Depends on</dt><dd className={`${mono} break-words`}>{f.depends_on}</dd></div>}
                  {f.fetch_from && <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Fetch from</dt><dd className={mono}>{f.fetch_from}</dd></div>}
                  <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Tab › Section</dt><dd>{place(f)}</dd></div>
                </dl>
              </li>))}
          </ul>
        </>
      )}
    </div>
  );
};
