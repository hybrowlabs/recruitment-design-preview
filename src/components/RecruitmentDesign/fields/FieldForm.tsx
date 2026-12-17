/* eslint-disable react-refresh/only-export-components */
/* Schema-driven form: renders a doctype exactly as the Frappe backend lays it out (tabs, sections, 2-column grid)
   using the ESS portal field look. Dummy values only; nothing is saved. */
import React, { memo, useCallback, useId, useMemo, useState } from "react";
import { Info, Paperclip, Plus, Star, X } from "lucide-react";
import { Button, Card, Checkbox, Chip, CurrencyInput, DateInput, EmptyState, FileDrop, MultiSelect, RichText, Select, Tabs, TextArea, TextInput, AsyncSearchSelect, cx } from "../oxygen/ui";
import { fdate, useMock } from "../common";
import { DOCTYPES, DField, evalDepends, isTable, isWide, labelOf, layoutOf } from "./schema";
import { FieldValue, RowValue, blankRow, linkSource, sampleDoc, selectOptions } from "./sample";

/* ---- global "Show field names" switch, shared by the form, the reference and the page header ---- */
export const useShowFieldNames = (): [boolean, (on: boolean) => void] => {
  const [on, set] = useMock<boolean>("rd.fields.showNames", true);
  return [on, (v: boolean) => set(() => v)];
};

type Doc = Record<string, FieldValue>;
const str = (v: FieldValue | undefined) => (typeof v === "string" ? v : typeof v === "boolean" ? (v ? "1" : "0") : Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : "")).join(", ") : "");
const inr = (v: string) => (v === "" ? "—" : `₹${Number(v).toLocaleString("en-IN")}`);
const fdatetime = (v: string) => (v ? `${fdate(v.slice(0, 10))}, ${v.slice(11, 16)}` : "—");
const MONO = "font-mono text-[12px] text-[var(--oxy-text-muted)] break-all";

