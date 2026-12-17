/* Deterministic dummy values for the Backend fields view. Synthetic names, *.example.test emails, Indian cities, INR amounts. */
import { DOCTYPES, DField, isTable, labelOf } from "./schema";

export type RowValue = Record<string, string | boolean>;
export type FieldValue = string | boolean | string[] | RowValue[];

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const pick = <T,>(list: T[], h: number) => list[h % list.length];

const FIRST = ["Aarav", "Diya", "Kabir", "Meera", "Rohan", "Ananya", "Vikram", "Isha", "Neel", "Sana"];
const LAST = ["Sharma", "Iyer", "Menon", "Kulkarni", "Patel", "Reddy", "Nair", "Gupta", "Joshi", "Verma"];
const CITY = ["Pune", "Mumbai", "Bengaluru", "Hyderabad", "Chennai", "Ahmedabad", "Jaipur", "Kolkata", "Kochi", "Indore"];
const STATE = ["Maharashtra", "Maharashtra", "Karnataka", "Telangana", "Tamil Nadu", "Gujarat", "Rajasthan", "West Bengal", "Kerala", "Madhya Pradesh"];
const SENTENCES = [
  "Sample text for this field. Replace with real content when the record is created.",
  "Reviewed with the hiring manager; no open concerns at this stage.",
  "Candidate meets the baseline criteria and is available at short notice.",
  "Placeholder remarks used only to show how long text lays out in this form.",
];

const initials = (doctype: string) => doctype.split(/\s+/).map((w) => w[0]).join("").toUpperCase();

