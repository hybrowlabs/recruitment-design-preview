/* Typed access to the real Frappe field metadata dumped from the bench (doctypes.json). */
import raw from "./doctypes.json";

export interface DField {
  fieldname: string;
  label?: string;
  fieldtype: string;
  options?: string;
  reqd?: number;
  in_list_view?: number;
  in_standard_filter?: number;
  read_only?: number;
  depends_on?: string;
  fetch_from?: string;
  default?: string;
  description?: string;
  tab?: string | null;
  section?: string | null;
}
export interface DDoctype {
  module: string;
  title_field: string | null;
  autoname: string | null;
  istable: boolean;
  fields: DField[];
}

export const DOCTYPES = raw as unknown as Record<string, DDoctype>;

/** The ten recruitment forms shown in the Backend fields view. */
export const FORM_DOCTYPES: { slug: string; name: string }[] = [
  { slug: "job-requisition", name: "Job Requisition" },
  { slug: "job-opening", name: "Job Opening" },
  { slug: "job-applicant", name: "Job Applicant" },
  { slug: "interview", name: "Interview" },
  { slug: "interview-feedback", name: "Interview Feedback" },
  { slug: "job-offer", name: "Job Offer" },
  { slug: "group-discussion", name: "Group Discussion" },
  { slug: "bgv-case", name: "BGV Case" },
  { slug: "employee-referral", name: "Employee Referral" },
  { slug: "employee-onboarding", name: "Employee Onboarding" },
];

export const labelOf = (f: DField) => (f.label ?? "").trim() || f.fieldname;

export const isTable = (t: string) => t === "Table" || t === "Table MultiSelect";
/** Fields that take the full row in the two-column grid. */
export const isWide = (t: string) => ["Text", "Small Text", "Long Text", "Text Editor", "Code", "Signature", "Table", "Table MultiSelect", "Attach", "Attach Image", "HTML"].includes(t);

export interface LayoutSection { key: string; title: string | null; fields: DField[] }
export interface LayoutTab { key: string; label: string; sections: LayoutSection[]; count: number }

const layoutCache = new Map<string, LayoutTab[]>();
/** Tabs (by `tab`, in order of first appearance) -> sections (contiguous runs of `section`) -> fields. */
export function layoutOf(doctype: string): LayoutTab[] {
  const hit = layoutCache.get(doctype);
  if (hit) return hit;
  const fields = DOCTYPES[doctype]?.fields ?? [];
  const hasTabs = fields.some((f) => f.tab);
  const used = new Set(fields.map((f) => f.tab).filter(Boolean));
  const firstLabel = used.has("Details") ? "Main" : "Details";
  const tabs: LayoutTab[] = [];
  const byKey = new Map<string, LayoutTab>();
  for (const f of fields) {
    const label = f.tab || (hasTabs ? firstLabel : "Form");
    let tab = byKey.get(label);
    if (!tab) { tab = { key: label, label, sections: [], count: 0 }; byKey.set(label, tab); tabs.push(tab); }
    const title = f.section?.trim() || null;
    const last = tab.sections[tab.sections.length - 1];
    if (!last || last.title !== title) tab.sections.push({ key: `${label}/${tab.sections.length}`, title, fields: [f] });
    else last.fields.push(f);
    tab.count++;
  }
  layoutCache.set(doctype, tabs);
  return tabs;
}

export interface DocStats { fields: number; mandatory: number; tabs: number; listView: number; filters: number; readOnly: number; tables: number }
export function statsOf(doctype: string): DocStats {
  const fields = DOCTYPES[doctype]?.fields ?? [];
  return {
    fields: fields.length,
    mandatory: fields.filter((f) => f.reqd).length,
    tabs: layoutOf(doctype).length,
    listView: fields.filter((f) => f.in_list_view).length,
    filters: fields.filter((f) => f.in_standard_filter).length,
    readOnly: fields.filter((f) => f.read_only).length,
    tables: fields.filter((f) => isTable(f.fieldtype)).length,
  };
}

export const namingLabel = (autoname: string | null | undefined) =>
  !autoname ? "Not set (random hash)" : autoname === "naming_series:" ? "Chosen on the form (naming_series)" : autoname;

/* ---------------------------------------------------------------- depends_on */
export type DocGet = (fieldname: string) => unknown;
const truthy = (v: unknown) => v === true || (typeof v === "number" && v !== 0) || (typeof v === "string" && v !== "" && v !== "0") || (Array.isArray(v) && v.length > 0);

function evalTerm(term: string, get: DocGet): boolean | null {
  const t = term.trim();
  let m = /^(!)?\s*doc\.(\w+)$/.exec(t);
  if (m) return m[1] ? !truthy(get(m[2])) : truthy(get(m[2]));
  m = /^doc\.(\w+)\s*(===?|!==?)\s*(['"])(.*?)\3$/.exec(t);
  if (m) { const eq = String(get(m[1]) ?? "") === m[4]; return m[2].startsWith("!") ? !eq : eq; }
  m = /^doc\.(\w+)\s*(===?|!==?|>=|<=|>|<)\s*(-?\d+(?:\.\d+)?)$/.exec(t);
  if (m) {
    const a = Number(get(m[1]) || 0), b = Number(m[3]);
    switch (m[2]) { case ">": return a > b; case "<": return a < b; case ">=": return a >= b; case "<=": return a <= b; case "==": case "===": return a === b; default: return a !== b; }
  }
  m = /^(!)?\s*\[(.*?)\]\.includes\(\s*doc\.(\w+)\s*\)$/.exec(t);
  if (m) { const inList = m[2].split(",").map((x) => x.trim().replace(/^(['"])(.*)\1$/, "$2")).includes(String(get(m[3]) ?? "")); return m[1] ? !inList : inList; }
  return null;
}
/** true / false when the expression is simple enough to evaluate, null when it needs the real client script. */
export function evalDepends(expr: string, get: DocGet): boolean | null {
  let s = expr.trim();
  if (s.startsWith("eval:")) s = s.slice(5).trim();
  else if (/^\w+$/.test(s)) return truthy(get(s));
  let result = false;
  for (const orPart of s.split("||")) {
    let all = true;
    for (const term of orPart.split("&&")) {
      const r = evalTerm(term, get);
      if (r === null) return null;
      if (!r) all = false;
    }
    if (all) result = true;
  }
  return result;
}
