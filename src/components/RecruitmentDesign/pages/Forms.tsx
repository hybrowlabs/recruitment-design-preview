/* Backend fields: the real Frappe field layout of each recruitment doctype, for the build team. Dummy values, nothing saved. */
import React, { useMemo } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Card, Column, DataTable, EmptyState, Segmented, Switch, Button } from "../oxygen/ui";
import { BASE, PageHeader } from "../common";
import { FieldForm, useShowFieldNames } from "../fields/FieldForm";
import { FieldReference } from "../fields/FieldReference";
import { DOCTYPES, FORM_DOCTYPES, labelOf, namingLabel, statsOf } from "../fields/schema";
import { docId, sampleValue } from "../fields/sample";

const CRUMB_ROOT = [{ label: "Recruitment", to: `${BASE}/dashboard` }, { label: "Backend fields", to: `${BASE}/forms` }];
const FOCUS_LINK = "font-medium text-[var(--oxy-text-link)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]";

export const FormsIndex: React.FC = () => (
  <div className="flex flex-col gap-4">
    <PageHeader crumbs={[{ label: "Recruitment", to: `${BASE}/dashboard` }, { label: "Backend fields" }]} title="Backend fields" count={FORM_DOCTYPES.length}
      lead="The real fields of each recruitment doctype, laid out the way the backend lays them out. Use these to build every screen of the module." />
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {FORM_DOCTYPES.map(({ slug, name }) => {
        const d = DOCTYPES[name], s = statsOf(name);
        return (
          <li key={slug}>
            <Card className="h-full" title={name}>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px]">
                <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Module</dt><dd>{d?.module ?? "—"}</dd></div>
                <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Title field</dt><dd className="font-mono text-[12px]">{d?.title_field ?? "—"}</dd></div>
                <div className="col-span-2"><dt className="text-[12px] text-[var(--oxy-text-muted)]">Naming series</dt><dd className="font-mono text-[12px] break-all">{namingLabel(d?.autoname)}</dd></div>
                <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Fields</dt><dd className="tabular-nums font-semibold">{s.fields}</dd></div>
                <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Mandatory</dt><dd className="tabular-nums font-semibold">{s.mandatory}</dd></div>
                <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Tabs</dt><dd className="tabular-nums font-semibold">{s.tabs}</dd></div>
                <div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Child tables</dt><dd className="tabular-nums font-semibold">{s.tables}</dd></div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--oxy-border)] pt-3 text-[13px]">
                <Link className={FOCUS_LINK} to={`${BASE}/forms/${slug}`}>Form</Link>
                <Link className={FOCUS_LINK} to={`${BASE}/forms/${slug}?view=reference`}>Field reference</Link>
                <Link className={FOCUS_LINK} to={`${BASE}/forms/${slug}?view=list`}>List columns</Link>
              </div>
            </Card>
          </li>
        );
      })}
    </ul>
  </div>
);

const VIEWS = ["Form", "Field reference", "List columns"] as const;
const PARAM: Record<(typeof VIEWS)[number], string> = { Form: "form", "Field reference": "reference", "List columns": "list" };

interface ListRow { id: string; [k: string]: string }
const ListColumns: React.FC<{ doctype: string }> = ({ doctype }) => {
  const fields = useMemo(() => DOCTYPES[doctype].fields.filter((f) => f.in_list_view), [doctype]);
  const rows = useMemo<ListRow[]>(() => Array.from({ length: 8 }, (_v, r) => {
    const row: ListRow = { id: docId(doctype, r) };
    for (const f of fields) { const v = sampleValue(f, doctype, r); row[f.fieldname] = typeof v === "string" ? v : Array.isArray(v) ? `${v.length} items` : ""; }
    return row;
  }), [doctype, fields]);
  const cols: Column<ListRow>[] = useMemo(() => [
    { key: "id", header: "ID", render: (r) => <span className="font-mono text-[12px]">{r.id}</span>, sortValue: (r) => r.id },
    ...fields.map((f): Column<ListRow> => ({
      key: f.fieldname, header: labelOf(f), sortValue: (r) => r[f.fieldname],
      render: (r) => <span title={`${f.fieldname} · ${f.fieldtype}`}>{f.fieldtype === "Check" ? (r[f.fieldname] ? "Yes" : "No") : f.fieldtype === "Currency" && r[f.fieldname] ? `₹${Number(r[f.fieldname]).toLocaleString("en-IN")}` : r[f.fieldname] || "—"}</span>,
    })),
  ], [fields]);
  if (fields.length === 0) return <EmptyState title="No list-view fields" why="This doctype has no field marked in_list_view, so the backend list shows only the ID." />;
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13px] text-[var(--oxy-text-muted)]">{fields.length} fields are marked <span className="font-mono">in_list_view</span>. Hover a cell to see its fieldname. Rows are dummy.</p>
      <DataTable rows={rows} columns={cols} density="Compact" mobileTitle={(r) => <span className="font-mono text-[13px]">{r.id}</span>} />
    </div>
  );
};

export const FormPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [sp, setSp] = useSearchParams();
  const [showNames, setShowNames] = useShowFieldNames();
  const [mode, setMode] = React.useState<"view" | "edit">("edit");
  const entry = FORM_DOCTYPES.find((d) => d.slug === slug);
  if (!entry) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader crumbs={[...CRUMB_ROOT.slice(0, 1), { label: "Backend fields", to: `${BASE}/forms` }, { label: "Not found" }]} title="Form not found" />
        <EmptyState title="No such doctype" why={`"${slug ?? ""}" is not one of the ten recruitment forms. Pick one from the index.`} action={<Link to={`${BASE}/forms`}><Button variant="secondary">Back to Backend fields</Button></Link>} />
      </div>
    );
  }
  const d = DOCTYPES[entry.name];
  const s = statsOf(entry.name);
  const view = VIEWS.find((v) => PARAM[v] === sp.get("view")) ?? "Form";
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[...CRUMB_ROOT, { label: entry.name }]} title={entry.name} lead={`${s.fields} fields, ${s.mandatory} mandatory, ${s.tabs} ${s.tabs === 1 ? "tab" : "tabs"}, module ${d.module}`}
        actions={<Switch checked={showNames} onChange={setShowNames} label="Show field names" />} />
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface)] px-4 py-3 text-[13px]">
        <span><span className="text-[var(--oxy-text-muted)]">Title field </span><span className="font-mono">{d.title_field ?? "—"}</span></span>
        <span><span className="text-[var(--oxy-text-muted)]">Naming series </span><span className="font-mono break-all">{namingLabel(d.autoname)}</span></span>
        <span><span className="text-[var(--oxy-text-muted)]">Example ID </span><span className="font-mono">{docId(entry.name, 0)}</span></span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Backend fields view" options={[...VIEWS]} value={view} onChange={(v) => setSp(v === "Form" ? {} : { view: PARAM[v as (typeof VIEWS)[number]] }, { replace: true })} />
        {view === "Form" && <Segmented label="Form mode" options={["Edit", "View"]} value={mode === "edit" ? "Edit" : "View"} onChange={(v) => setMode(v === "Edit" ? "edit" : "view")} />}
      </div>
      {view === "Form" ? <FieldForm doctype={entry.name} mode={mode} /> : view === "Field reference" ? <FieldReference doctype={entry.name} /> : <ListColumns doctype={entry.name} />}
    </div>
  );
};