/* ---------------------------------------------------------------- small controls */
const Stars: React.FC<{ value: number; onChange?: (n: number) => void; label: string }> = ({ value, onChange, label }) => (
  <div role="radiogroup" aria-label={label} className="flex h-10 items-center gap-1">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of 5`} disabled={!onChange} onClick={() => onChange?.(value === n ? 0 : n)}
        className="rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)] disabled:cursor-default">
        <Star className={cx("h-6 w-6", n <= value ? "fill-[#F5B301] text-[#F5B301]" : "text-[var(--oxy-border-strong)]")} aria-hidden />
      </button>
    ))}
  </div>
);

const SignatureBox: React.FC<{ name: string }> = ({ name }) => (
  <div className="flex h-24 items-end justify-between rounded-[var(--oxy-radius-md)] border border-dashed border-[var(--oxy-border-strong)] bg-[var(--oxy-surface-sunken)] px-4 py-2">
    <span className="font-serif text-[22px] italic text-[var(--oxy-text-secondary)]">{name}</span>
    <span className="text-[12px] text-[var(--oxy-text-muted)]">Signature pad</span>
  </div>
);

const FileChip: React.FC<{ name: string; onRemove?: () => void }> = ({ name, onRemove }) => (
  <span className="inline-flex h-8 max-w-full items-center gap-2 rounded-[var(--oxy-radius-md)] border border-[var(--oxy-border)] bg-[var(--oxy-surface-sunken)] px-3 text-[13px]">
    <Paperclip className="h-4 w-4 shrink-0 text-[var(--oxy-text-muted)]" aria-hidden /><span className="truncate">{name}</span>
    {onRemove && <button type="button" aria-label={`Remove ${name}`} onClick={onRemove} className="rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]"><X className="h-3.5 w-3.5" /></button>}
  </span>
);

/* ---------------------------------------------------------------- child table */
const colWidth = (c: DField) => (c.fieldtype === "Check" ? "w-24 min-w-[96px]" : isWide(c.fieldtype) ? "min-w-[240px]" : "min-w-[168px]");

const Cell: React.FC<{ c: DField; child: string; value: string | boolean; edit: boolean; listId: string; onChange: (v: string | boolean) => void }> = ({ c, value, edit, listId, onChange }) => {
  const label = labelOf(c);
  if (!edit) {
    if (c.fieldtype === "Check") return <span>{value ? "Yes" : "No"}</span>;
    if (c.fieldtype === "Currency") return <span className="tabular-nums">{inr(String(value))}</span>;
    if (c.fieldtype === "Date") return <span>{value ? fdate(String(value)) : "—"}</span>;
    if (c.fieldtype === "Datetime") return <span>{fdatetime(String(value))}</span>;
    return <span>{String(value) || "—"}</span>;
  }
  const small = "!h-8 !text-[13px]";
  switch (c.fieldtype) {
    case "Check": return <Checkbox checked={Boolean(value)} onChange={onChange} label="" />;
    case "Select": return <Select aria-label={label} className={small} options={selectOptions(c)} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
    case "Date": return <DateInput aria-label={label} className={small} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
    case "Datetime": return <TextInput type="datetime-local" aria-label={label} className={small} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
    case "Int": case "Float": case "Currency": case "Percent": return <TextInput type="number" aria-label={label} className={small} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
    case "Link": return <TextInput list={listId} aria-label={label} className={small} placeholder={c.options} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
    default: return <TextInput aria-label={label} className={small} value={String(value)} onChange={(e) => onChange(e.target.value)} />;
  }
};

const ChildTable: React.FC<{ f: DField; rows: RowValue[]; edit: boolean; onChange: (rows: RowValue[]) => void }> = ({ f, rows, edit, onChange }) => {
  const uid = useId();
  const [listOnly, setListOnly] = useState(false);
  const child = f.options ? DOCTYPES[f.options] : undefined;
  if (!child) return <p className="text-[13px] text-[var(--oxy-text-muted)]">Child doctype {f.options ?? "?"} is not in the field dump.</p>;
  const all = child.fields.filter((c) => !isTable(c.fieldtype));
  const listCols = all.filter((c) => c.in_list_view);
  const cols = listOnly && listCols.length ? listCols : all;
  const setCell = (ri: number, k: string, v: string | boolean) => onChange(rows.map((r, i) => (i === ri ? { ...r, [k]: v } : r)));
  return (
    <div className="flex flex-col gap-2">
      {listCols.length > 0 && listCols.length < all.length && (
        <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--oxy-text-muted)]">
          <span>Showing {cols.length} of {all.length} columns of <span className="font-mono">{f.options}</span></span>
          <button type="button" onClick={() => setListOnly(!listOnly)} className="font-medium text-[var(--oxy-text-link)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]">{listOnly ? "Show all columns" : "Show list-view columns only"}</button>
        </div>
      )}
      <div className="overflow-x-auto rounded-[var(--oxy-radius-md)] border border-[var(--oxy-border)]">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="bg-[var(--oxy-surface-sunken)]"><tr>
            <th scope="col" className="w-10 px-2 py-2 text-center text-[12px] font-semibold text-[var(--oxy-text-muted)]">#</th>
            {cols.map((c) => <th key={c.fieldname} scope="col" className={cx("px-2 py-2 align-top text-[12px] font-semibold text-[var(--oxy-text-muted)]", colWidth(c))}>{labelOf(c)}{c.reqd ? <span className="text-[#A0212C]" aria-hidden> *</span> : null}</th>)}
            {edit && <th className="w-10" />}
          </tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={cols.length + 2} className="px-3 py-4 text-center text-[var(--oxy-text-muted)]">No rows</td></tr>}
            {rows.map((r, ri) => (
              <tr key={ri} className="border-t border-[var(--oxy-border)] bg-[var(--oxy-surface)] align-middle">
                <td className="px-2 text-center text-[12px] text-[var(--oxy-text-muted)]">{ri + 1}</td>
                {cols.map((c) => <td key={c.fieldname} className="px-2 py-1.5"><Cell c={c} child={f.options!} edit={edit} listId={`${uid}-${c.fieldname}`} value={r[c.fieldname] ?? ""} onChange={(v) => setCell(ri, c.fieldname, v)} /></td>)}
                {edit && <td className="px-1"><button type="button" aria-label={`Delete row ${ri + 1}`} onClick={() => onChange(rows.filter((_x, i) => i !== ri))} className="flex h-8 w-8 items-center justify-center rounded text-[var(--oxy-text-muted)] hover:bg-[var(--oxy-surface-sunken)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]"><X className="h-4 w-4" /></button></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {edit && cols.filter((c) => c.fieldtype === "Link" && c.options).map((c) => <datalist key={c.fieldname} id={`${uid}-${c.fieldname}`}>{linkSource(c.options!).map((o) => <option key={o} value={o} />)}</datalist>)}
      {edit && <div><Button variant="secondary" size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => onChange([...rows, blankRow(f.options!)])}>Add row</Button></div>}
    </div>
  );
};

/* ---------------------------------------------------------------- one field */
const EditControl: React.FC<{ f: DField; id: string; value: FieldValue; onChange: (v: FieldValue) => void }> = ({ f, id, value, onChange }) => {
  const v = str(value);
  const label = labelOf(f);
  switch (f.fieldtype) {
    case "Small Text": return <TextArea id={id} rows={2} value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Text": case "Long Text": return <TextArea id={id} rows={4} value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Code": return <TextArea id={id} rows={4} spellCheck={false} className="font-mono text-[13px]" value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Int": case "Float": return <TextInput id={id} type="number" step={f.fieldtype === "Int" ? 1 : 0.01} value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Percent": return <TextInput id={id} type="number" min={0} max={100} leading="%" value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Currency": return <CurrencyInput id={id} value={v} onChange={onChange} />;
    case "Date": return <DateInput id={id} value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Datetime": return <TextInput id={id} type="datetime-local" value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Time": return <TextInput id={id} type="time" value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Duration": return <TextInput id={id} placeholder="e.g. 1d 2h 30m" value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Check": return <Checkbox checked={value === true || v === "1"} onChange={onChange} label={label} />;
    case "Select": return <Select id={id} options={selectOptions(f)} value={v} onChange={(e) => onChange(e.target.value)} />;
    case "Link": return <AsyncSearchSelect source={linkSource(f.options ?? "")} value={v} onChange={onChange} placeholder={`Search ${f.options ?? ""}…`} />;
    case "Attach": case "Attach Image": return (
      <div className="flex flex-col gap-2">
        {v && <div><FileChip name={v} onRemove={() => onChange("")} /></div>}
        {!v && <FileDrop onFiles={(n) => onChange(n[0] ?? "")} />}
      </div>);
    case "Text Editor": case "HTML Editor": case "Markdown Editor": return <RichText defaultValue={v} />;
    case "Rating": return <Stars value={Number(v) || 0} onChange={(n) => onChange(String(n))} label={label} />;
    case "Signature": return <SignatureBox name={v} />;
    case "Table MultiSelect": {
      const child = f.options ? DOCTYPES[f.options]?.fields.find((c) => c.fieldtype === "Link") : undefined;
      return <MultiSelect options={child?.options ? linkSource(child.options) : ["Option A", "Option B", "Option C"]} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} placeholder={`Select ${label}`} />;
    }
    default: return <TextInput id={id} value={v} onChange={(e) => onChange(e.target.value)} />;
  }
};

const ViewControl: React.FC<{ f: DField; value: FieldValue }> = ({ f, value }) => {
  const v = str(value);
  const plain = (t: string, mono = false) => <p className={cx("min-h-6 whitespace-pre-wrap text-[14px] text-[var(--oxy-text-primary)]", mono && "font-mono text-[13px]")}>{t || "—"}</p>;
  switch (f.fieldtype) {
    case "Check": return plain(v === "1" ? "Yes" : "No");
    case "Currency": return plain(inr(v));
    case "Percent": return plain(v ? `${v}%` : "");
    case "Date": return plain(v ? fdate(v) : "");
    case "Datetime": return plain(v ? fdatetime(v) : "");
    case "Code": return plain(v, true);
    case "Attach": case "Attach Image": return v ? <FileChip name={v} /> : plain("");
    case "Rating": return <Stars value={Number(v) || 0} label={labelOf(f)} />;
    case "Signature": return <SignatureBox name={v} />;
    case "Table MultiSelect": return Array.isArray(value) && value.length ? <div className="flex flex-wrap gap-1.5">{(value as string[]).map((x) => <Chip key={x}>{x}</Chip>)}</div> : plain("");
    default: return plain(v);
  }
};

const Caption: React.FC<{ f: DField }> = ({ f }) => (
  <p className={MONO}>
    {f.fieldname} · {f.fieldtype}
    {(f.fieldtype === "Link" || isTable(f.fieldtype)) && f.options ? ` → ${f.options}` : ""}
    {f.fetch_from ? ` · fetched from ${f.fetch_from}` : ""}
  </p>
);

type Cond = "show" | "hide" | "unknown";
interface RowProps { f: DField; value: FieldValue; edit: boolean; showNames: boolean; cond: Cond; onChange: (name: string, v: FieldValue) => void }

const FieldRow = memo(function FieldRow({ f, value, edit, showNames, cond, onChange }: RowProps) {
  const id = useId();
  const label = labelOf(f);
  const wide = isWide(f.fieldtype);
  const span = wide ? "md:col-span-2" : "";
  if (cond === "hide") {
    return (
      <div className={cx("flex flex-col gap-0.5 rounded-[var(--oxy-radius-md)] border border-dashed border-[var(--oxy-border-strong)] px-3 py-2", span)}>
        <span className="text-[13px] font-medium text-[var(--oxy-text-muted)]">{label}</span>
        {showNames && <Caption f={f} />}
        <span className="flex items-start gap-1 text-[12px] text-[var(--oxy-text-muted)]"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />Hidden for these values. Shown when: <span className="font-mono break-all">{(f.depends_on ?? "").replace(/^eval:/, "")}</span></span>
      </div>
    );
  }
  const isCheck = f.fieldtype === "Check" && edit;
  const greyed = edit && Boolean(f.read_only);
  const set = (v: FieldValue) => onChange(f.fieldname, v);
  let body: React.ReactNode;
  if (isTable(f.fieldtype) && f.fieldtype === "Table") body = <ChildTable f={f} rows={Array.isArray(value) ? (value as RowValue[]) : []} edit={edit && !f.read_only} onChange={(rows) => set(rows)} />;
  else body = edit ? <EditControl f={f} id={id} value={value} onChange={set} /> : <ViewControl f={f} value={value} />;
  return (
    <div className={cx("flex min-w-0 flex-col gap-1.5", span, greyed && "opacity-70")}>
      {isCheck ? (
        <span className="text-[13px] font-medium text-[var(--oxy-text-primary)]">{f.reqd ? <span className="text-[#A0212C]" aria-hidden>* </span> : null}{label}</span>
      ) : (
        <label htmlFor={edit && !isTable(f.fieldtype) ? id : undefined} className="text-[13px] font-medium text-[var(--oxy-text-primary)]">{label}{f.reqd ? <span className="text-[#A0212C]" aria-hidden> *</span> : null}{greyed && <span className="ml-2 text-[12px] font-normal text-[var(--oxy-text-muted)]">Read only</span>}</label>
      )}
      {showNames && <Caption f={f} />}
      <fieldset disabled={greyed} className="m-0 min-w-0 border-0 p-0">{body}</fieldset>
      {f.description && <p className="text-[13px] text-[var(--oxy-text-muted)]">{f.description}</p>}
      {cond === "unknown" && f.depends_on && <p className="flex items-start gap-1 text-[12px] text-[var(--oxy-text-muted)]"><Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />Shown when: <span className="font-mono break-all">{f.depends_on.replace(/^eval:/, "")}</span></p>}
    </div>
  );
});

/* ---------------------------------------------------------------- the form */
const FormBody: React.FC<{ doctype: string; values?: Record<string, FieldValue>; mode: "view" | "edit" }> = ({ doctype, values, mode }) => {
  const tabs = useMemo(() => layoutOf(doctype), [doctype]);
  const [doc, setDoc] = useState<Doc>(() => sampleDoc(doctype, values));
  const [active, setActive] = useState(tabs[0]?.key ?? "");
  const [showNames] = useShowFieldNames();
  const onChange = useCallback((name: string, v: FieldValue) => setDoc((d) => ({ ...d, [name]: v })), []);
  const tab = tabs.find((t) => t.key === active) ?? tabs[0];
  if (!tab) return <EmptyState title="No fields" why={`${doctype} has no field metadata in the dump.`} />;
  const get = (n: string) => doc[n];
  const cond = (f: DField): Cond => {
    if (!f.depends_on) return "show";
    const r = evalDepends(f.depends_on, get);
    return r === null ? "unknown" : r ? "show" : "hide";
  };
  return (
    <div className="flex flex-col gap-4">
      {tabs.length > 1 && <Tabs tabs={tabs.map((t) => ({ key: t.key, label: t.label, count: t.count }))} value={tab.key} onChange={setActive} />}
      <div role="tabpanel" aria-label={tab.label} className="flex flex-col gap-4">
        {tab.sections.map((s) => (
          <Card key={s.key} title={s.title ?? undefined}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
              {s.fields.map((f) => <FieldRow key={f.fieldname} f={f} value={doc[f.fieldname]} edit={mode === "edit"} showNames={showNames} cond={cond(f)} onChange={onChange} />)}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const FieldForm: React.FC<{ doctype: string; values?: Record<string, FieldValue>; mode: "view" | "edit" }> = ({ doctype, values, mode }) => (
  DOCTYPES[doctype]
    ? <FormBody key={doctype} doctype={doctype} values={values} mode={mode} />
    : <EmptyState title="Unknown doctype" why={`${doctype} is not in the field dump.`} />
);
