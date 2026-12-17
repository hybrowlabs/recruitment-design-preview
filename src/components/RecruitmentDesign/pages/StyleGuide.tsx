import React, { useState } from "react";
import { Plus, Download, Search, Bell, PanelLeft, Briefcase, Users } from "lucide-react";
import toast from "react-hot-toast";
import { OxygenRoot, OxygenTheme } from "../oxygen/OxygenRoot";
import * as T from "../oxygen/tokens";
import {
  Alert, AsyncSearchSelect, Avatar, AvatarGroup, Banner, BarChart, Breadcrumbs, Button, ButtonGroup, Card, Checkbox, Chip, Comments,
  ConfirmDialog, CurrencyInput, DataTable, DateInput, DonutChart, Drawer, EmptyState, ErrorState, Field, FileDrop, FilterBar, FunnelChart,
  IconButton, Kanban, KCard, KpiTile, Menu, Modal, MultiSelect, Pagination, PhoneInput, Popover, ProgressBar, Radio, ReasonDialog, RichText,
  Segmented, Select, Skeleton, SplitButton, Sparkline, StatusPill, Stepper, Switch, Tabs, TextArea, TextInput, Timeline, ToastCard, Tooltip, cx,
} from "../oxygen/ui";
import applicantsRaw from "../mock/jobApplicants.json";
import { Applicant } from "../common";
const applicants = applicantsRaw as Applicant[];

const Section: React.FC<{ id: string; title: string; lead?: string; children: React.ReactNode }> = ({ id, title, lead, children }) => (
  <section id={id} className="scroll-mt-4"><h2 className="text-[20px] font-semibold leading-7 text-[var(--oxy-text-primary)]">{title}</h2>
    {lead && <p className="mb-3 mt-1 text-[var(--oxy-text-muted)]">{lead}</p>}<div className="mt-3 flex flex-col gap-4">{children}</div></section>
);
const Sub: React.FC<{ t: string; children: React.ReactNode }> = ({ t, children }) => <div><p className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-[var(--oxy-text-muted)]">{t}</p>{children}</div>;

