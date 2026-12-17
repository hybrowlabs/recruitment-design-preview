import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus, Search } from "lucide-react";
import { Alert, Avatar, Button, Card, Column, ConfirmDialog, CurrencyInput, DataTable, EmptyState, Field, FileDrop, FilterBar, Kanban, KCard, Modal, MultiSelect, Pagination, Select, Segmented, SplitButton, Stepper, Switch, Tabs, TextArea, TextInput, Timeline, cx } from "../oxygen/ui";
import { BASE, BackLink, Kv, Pill, PageHeader, PIPE_STAGES, StateGate, fdate, lakh, useMock, useView } from "../common";
import opens from "../mock/jobOpenings.json";
import apps from "../mock/jobApplicants.json";
import people from "../mock/people.json";

type O = (typeof opens)[number] & { id: string };
const rows0: O[] = opens.map((o) => ({ id: o.name, ...o }));

export const OpeningsList: React.FC = () => {
  const nav = useNavigate();
  const [view, setView] = useView();
  const [rows, setRows] = useMock<O[]>("openings", rows0);
  const [q, setQ] = useState(""); const [dept, setDept] = useState("All departments"); const [st, setSt] = useState("All"); const [page, setPage] = useState(1);
  const [create, setCreate] = useState(false); const [step, setStep] = useState(0);
  const [title, setTitle] = useState(""); const [touched, setTouched] = useState(false);
  const f = rows.filter((o) => (st === "All" || o.status === st) && (dept === "All departments" || o.department === dept) && o.job_title.toLowerCase().includes(q.toLowerCase()));
  const per = 10; const pages = Math.max(1, Math.ceil(f.length / per)); const pageRows = f.slice((page - 1) * per, page * per);
  const chips = [...(dept !== "All departments" ? [dept] : []), ...(st !== "All" ? [st] : [])];
  const cols: Column<O>[] = [
    { key: "t", header: "Opening", width: "30%", sortValue: (r) => r.job_title, render: (r) => <span><span className="block font-medium text-[var(--oxy-text-primary)]">{r.job_title}</span><span className="text-[12px] text-[var(--oxy-text-muted)]">{r.name}</span></span> },
    { key: "d", header: "Department", sortValue: (r) => r.department, render: (r) => r.department },
    { key: "l", header: "Location", sortValue: (r) => r.location, render: (r) => r.location },
    { key: "s", header: "Status", sortValue: (r) => r.status, render: (r) => <Pill s={r.status} /> },
    { key: "v", header: "Vacancies", sortValue: (r) => r.planned_vacancies, render: (r) => r.planned_vacancies },
    { key: "c", header: "Candidates", sortValue: (r) => r.applicant_count, render: (r) => r.applicant_count === 0 ? <span className="text-[#8A5F0E]">None yet</span> : r.applicant_count },
    { key: "a", header: "Open for", sortValue: (r) => r.days_open, render: (r) => <span className={cx("tabular-nums", r.days_open > 90 && r.status === "Open" && "font-semibold text-[#A0212C]")}>{r.days_open} days{r.days_open > 90 && r.status === "Open" && " · over 90"}</span> },
    { key: "m", header: "Hiring manager", hideOnMobile: true, render: (r) => <span className="inline-flex items-center gap-2"><Avatar name={r.hiring_manager} size={24} />{r.hiring_manager}</span> },
  ];
  const submit = () => { setTouched(true); if (!title.trim()) return; setRows((p) => [{ ...p[0], id: "HR-OPEN-2026-0016", name: "HR-OPEN-2026-0016", job_title: title, status: "Open", applicant_count: 0, days_open: 0, posted_on: "2026-12-11" }, ...p]); setCreate(false); setStep(0); setTitle(""); setTouched(false); toast.success("Opening created (dummy)"); };
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Job openings" }]} title="Job openings" count={f.length} lead="Where each role stands today" actions={<><Button variant="secondary" onClick={() => toast("Export started (dummy)")}>Export</Button><Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreate(true)}>New opening</Button></>} />
      <StateGate state={view} onState={setView} empty={{ title: "No job openings yet", why: "Create your first opening to start collecting candidates.", action: <Button icon={<Plus className="h-4 w-4" />} onClick={() => setCreate(true)}>New opening</Button> }}>
        <FilterBar chips={chips} onRemove={(c) => { if (c === dept) setDept("All departments"); else setSt("All"); setPage(1); }} onClear={() => { setDept("All departments"); setSt("All"); setPage(1); }}>
          <TextInput leading={<Search className="h-4 w-4" />} placeholder="Search openings" aria-label="Search openings" className="!w-64" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          <Select aria-label="Department" className="!w-48" options={["All departments", "Credit & Risk", "Retail Lending", "Technology", "Collections", "Operations"]} value={dept} onChange={(e) => { setDept(e.target.value); setPage(1); }} />
          <Segmented label="Status" options={["All", "Open", "On hold", "Closed"]} value={st} onChange={(v) => { setSt(v); setPage(1); }} />
        </FilterBar>
        {f.length === 0 ? <EmptyState title="No openings match" why="Try removing a filter." action={<Button variant="secondary" onClick={() => { setQ(""); setDept("All departments"); setSt("All"); }}>Clear filters</Button>} /> : (
          <><DataTable<O> rows={pageRows} columns={cols} density="Comfortable" selectable mobileTitle={(r) => r.job_title} onRowClick={(r) => nav(`${BASE}/openings/${r.name}`)}
            bulkActions={[{ label: "Put on hold", onClick: (i) => toast.success(`${i.length} openings put on hold`) }, { label: "Close", onClick: (i) => toast.success(`${i.length} openings closed`) }]} />
            <Pagination page={page} pages={pages} onChange={setPage} total={`Showing ${(page - 1) * per + 1} to ${Math.min(page * per, f.length)} of ${f.length}`} /></>
        )}
      </StateGate>
      <Modal open={create} title="New job opening" onClose={() => setCreate(false)} footer={<><Button variant="secondary" onClick={() => (step ? setStep(step - 1) : setCreate(false))}>{step ? "Back" : "Cancel"}</Button>{step < 2 ? <Button onClick={() => { setTouched(true); if (step === 0 && !title.trim()) return; setTouched(false); setStep(step + 1); }}>Next</Button> : <Button onClick={submit}>Create opening</Button>}</>}>
        <div className="flex flex-col gap-4"><Stepper steps={["Basics", "Hiring stages", "Hiring team"]} current={step} />
          {step === 0 && <><Field label="Job title" required error={touched && !title.trim() ? "Enter a job title" : undefined}>{(id, d) => <TextInput id={id} aria-describedby={d} invalid={touched && !title.trim()} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="For example, Credit Analyst" />}</Field>
            <div className="grid gap-3 sm:grid-cols-2"><Field label="Department">{(id) => <Select id={id} options={["Credit & Risk", "Retail Lending", "Technology", "Collections", "Operations"]} />}</Field><Field label="Location">{(id) => <Select id={id} options={people.cities} />}</Field>
              <Field label="Vacancies">{(id) => <TextInput id={id} type="number" defaultValue={1} min={1} />}</Field><Field label="CTC range (per annum)">{(id) => <CurrencyInput id={id} value="1200000" onChange={() => {}} />}</Field></div></>}
          {step === 1 && <Field label="Hiring stages" hint="Candidates move through these in order">{() => <MultiSelect options={PIPE_STAGES.slice(0, 9)} value={PIPE_STAGES.slice(0, 6)} onChange={() => {}} />}</Field>}
          {step === 2 && <div className="grid gap-3 sm:grid-cols-2"><Field label="Hiring manager">{(id) => <Select id={id} options={people.hiringManagers} />}</Field><Field label="Recruiter">{(id) => <Select id={id} options={people.recruiters} />}</Field></div>}
        </div>
      </Modal>
    </div>
  );
};