/** Document ID the way the doctype's autoname would produce it (row i of the sample list). */
export function docId(doctype: string, i: number): string {
  const an = DOCTYPES[doctype]?.autoname ?? "";
  const num = i + 11;
  const pad = (n: number, w: number) => String(n).padStart(w, "0");
  if (an.startsWith("format:")) return an.slice(7).replace("{YYYY}", "2026").replace(/\{(#+)\}/, (_m, h: string) => pad(num, h.length));
  if (/\.#+$/.test(an)) return an.replace(".YYYY.", "2026").replace(/\.(#+)$/, (_m, h: string) => pad(num, h.length));
  return `${initials(doctype)}-2026-${pad(num, 4)}`;
}

/** The synthetic person a doctype's sample record is about, so name/email/city fields agree. */
function person(doctype: string, row = 0) {
  const h = hash(`${doctype}#person#${row}`);
  const first = pick(FIRST, h), last = pick(LAST, h >>> 4), ci = (h >>> 8) % CITY.length;
  return { first, last, full: `${first} ${last}`, email: `${first}.${last}@example.test`.toLowerCase(), city: CITY[ci], state: STATE[ci], phone: `+91 98${String(h % 1000).padStart(3, "0")} ${String((h >>> 10) % 100000).padStart(5, "0")}` };
}

const LINK_LISTS: Record<string, string[]> = {
  Company: ["Example Finance Pvt Ltd"],
  Department: ["Retail Credit - EF", "Operations - EF", "Human Resources - EF", "Technology - EF", "Collections - EF"],
  Designation: ["Relationship Officer", "Branch Manager", "Credit Analyst", "Business Analyst", "Operations Executive"],
  Branch: ["Pune Camp", "Mumbai Andheri", "Bengaluru Indiranagar", "Hyderabad Madhapur", "Chennai T Nagar"],
  Region: ["West", "South", "North", "East", "Central"],
  "Employment Type": ["Full-time", "Contract", "Intern", "Probation"],
  "Functional Area": ["Credit", "Sales", "Operations", "Technology", "Human Resources"],
  Currency: ["INR"], Country: ["India"], State: [...new Set(STATE)], City: CITY, Gender: ["Female", "Male", "Other"],
  "Employee Grade": ["L1", "L2", "L3", "L4", "L5"],
  "Interview Type": ["Technical Round", "HR Round", "Manager Round"],
  Institute: ["Example Institute of Management", "Sample University of Technology"],
  Supplier: ["Example Staffing Partners LLP", "Sample Talent Search Pvt Ltd"],
  "TA External Recruiter": ["Example Staffing Partners LLP", "Sample Talent Search Pvt Ltd"],
  "Job Applicant Source": ["Employee Referral", "Job Portal", "Campus", "Walk-in"],
  Skill: ["Credit appraisal", "MS Excel", "Customer handling", "SQL", "Collections"],
  Qualification: ["B.Com", "MBA Finance", "B.Tech", "CA Inter"],
};
const linkCache = new Map<string, string[]>();
/** Small plausible dummy source for a Link field's target doctype. */
export function linkSource(target: string): string[] {
  const hit = linkCache.get(target);
  if (hit) return hit;
  let list = LINK_LISTS[target];
  if (!list && target === "Employee") list = FIRST.slice(0, 6).map((f, i) => `HR-EMP-${String(i + 101).padStart(5, "0")} · ${f} ${LAST[i]}`);
  if (!list && target === "User") list = FIRST.slice(0, 6).map((f, i) => `${f}.${LAST[i]}@example.test`.toLowerCase());
  if (!list) list = Array.from({ length: 5 }, (_, i) => (DOCTYPES[target] ? docId(target, i) : `${target} ${String(i + 1).padStart(3, "0")}`));
  linkCache.set(target, list);
  return list;
}

export const selectOptions = (f: DField): string[] => {
  const o = (f.options ?? "").split("\n").map((x) => x.trim());
  return [...new Set(o)].filter((x, i) => x !== "" || i === 0);
};

const two = (n: number) => String(n).padStart(2, "0");
const sampleDate = (h: number, name: string) => {
  if (/birth|dob/.test(name)) return `199${h % 10}-${two(1 + (h >>> 3) % 12)}-${two(1 + (h >>> 7) % 28)}`;
  if (/join|start|from/.test(name)) return `2027-01-${two(1 + h % 28)}`;
  return `2026-${two(10 + h % 3)}-${two(1 + (h >>> 5) % 28)}`;
};

function sampleData(f: DField, doctype: string, row: number, h: number): string {
  const p = person(doctype, row), n = f.fieldname.toLowerCase();
  if (f.options === "Email" || /email/.test(n)) return p.email;
  if (f.options === "Phone" || /phone|mobile|contact_no|whatsapp/.test(n)) return p.phone;
  if (/pan(_|$)/.test(n)) return `ABCDE${1000 + h % 8999}F`;
  if (/aadhaar|aadhar/.test(n)) return `XXXX XXXX ${1000 + h % 8999}`;
  if (/ifsc/.test(n)) return `EXMP0${100000 + h % 899999}`;
  if (/account/.test(n)) return String(10000000000 + h % 89999999999);
  if (/pin_?code|zip|postal/.test(n)) return String(400001 + h % 99998);
  if (/uan|esic|pf_?no/.test(n)) return String(100000000000 + h % 899999999999);
  if (/(^|_)(first)_?name/.test(n)) return p.first;
  if (/(^|_)(last)_?name/.test(n)) return p.last;
  if (/middle/.test(n)) return "Kumar";
  if (/(full|applicant|candidate|employee|group|referrer|person)_?name|^name$/.test(n)) return /group/.test(n) ? `${p.city} campus batch ${1 + h % 5}` : p.full;
  if (/father|mother|spouse|nominee|reference|guardian/.test(n)) return `${pick(FIRST, h)} ${pick(LAST, h >>> 5)}`;
  if (/city|location|place/.test(n)) return p.city;
  if (/state/.test(n)) return p.state;
  if (/country/.test(n)) return "India";
  if (/address|street|line_?\d/.test(n)) return `${12 + h % 80}, Example Nagar, ${p.city}`;
  if (/url|link|website|linkedin/.test(n)) return `https://example.test/${f.fieldname}/${h % 1000}`;
  if (/designation|title|role|position/.test(n)) return pick(LINK_LISTS.Designation, h);
  if (/department/.test(n)) return pick(LINK_LISTS.Department, h);
  if (/company|employer|organi[sz]ation/.test(n)) return pick(LINK_LISTS.Supplier, h).replace("Staffing Partners LLP", "Industries Pvt Ltd");
  if (/degree|qualification|course/.test(n)) return pick(LINK_LISTS.Qualification, h);
  if (/(^|_)(id|code|no|number|ref|reference_?id)$/.test(n)) return `${initials(doctype)}-${1000 + h % 8999}`;
  if (/stage_name/.test(n)) return pick(["Screening", "Interview round 1", "Shortlisted", "Pre-offer"], h);
  if (/stage_type/.test(n)) return pick(["Screening", "Interview", "Decision"], h);
  if (/name/.test(n)) return p.full;
  if (/status|type|result|stage/.test(n)) return pick(["Active", "In review", "Completed"], h);
  return `${labelOf(f)} ${1 + h % 9}`;
}

/** Deterministic sample for one field. `row` varies child-table rows. Table/Table MultiSelect handled in sampleValue. */
export function sampleValue(f: DField, doctype: string, row = 0): FieldValue {
  const h = hash(`${doctype}.${f.fieldname}.${row}`);
  const n = f.fieldname.toLowerCase();
  switch (f.fieldtype) {
    case "Check": return f.default !== undefined ? f.default === "1" : h % 4 === 0;
    case "Select": {
      if (f.default && selectOptions(f).includes(f.default)) return f.default;
      const o = selectOptions(f).filter(Boolean);
      return o.length ? pick(o, h) : "";
    }
    case "Link": return f.options ? pick(linkSource(f.options), h) : "";
    case "Int": {
      if (f.default !== undefined && f.default !== "0") return f.default;
      if (/position|vacanc|opening/.test(n)) return String(1 + h % 4);
      if (/experience|years/.test(n)) return String(1 + h % 9);
      if (/notice|days|period/.test(n)) return String(30 + (h % 3) * 30);
      if (/round|idx|order|sequence|level/.test(n)) return String(1 + h % 4);
      if (/year/.test(n)) return String(2012 + h % 14);
      return String(1 + h % 12);
    }
    case "Float": return (1 + (h % 4000) / 100).toFixed(2);
    case "Percent": return String(55 + h % 40);
    case "Currency": return String((300000 + (h % 1800000)) - ((300000 + (h % 1800000)) % 1000));
    case "Date": return sampleDate(h, n);
    case "Datetime": return `2026-${two(10 + h % 3)}-${two(1 + (h >>> 5) % 28)}T${two(9 + h % 9)}:${h % 2 ? "30" : "00"}`;
    case "Time": return `${two(9 + h % 9)}:${h % 2 ? "30" : "00"}`;
    case "Duration": return `${1 + h % 3}d ${h % 8}h`;
    case "Rating": return String(2 + h % 4);
    case "Code": return f.options === "JSON" ? `{\n  "sample": true,\n  "row": ${row}\n}` : `# ${f.fieldname}\nprint("sample")`;
    case "Attach": case "Attach Image": return h % 10 < 7 ? `${f.fieldname.replace(/^custom_/, "")}_${(h % 90) + 10}.pdf` : "";
    case "Signature": return person(doctype, row).full;
    case "Small Text": case "Text": case "Long Text": case "Text Editor": case "HTML Editor": case "Markdown Editor": {
      if (/remark|comment|note|description|reason|summary|feedback/.test(n)) return pick(SENTENCES, h);
      return sampleData(f, doctype, row, h);
    }
    case "Table MultiSelect": {
      const child = f.options ? DOCTYPES[f.options]?.fields.find((c) => c.fieldtype === "Link") : undefined;
      const src = child?.options ? linkSource(child.options) : ["Option A", "Option B", "Option C"];
      return [src[h % src.length], src[(h >>> 3) % src.length]].filter((x, i, a) => a.indexOf(x) === i);
    }
    case "Table": return sampleRows(f, 2);
    default: return sampleData(f, doctype, row, h);
  }
}

/** Dummy rows for a Table field, one value per child field. */
export function sampleRows(f: DField, count: number): RowValue[] {
  const child = f.options ? DOCTYPES[f.options] : undefined;
  if (!child) return [];
  return Array.from({ length: count }, (_v, r) => {
    const row: RowValue = {};
    for (const c of child.fields) {
      if (isTable(c.fieldtype)) continue;
      const v = sampleValue(c, f.options!, r);
      row[c.fieldname] = typeof v === "string" || typeof v === "boolean" ? v : Array.isArray(v) ? v.join(", ") : "";
    }
    return row;
  });
}

export const blankRow = (child: string): RowValue => {
  const row: RowValue = {};
  for (const c of DOCTYPES[child]?.fields ?? []) if (!isTable(c.fieldtype)) row[c.fieldname] = c.fieldtype === "Check" ? c.default === "1" : c.fieldtype === "Select" ? selectOptions(c).find(Boolean) ?? "" : c.default ?? "";
  return row;
};

/** Initial doc for a doctype: one sample value per field, then caller overrides. */
export function sampleDoc(doctype: string, overrides?: Record<string, FieldValue>): Record<string, FieldValue> {
  const doc: Record<string, FieldValue> = {};
  for (const f of DOCTYPES[doctype]?.fields ?? []) doc[f.fieldname] = f.fieldtype === "Table" ? sampleRows(f, 2) : sampleValue(f, doctype);
  return { ...doc, ...overrides };
}