/* WCAG relative luminance contrast, used to prove every status pair passes AA in the table below */
const lum = (h: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

const NAV = ["Foundations", "Status", "Buttons", "Inputs", "Selection", "Navigation", "Feedback", "Data", "Table", "Kanban", "Overlays", "Activity", "Layout", "Writing"];

const StyleGuide: React.FC = () => {
  const [theme, setTheme] = useState<OxygenTheme>("light");
  const [density, setDensity] = useState<"Comfortable" | "Compact">("Comfortable");
  const [seg, setSeg] = useState("Table"); const [grp, setGrp] = useState("Week");
  const [tab, setTab] = useState("all"); const [page, setPage] = useState(2);
  const [chk, setChk] = useState(true); const [rad, setRad] = useState("b"); const [sw, setSw] = useState(true);
  const [ms, setMs] = useState<string[]>(["Mumbai", "Pune"]); const [as, setAs] = useState("");
  const [ctc, setCtc] = useState("2450000"); const [ph, setPh] = useState("");
  const [modal, setModal] = useState(false); const [drawer, setDrawer] = useState(false); const [reason, setReason] = useState(false); const [confirm, setConfirm] = useState(false);
  const [chips, setChips] = useState(["Mumbai", "Interview round 1", "Referral"]);
  const [comments, setComments] = useState([{ who: "Kavita Deshmukh", text: "Strong on Basel III. @Rahul Joshi please schedule round 2.", when: "10 Dec, 04:12 pm" }]);
  const [cards, setCards] = useState<Record<string, KCard[]>>({
    Screening: [{ id: "1", title: "Rohan Mehta", sub: "Tata Capital · 7 yrs", days: 18, flags: ["Duplicate"] }],
    Shortlisted: [{ id: "2", title: "Priya Nair", sub: "Bajaj Finance · 6 yrs", days: 9 }, { id: "3", title: "Aarav Venkataraghavan Subramanian-Iyer", sub: "HDFC Bank · 8 yrs", days: 3, flags: ["Referral"] }],
    Interview: [{ id: "4", title: "Imran Sheikh", sub: "Kotak Mahindra · 5 yrs", days: 2, flags: ["Rehire"] }],
  });
  const move = (id: string, from: string, to: string) => setCards((c) => { const card = c[from].find((x) => x.id === id)!; toast.success(`${card.title.split(" ")[0]} moved to ${to}`); return { ...c, [from]: c[from].filter((x) => x.id !== id), [to]: [...(c[to] ?? []), { ...card, days: 0 }] }; });
  const rows = applicants.map((a) => ({ id: a.name, ...a }));
  type R = (typeof rows)[number];

  return (
    <OxygenRoot theme={theme} className="rounded-xl bg-[var(--oxy-app-bg)] p-4 md:p-6">
      <div className="flex flex-col gap-10">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-[13px] font-semibold uppercase tracking-wide text-[var(--oxy-text-brand)]">Checkpoint 1 of 5</p>
            <h1 className="text-[32px] font-bold leading-10 text-[var(--oxy-text-primary)]">Oxygen style guide</h1>
            <p className="max-w-2xl text-[var(--oxy-text-muted)]">A refinement of the existing ESS tokens: same brand hues, shades adjusted for WCAG AA. Every component below is live, so you can hover, focus with Tab and click.</p></div>
          <div className="flex items-center gap-3"><Segmented label="Theme" options={["light", "dark"]} value={theme} onChange={(v) => setTheme(v as OxygenTheme)} />
            <Button variant="secondary" icon={<Download className="h-4 w-4" />} onClick={() => toast("Token JSON is at RecruitmentDesign/oxygen/oxygen.tokens.json")}>Tokens</Button></div>
        </header>
        <nav aria-label="Sections" className="sticky top-0 z-30 -mx-2 flex gap-1 overflow-x-auto rounded-lg bg-[var(--oxy-surface)] p-1 shadow-[var(--oxy-shadow-sm)]">
          {NAV.map((n) => <a key={n} href={`#${n}`} onClick={(e) => { e.preventDefault(); document.getElementById(n)?.scrollIntoView({ behavior: "smooth" }); }} className="shrink-0 rounded-md px-3 py-1.5 text-[13px] font-medium text-[var(--oxy-text-secondary)] hover:bg-[var(--oxy-surface-sunken)]">{n}</a>)}
        </nav>

        <Section id="Foundations" title="1. Foundations" lead="Tokens: colour, semantic aliases, type, spacing, radius, elevation, motion, z-index, breakpoints.">
          <Sub t="Colour scales">
            <div className="flex flex-col gap-2">{Object.entries(T.colors).map(([name, scale]) => (
              <div key={name} className="grid grid-cols-[84px_1fr] items-center gap-2"><span className="font-medium capitalize text-[var(--oxy-text-primary)]">{name}</span>
                <div className="grid grid-cols-5 gap-1 sm:grid-cols-10">{Object.entries(scale).map(([k, v]) => <div key={k} className="rounded-md border border-black/5 p-1.5" style={{ background: v }}><p className="text-[11px] font-semibold" style={{ color: ratio(v, "#FFFFFF") >= 4.5 ? "#fff" : "#1B2124" }}>{k}</p><p className="text-[10px]" style={{ color: ratio(v, "#FFFFFF") >= 4.5 ? "#fff" : "#1B2124" }}>{v}</p></div>)}</div></div>))}</div>
          </Sub>
          <Sub t={`Semantic aliases (${theme})`}>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{Object.entries(T.semantic[theme]).map(([k, v]) => <div key={k} className="flex items-center gap-2 rounded-md border border-[var(--oxy-border)] bg-[var(--oxy-surface)] p-2"><span className="h-8 w-8 shrink-0 rounded border border-black/10" style={{ background: v }} /><div className="min-w-0"><p className="truncate text-[13px] font-medium text-[var(--oxy-text-primary)]">{k}</p><p className="font-mono text-[12px] text-[var(--oxy-text-muted)]">{v}</p></div></div>)}</div>
          </Sub>
          <Sub t="Typography: Reddit Sans (UI), Inconsolata (mono)">
            <Card padded={false}><ul className="divide-y divide-[var(--oxy-border)]">{Object.entries(T.typography.scale).map(([k, v]) => <li key={k} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-2.5"><span style={{ fontSize: v.size, lineHeight: `${v.line}px`, fontWeight: v.weight }} className="text-[var(--oxy-text-primary)]">Shortlisted 12 candidates for Credit Risk</span><span className="font-mono text-[12px] text-[var(--oxy-text-muted)]">{k} · {v.size}/{v.line} · {v.weight}</span></li>)}</ul></Card>
          </Sub>
          <div className="grid gap-4 md:grid-cols-2">
            <Sub t="Spacing (4 px base)"><div className="flex flex-col gap-1">{Object.entries(T.spacing).filter(([k]) => +k > 0).map(([k, v]) => <div key={k} className="flex items-center gap-2 text-[12px]"><span className="w-14 font-mono text-[var(--oxy-text-muted)]">{k} · {v}px</span><span className="h-3 rounded-sm bg-[#8098F9]" style={{ width: v }} /></div>)}</div></Sub>
            <Sub t="Radius"><div className="flex flex-wrap gap-3">{Object.entries(T.radius).map(([k, v]) => <div key={k} className="flex flex-col items-center gap-1"><span className="h-14 w-14 border-2 border-[var(--oxy-action-bg)] bg-[var(--oxy-surface)]" style={{ borderRadius: Math.min(v, 28) }} /><span className="font-mono text-[12px]">{k} {v}</span></div>)}</div></Sub>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Sub t="Elevation"><div className="flex flex-wrap gap-4">{Object.entries(T.elevation).map(([k, v]) => <div key={k} className="flex h-16 w-24 items-center justify-center rounded-lg bg-[var(--oxy-surface)] text-[13px] font-medium" style={{ boxShadow: v }}>{k}</div>)}</div></Sub>
            <Sub t="Motion, z-index, breakpoints"><div className="font-mono text-[12px] leading-5 text-[var(--oxy-text-secondary)]">
              <p>duration: {Object.entries(T.motion.duration).map(([k, v]) => `${k} ${v}`).join(" · ")}</p><p>easing: standard {T.motion.easing.standard}</p>
              <p>z: {Object.entries(T.zIndex).map(([k, v]) => `${k} ${v}`).join(" · ")}</p><p>breakpoints: {Object.entries(T.breakpoints).map(([k, v]) => `${k} ${v}`).join(" · ")}</p></div></Sub>
          </div>
        </Section>

        <Section id="Status" title="2. Recruitment status system" lead="Each state has one colour, one icon and one label, everywhere. Colour is never the only signal. Contrast is computed live from the token values.">
          {([["Pipeline stages", T.pipelineStages], ["Requisition, opening and offer status", T.documentStatuses], ["SLA / TAT", T.slaStatuses]] as const).map(([title, set]) => (
            <Sub key={title} t={title}><Card padded={false}><ul className="divide-y divide-[var(--oxy-border)]">{Object.values(set).map((d) => { const t = T.toneStyles[d.tone]; const r = ratio(t.fg, t.bg); return (
              <li key={d.label} className="flex items-center justify-between gap-3 px-4 py-2"><StatusPill def={d} /><span className="font-mono text-[12px] text-[var(--oxy-text-muted)]">{t.fg} on {t.bg} · {r.toFixed(2)}:1 · <span className={r >= 4.5 ? "text-[#067647]" : "text-[#A0212C]"}>{r >= 4.5 ? "AA pass" : "AA FAIL"}</span></span></li>); })}</ul></Card></Sub>))}
        </Section>

        <Section id="Buttons" title="3. Buttons" lead="Primary, secondary, ghost, danger, icon, split and group. States are forced side by side so they can be compared.">
          {(["primary", "secondary", "ghost", "danger"] as const).map((v) => (
            <Sub key={v} t={v}><div className="flex flex-wrap items-center gap-3">
              <Button variant={v}>Default</Button><Button variant={v} forceState="hover">Hover</Button><Button variant={v} forceState="active">Active</Button><Button variant={v} forceState="focus">Focus</Button>
              <Button variant={v} loading>Loading</Button><Button variant={v} disabled>Disabled</Button><Button variant={v} icon={<Plus className="h-4 w-4" />}>With icon</Button><Button variant={v} size="sm">Small</Button></div></Sub>))}
          <Sub t="Icon, split, group"><div className="flex flex-wrap items-center gap-4"><IconButton label="Search"><Search className="h-5 w-5" /></IconButton><IconButton label="Notifications"><Bell className="h-5 w-5" /></IconButton><IconButton label="Disabled" disabled><PanelLeft className="h-5 w-5" /></IconButton>
            <SplitButton label="Share" items={["Copy link", "Email to hiring manager", "Post to job boards"]} onPick={(i) => toast.success(i)} onMain={() => toast.success("Link copied")} />
            <ButtonGroup label="Range" items={["Day", "Week", "Month"]} value={grp} onChange={setGrp} /></div></Sub>
        </Section>

        <Section id="Inputs" title="4. Inputs" lead="Default, focus (click in), error, disabled. Labels are always visible. Touch height is 40 px, 44 px on mobile via size lg.">
          <div className="grid gap-4 md:grid-cols-3">
            <Field label="Candidate name" required hint="As on the resume">{(id, d) => <TextInput id={id} aria-describedby={d} defaultValue="Priya Nair" />}</Field>
            <Field label="Email" error="Enter a valid email address" required>{(id, d) => <TextInput id={id} aria-describedby={d} invalid defaultValue="priya.nair@" />}</Field>
            <Field label="Employee ID" hint="Assigned after joining">{(id) => <TextInput id={id} disabled defaultValue="Not assigned" />}</Field>
            <Field label="Phone">{(id) => <PhoneInput id={id} value={ph} onChange={setPh} />}</Field>
            <Field label="Annual CTC" hint="Shown in lakhs and crores">{(id) => <CurrencyInput id={id} value={ctc} onChange={setCtc} />}</Field>
            <Field label="Date of joining">{(id) => <DateInput id={id} defaultValue="2027-01-05" />}</Field>
            <Field label="Department">{(id) => <Select id={id} options={["Credit Risk", "Collections", "Technology", "Operations"]} />}</Field>
            <Field label="Locations (multi-select)">{() => <MultiSelect options={["Mumbai", "Pune", "Bengaluru", "Hyderabad", "Chennai"]} value={ms} onChange={setMs} />}</Field>
            <Field label="Hiring manager (search)" hint="Type to search employees">{() => <AsyncSearchSelect source={["Kavita Deshmukh", "Rahul Joshi", "Meera Pillai", "Sandeep Bhatia", "Ananya Rao"]} value={as} onChange={setAs} placeholder="Search by name" />}</Field>
          </div>
          <div className="grid gap-4 md:grid-cols-2"><Field label="Comments">{(id) => <TextArea id={id} placeholder="Add context for the next person" />}</Field><Field label="Job description (rich text)">{() => <RichText defaultValue="Own portfolio risk models across retail lending." />}</Field></div>
          <div className="grid gap-4 md:grid-cols-3"><FileDrop /><FileDrop state="uploading" /><FileDrop state="error" /></div>
        </Section>

        <Section id="Selection" title="5. Selection controls">
          <div className="flex flex-wrap items-center gap-8">
            <div className="flex flex-col gap-2"><Checkbox checked={chk} onChange={setChk} label="Send calendar invite" /><Checkbox checked={false} onChange={() => {}} label="Unchecked" /><Checkbox checked={false} indeterminate onChange={() => {}} label="Some selected" /><Checkbox checked disabled onChange={() => {}} label="Disabled" /></div>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Mode">{[["a", "In person"], ["b", "Video call"], ["c", "Phone"]].map(([k, l]) => <Radio key={k} name="mode" checked={rad === k} onChange={() => setRad(k)} label={l} />)}</div>
            <div className="flex flex-col gap-2"><Switch checked={sw} onChange={setSw} label="Notify hiring manager" /><Switch checked={false} onChange={() => {}} label="Off" /><Switch checked disabled onChange={() => {}} label="Disabled" /></div>
            <Segmented label="View" options={["Table", "Board", "Calendar"]} value={seg} onChange={setSeg} />
          </div>
        </Section>

        <Section id="Navigation" title="6. Navigation">
          <Breadcrumbs items={[{ label: "Recruitment" }, { label: "Job Openings" }, { label: "Senior Credit Risk Analyst" }]} />
          <Tabs value={tab} onChange={setTab} tabs={[{ key: "all", label: "All", count: 60 }, { key: "my", label: "My requests", count: 8 }, { key: "pend", label: "Pending my approval", count: 3 }]} />
          <Pagination page={page} pages={5} onChange={setPage} total="Showing 21–40 of 94 candidates" />
          <Stepper steps={["Position", "Job description", "Budget", "Hiring team", "Review"]} current={2} />
          <ProgressBar value={60} label="Resume parsing" />
        </Section>

        <Section id="Feedback" title="7. Feedback and states">
          <div className="grid gap-3 md:grid-cols-2"><Alert tone="info" title="Interview scheduled">Calendar invite sent to 3 panelists.</Alert><Alert tone="success" title="Offer accepted">Sneha Kulkarni accepted on 10 Dec 2026.</Alert>
            <Alert tone="warning" title="Budget check">This CTC is 12% above the approved band for Grade M3.</Alert><Alert tone="danger" title="Could not send email" action={<Button size="sm" variant="secondary">Try again</Button>}>The mail server did not respond.</Alert></div>
          <Banner tone="warning" action={<Button size="sm" variant="secondary">Review profiles</Button>}>Duplicate candidate found: Rohan Mehta matches HR-APP-2026-00122.</Banner>
          <Banner tone="danger">Rehire check flagged: Imran Sheikh left in Mar 2025 and is marked do-not-rehire.</Banner>
          <div className="flex flex-wrap gap-3"><ToastCard tone="success" text="Priya moved to Shortlisted" onUndo={() => {}} /><ToastCard tone="danger" text="Could not save feedback" />
            <Button variant="secondary" onClick={() => toast.success("Candidate moved to Interview round 1")}>Fire a real toast</Button></div>
          <div className="grid gap-4 md:grid-cols-3">
            <Sub t="Empty"><EmptyState title="No candidates yet" why="Candidates appear here once someone applies or you upload resumes." action={<Button icon={<Plus className="h-4 w-4" />}>Upload resumes</Button>} /></Sub>
            <Sub t="Loading (skeleton)"><Card><div className="flex flex-col gap-3"><div className="flex items-center gap-3"><Skeleton className="h-8 w-8 !rounded-full" /><Skeleton className="h-4 w-40" /></div><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-3/4" /><Skeleton className="h-24 w-full" /></div></Card></Sub>
            <Sub t="Error"><ErrorState onRetry={() => toast("Retrying…")} /></Sub>
          </div>
          <Sub t="Permission denied"><ErrorState denied /></Sub>
        </Section>

        <Section id="Data" title="8. Data display">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><KpiTile label="Open positions" value="42" trend={{ dir: "up", text: "6 vs last month" }} spark={[22, 28, 25, 31, 36, 42]} /><KpiTile label="Candidates in pipeline" value="1,026" trend={{ dir: "up", text: "8.2%" }} spark={[800, 850, 910, 940, 990, 1026]} />
            <KpiTile label="Avg. time to hire" value="34 days" trend={{ dir: "up", text: "3 days slower", good: false }} spark={[28, 29, 31, 30, 33, 34]} /><KpiTile label="Offers accepted" value="71%" trend={{ dir: "down", text: "2 pts", good: false }} spark={[78, 75, 74, 73, 72, 71]} /></div>
          <div className="grid gap-4 lg:grid-cols-3">
            <Card title="Hiring funnel" className="lg:col-span-2"><FunnelChart stages={[{ label: "Applied", count: 412 }, { label: "Screening", count: 268 }, { label: "Shortlisted", count: 131 }, { label: "Interview", count: 74 }, { label: "Offer", count: 29 }, { label: "Joined", count: 21 }]} /></Card>
            <Card title="Source of hire"><DonutChart data={[{ label: "Referral", value: 38, color: "#444CE7" }, { label: "Job board", value: 27, color: "#7A5AF8" }, { label: "Careers page", value: 22, color: "#0284C7" }, { label: "Agency", value: 13, color: "#8A5F0E" }]} /></Card>
          </div>
          <div className="grid gap-4 md:grid-cols-2"><Card title="Open positions by age"><BarChart data={[{ label: "0-30", value: 18 }, { label: "31-60", value: 13 }, { label: "61-90", value: 7 }, { label: ">90", value: 4, tone: "#A0212C" }]} /></Card>
            <Card title="Avatars, chips, tooltip, popover"><div className="flex flex-wrap items-center gap-4"><Avatar name="Priya Nair" /><Avatar name="Rohan Mehta" size={40} /><AvatarGroup names={["Kavita Deshmukh", "Rahul Joshi", "Meera Pillai", "Sandeep Bhatia", "Ananya Rao"]} />
              <Tooltip text="Interview feedback is due"><span tabIndex={0} className="rounded px-2 py-1 text-[13px] font-medium text-[var(--oxy-text-brand)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]">Hover or focus me</span></Tooltip>
              <Popover trigger="Popover"><p className="font-semibold text-[var(--oxy-text-primary)]">Aarav V. S.</p><p className="text-[13px]">8 yrs · HDFC Bank · Mumbai</p></Popover><Sparkline data={[3, 5, 4, 8, 7, 11]} /></div></Card></div>
        </Section>

        <Section id="Table" title="9. Data table" lead="Sticky header, sort, column picker, row selection with bulk bar, hover actions, density toggle. Resize below 768 px to see rows collapse into cards.">
          <FilterBar chips={chips} onRemove={(c) => setChips(chips.filter((x) => x !== c))} onClear={() => setChips([])}><TextInput leading={<Search className="h-4 w-4" />} placeholder="Search candidates" className="!w-64" aria-label="Search candidates" /><Segmented label="Density" options={["Comfortable", "Compact"]} value={density} onChange={(v) => setDensity(v as typeof density)} /></FilterBar>
          <DataTable<R> rows={rows} density={density} selectable mobileTitle={(r) => r.applicant_name} onRowClick={() => setDrawer(true)}
            bulkActions={[{ label: "Move stage", onClick: (i) => toast.success(`${i.length} candidates moved`) }, { label: "Reject", onClick: () => setReason(true) }]}
            columns={[
              { key: "n", header: "Candidate", sortValue: (r) => r.applicant_name, width: "28%", render: (r) => <span className="flex items-center gap-2"><Avatar name={r.applicant_name} size={28} /><span className="max-w-[220px] truncate font-medium text-[var(--oxy-text-primary)]" title={r.applicant_name}>{r.applicant_name}</span></span> },
              { key: "c", header: "Current company", sortValue: (r) => r.current_company, render: (r) => r.current_company },
              { key: "e", header: "Exp.", sortValue: (r) => r.total_experience_years, render: (r) => `${r.total_experience_years} yrs` },
              { key: "s", header: "Stage", sortValue: (r) => r.status, render: (r) => <StatusPill size="sm" def={T.pipelineStages[r.status]} /> },
              { key: "d", header: "Days in stage", sortValue: (r) => r.days_in_stage, render: (r) => <span className={cx("tabular-nums", r.days_in_stage > 14 && "font-semibold text-[#A0212C]")}>{r.days_in_stage}{r.days_in_stage > 14 && " · overdue"}</span> },
              { key: "f", header: "Flags", hideOnMobile: false, render: (r) => <span className="flex gap-1">{r.flags.length ? r.flags.map((f) => <Chip key={f}>{f}</Chip>) : <span className="text-[var(--oxy-text-muted)]">None</span>}{!r.resume_attachment && <Chip>No resume</Chip>}</span> },
            ]} />
        </Section>

        <Section id="Kanban" title="10. Kanban board" lead="Drag a card to another column. On a phone, use the arrow buttons. Cards older than 14 days show an overdue marker.">
          <Kanban columns={[{ key: "Screening", label: "Screening", wip: 3 }, { key: "Shortlisted", label: "Shortlisted" }, { key: "Interview", label: "Interview" }, { key: "Offer", label: "Offer" }]} cards={cards} onMove={move} />
        </Section>

        <Section id="Overlays" title="11. Overlays and menus">
          <div className="flex flex-wrap gap-3"><Button variant="secondary" onClick={() => setDrawer(true)}>Quick-view drawer</Button><Button variant="secondary" onClick={() => setModal(true)}>Modal</Button><Button variant="secondary" onClick={() => setConfirm(true)}>Confirmation</Button><Button variant="danger" onClick={() => setReason(true)}>Reject with reason</Button>
            <div className="relative"><Menu items={["Move stage", "Schedule interview", "Put on hold", "Reject"]} danger={["Reject"]} className="!static" onPick={(i) => toast(i)} /></div></div>
          <Drawer open={drawer} title="Priya Nair" onClose={() => setDrawer(false)}><div className="flex flex-col gap-3"><div className="flex items-center gap-3"><Avatar name="Priya Nair" size={48} /><div><p className="font-semibold text-[var(--oxy-text-primary)]">Priya Nair</p><p>Bajaj Finance · 6 yrs · Pune</p></div></div><StatusPill def={T.pipelineStages.Shortlisted} /><Button onClick={() => { setDrawer(false); toast.success("Opened full profile"); }}>Open full profile</Button></div></Drawer>
          <Modal open={modal} title="Schedule interview" onClose={() => setModal(false)} footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cancel</Button><Button onClick={() => { setModal(false); toast.success("Interview scheduled"); }}>Schedule</Button></>}>
            <div className="flex flex-col gap-3"><Field label="Round">{(id) => <Select id={id} options={["Round 1: Technical", "Round 2: Hiring manager"]} />}</Field><Field label="Date">{(id) => <DateInput id={id} />}</Field></div></Modal>
          <ConfirmDialog open={confirm} title="Withdraw this offer?" body="Sneha Kulkarni will be told the offer is withdrawn. This can't be undone." confirmLabel="Withdraw offer" danger onClose={() => setConfirm(false)} onConfirm={() => { setConfirm(false); toast.success("Offer withdrawn"); }} />
          <ReasonDialog open={reason} title="Reject candidate" reasons={["Skills mismatch", "Salary expectation too high", "Notice period too long", "Failed interview", "Candidate not interested"]} confirmLabel="Reject candidate" danger onClose={() => setReason(false)} onConfirm={(r) => { setReason(false); toast.success(`Rejected: ${r}`); }} />
        </Section>

        <Section id="Activity" title="12. Activity, notes and mentions">
          <div className="grid gap-4 md:grid-cols-2"><Card title="Activity timeline"><Timeline items={[{ who: "Kavita Deshmukh", what: "moved Priya Nair to Shortlisted", when: "10 Dec 2026, 04:12 pm" }, { who: "System", what: "flagged a possible duplicate", when: "09 Dec 2026, 11:30 am" }, { who: "Rahul Joshi", what: "scheduled Interview round 1", when: "08 Dec 2026, 09:05 am" }]} /></Card>
            <Card title="Notes"><Comments items={comments} people={["Rahul Joshi", "Meera Pillai", "Sandeep Bhatia"]} onAdd={(t) => setComments([...comments, { who: "You", text: t, when: "Just now" }])} /></Card></div>
        </Section>

        <Section id="Layout" title="13. Layout patterns" lead="The shell (sidebar, header) is the real ESS shell around this page. These show the page patterns used by every screen.">
          <div className="grid gap-4 lg:grid-cols-3">
            <Sub t="Page header"><Card><div className="flex flex-col gap-3"><Breadcrumbs items={[{ label: "Recruitment" }, { label: "Job Openings" }]} /><div className="flex items-center justify-between gap-2"><div><h3 className="text-[24px] font-bold leading-8 text-[var(--oxy-text-primary)]">Job Openings <span className="text-[16px] font-medium text-[var(--oxy-text-muted)]">15</span></h3><p>Where each role stands today</p></div><div className="flex gap-2"><Button variant="secondary" size="sm">Export</Button><Button size="sm" icon={<Plus className="h-4 w-4" />}>New opening</Button></div></div></div></Card></Sub>
            <Sub t="List page"><Card padded={false}><div className="flex flex-col gap-2 p-3"><Skeleton className="h-8 w-full" /><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-full" /><Skeleton className="h-6 w-2/3" /></div><p className="border-t border-[var(--oxy-border)] px-3 py-2 text-[12px] text-[var(--oxy-text-muted)]">Title row · filter bar · saved views · table · pagination</p></Card></Sub>
            <Sub t="Detail page"><Card padded={false}><div className="grid grid-cols-3 gap-2 p-3"><Skeleton className="col-span-2 h-24" /><Skeleton className="h-24" /></div><p className="border-t border-[var(--oxy-border)] px-3 py-2 text-[12px] text-[var(--oxy-text-muted)]">Header · tabs · main (2/3) · context panel (1/3)</p></Card></Sub>
          </div>
          <Sub t="Dashboard grid (12 columns, 16 px gap)"><div className="grid grid-cols-12 gap-3">{[["Needs your action", 12], ["KPI", 3], ["KPI", 3], ["KPI", 3], ["KPI", 3], ["Funnel", 8], ["Source mix", 4], ["Ageing & SLA", 6], ["Recruiter workload", 6]].map(([l, c], i) => <div key={i} style={{ gridColumn: `span ${c}` }} className="flex h-14 items-center justify-center rounded-md border border-dashed border-[var(--oxy-border-strong)] bg-[var(--oxy-surface)] text-[13px]">{l}</div>)}</div></Sub>
          <div className="flex flex-wrap gap-4 text-[var(--oxy-text-muted)]"><span className="inline-flex items-center gap-1"><Briefcase className="h-4 w-4" />Sidebar: Recruitment › Dashboard · Requisitions · Job Openings · Candidates · Interviews · Offers · Approvals · Referrals · Internal Jobs</span><span className="inline-flex items-center gap-1"><Users className="h-4 w-4" />Sub-items are hidden by role.</span></div>
        </Section>

        <Section id="Writing" title="14. Writing style">
          <div className="grid gap-3 md:grid-cols-3">{[["Sentence case", "Move to interview", "Move To Interview"], ["Indian dates", "10 Dec 2026", "12/10/2026"], ["INR in lakhs", "₹24,50,000 (24.5 lakh)", "INR 2450000.00"]].map(([t, good, bad]) => <Card key={t} title={t}><p className="text-[#067647]">✓ {good}</p><p className="text-[#A0212C]">✗ {bad}</p></Card>)}</div>
        </Section>
      </div>
    </OxygenRoot>
  );
};
export default StyleGuide;