const TABS = [{ key: "pipeline", label: "Pipeline" }, { key: "details", label: "Details" }, { key: "team", label: "Hiring team" }, { key: "sourcing", label: "Sourcing" }, { key: "activity", label: "Activity" }];

export const OpeningDetail: React.FC = () => {
  const { id } = useParams(); const nav = useNavigate();
  const o = opens.find((x) => x.name === id);
  const [tab, setTab] = useState("pipeline"); const [status, setStatus] = useState(o?.status ?? "Open");
  const [confirm, setConfirm] = useState<null | "Closed" | "On hold">(null); const [upload, setUpload] = useState(false);
  const [view, setView] = useState<"Board" | "List">("Board");
  const own = useMemo(() => apps.filter((a) => a.job_title === id), [id]);
  const [cards, setCards] = useMock<Record<string, KCard[]>>("pipe-" + id, {});
  const stagesShown = ["Applied", "Screening", "Shortlisted", "Interview round 1", "Interview round 2", "Pre-offer", "Offer"];
  const data = Object.keys(cards).length ? cards : Object.fromEntries(stagesShown.map((s) => [s, own.filter((a) => a.status === s).map((a) => ({ id: a.name, title: a.applicant_name, sub: `${a.current_company} · ${a.total_experience_years} yrs`, days: a.days_in_stage, flags: a.flags.filter((x) => ["Duplicate", "Rehire", "Referral"].includes(x)) as KCard["flags"] }))]));
  if (!o) return <EmptyState title="Opening not found" why="It may have been removed." action={<Button onClick={() => nav(`${BASE}/openings`)}>Back to openings</Button>} />;
  const move = (cid: string, from: string, to: string) => { const card = data[from].find((c) => c.id === cid)!; setCards(() => ({ ...data, [from]: data[from].filter((c) => c.id !== cid), [to]: [...data[to], { ...card, days: 0 }] })); toast.success(`${card.title.split(" ")[0]} moved to ${to}`); };
  return (
    <div className="flex flex-col gap-4">
      <BackLink to={`${BASE}/openings`} label="All openings" />
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Job openings", to: `${BASE}/openings` }, { label: o.job_title }]} title={o.job_title} lead={`${o.name} · ${o.department} · ${o.location}`}
        actions={<><Pill s={status} size="md" /><SplitButton label="Share" items={["Copy link", "Email to hiring manager", "Post to Naukri", "Post to LinkedIn"]} onMain={() => toast.success("Link copied")} onPick={(i) => toast.success(i)} />
          <Button variant="secondary" onClick={() => setConfirm(status === "On hold" ? "Closed" : "On hold")}>{status === "On hold" ? "Close" : "Put on hold"}</Button>{status !== "Closed" && <Button variant="secondary" onClick={() => setConfirm("Closed")}>Close opening</Button>}</>} />
      {o.days_open > 90 && status === "Open" && <Alert tone="warning" title={`Open for ${o.days_open} days`}>This opening is past the 90 day target. Review sourcing or the job description.</Alert>}
      {o.applicant_count === 0 && <Alert tone="info" title="No candidates yet" action={<Button size="sm" variant="secondary" onClick={() => setUpload(true)}>Upload resumes</Button>}>Share the opening or upload resumes to start the pipeline.</Alert>}
      <Tabs tabs={TABS.map((t) => ({ ...t, count: t.key === "pipeline" ? own.length : undefined }))} value={tab} onChange={setTab} />
      {tab === "pipeline" && (own.length === 0 ? <EmptyState title="No candidates in the pipeline" why="Candidates appear here as they apply or when you upload resumes." action={<Button onClick={() => setUpload(true)}>Upload resumes</Button>} /> : (
        <div className="flex flex-col gap-3"><div className="flex items-center justify-between"><Segmented label="View" options={["Board", "List"]} value={view} onChange={(v) => setView(v as "Board" | "List")} /><Button variant="secondary" size="sm" onClick={() => setUpload(true)}>Upload resumes</Button></div>
          {view === "Board" ? <Kanban columns={stagesShown.map((s) => ({ key: s, label: s }))} cards={data} onMove={move} /> : <Card padded={false}><ul className="divide-y divide-[var(--oxy-border)]">{own.map((a) => <li key={a.name}><button onClick={() => nav(`${BASE}/candidates/${a.name}`)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-[var(--oxy-surface-sunken)]"><Avatar name={a.applicant_name} size={28} /><span className="min-w-0 flex-1 truncate font-medium text-[var(--oxy-text-primary)]">{a.applicant_name}</span><Pill s={a.status} /></button></li>)}</ul></Card>}
          <p className="text-[13px] text-[var(--oxy-text-muted)]">Drag a card to move a candidate. Click a name in List view to open the profile.</p></div>))}
      {tab === "details" && <div className="grid gap-4 lg:grid-cols-3"><Card title="Role" className="lg:col-span-2"><dl className="grid gap-4 sm:grid-cols-2"><Kv k="Designation">{o.designation}</Kv><Kv k="Employment type">{o.employment_type}</Kv><Kv k="Vacancies">{o.planned_vacancies}</Kv><Kv k="CTC range">{lakh(o.ctc_range_lakhs[0])} to {lakh(o.ctc_range_lakhs[1])}</Kv><Kv k="Posted on">{fdate(o.posted_on)}</Kv><Kv k="Closes on">{fdate(o.closes_on)}</Kv></dl></Card>
        <Card title="Hiring stages"><ol className="flex flex-col gap-2">{["Applied", "Screening", "Shortlisted", "Interview round 1", "Interview round 2", "Pre-offer", "Offer"].map((s, i) => <li key={s} className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--oxy-surface-sunken)] text-[12px] font-semibold">{i + 1}</span>{s}</li>)}</ol><Button className="mt-3" variant="secondary" size="sm" onClick={() => toast("Stage editor opens here (dummy)")}>Edit stages</Button></Card>
        <Card title="Job description" className="lg:col-span-3"><TextArea defaultValue={`We are looking for a ${o.job_title} to join our ${o.department} team in ${o.location}. You will work with the hiring manager, ${o.hiring_manager}, and contribute to a growing lending business.`} aria-label="Job description" /><div className="mt-3 flex justify-end gap-2"><Button variant="secondary" onClick={() => toast("Changes discarded")}>Discard</Button><Button onClick={() => toast.success("Opening saved (dummy)")}>Save changes</Button></div></Card></div>}
      {tab === "team" && <Card title="Hiring team" action={<Button size="sm" variant="secondary" onClick={() => toast("Add member dialog opens here (dummy)")}>Add member</Button>}><ul className="divide-y divide-[var(--oxy-border)]">{[[o.hiring_manager, "Hiring manager"], [o.recruiter, "Recruiter"], [people.interviewers[1], "Interviewer"], [people.interviewers[6], "Interviewer"]].map(([n, r]) => <li key={n + r} className="flex items-center gap-3 py-3"><Avatar name={n} /><span className="flex-1"><span className="block font-medium text-[var(--oxy-text-primary)]">{n}</span><span className="text-[13px] text-[var(--oxy-text-muted)]">{r}</span></span><Button size="sm" variant="ghost" onClick={() => toast("Member removed (dummy)")}>Remove</Button></li>)}</ul></Card>}
      {tab === "sourcing" && <div className="grid gap-4 lg:grid-cols-2"><Card title="Job boards"><ul className="flex flex-col gap-3">{["Naukri", "LinkedIn", "Careers page", "Foundit"].map((b) => <li key={b} className="flex items-center justify-between"><span>{b}</span><Switch label={`Post to ${b}`} checked={o.job_boards.includes(b) || b === "Careers page"} onChange={(c) => toast.success(`${b} ${c ? "posting enabled" : "posting paused"}`)} /></li>)}</ul></Card>
        <Card title="Shareable link"><p className="mb-2 text-[var(--oxy-text-muted)]">Anyone with this link can view and apply.</p><div className="flex gap-2"><TextInput readOnly aria-label="Share link" value={`https://careers.meridian.example.test/jobs/${o.name}`} /><Button variant="secondary" onClick={() => toast.success("Link copied")}>Copy</Button></div></Card>
        <Card title="Attach resumes" className="lg:col-span-2"><FileDrop onFiles={(n) => toast.success(`${n.length} resumes attached`)} /></Card></div>}
      {tab === "activity" && <Card title="Activity"><Timeline items={[{ who: o.recruiter, what: "published the opening", when: fdate(o.posted_on) }, { who: o.hiring_manager, what: "approved the job description", when: fdate(o.posted_on) }, { who: "System", what: `received ${o.applicant_count} applications`, when: "11 Dec 2026" }]} /></Card>}
      <ConfirmDialog open={!!confirm} title={`${confirm === "Closed" ? "Close" : "Put on hold"} this opening?`} body={confirm === "Closed" ? "Candidates in the pipeline will be notified when you move them. You can reopen it later." : "No new candidates will be accepted while it is on hold."} confirmLabel={confirm === "Closed" ? "Close opening" : "Put on hold"} danger={confirm === "Closed"} onClose={() => setConfirm(null)} onConfirm={() => { setStatus(confirm!); toast.success(`Opening ${confirm === "Closed" ? "closed" : "put on hold"}`); setConfirm(null); }} />
      <Modal open={upload} title="Upload resumes" onClose={() => setUpload(false)} footer={<Button onClick={() => { setUpload(false); toast.success("3 resumes uploaded. Parsing (dummy)"); }}>Done</Button>}><FileDrop /></Modal>
    </div>
  );
};
