import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Download, Search, Upload } from "lucide-react";
import { Alert, Avatar, Button, Card, Checkbox, Chip, Column, Comments, DataTable, Drawer, EmptyState, FileDrop, FilterBar, Kanban, KCard, Modal, Pagination, ProgressBar, ReasonDialog, Segmented, Select, Tabs, TextInput, Timeline, cx } from "../oxygen/ui";
import { Applicant, BASE, BackLink, Kv, Pill, PageHeader, PIPE_STAGES, StateGate, fdate, lakh, useMock, useView } from "../common";
import appsRaw from "../mock/jobApplicants.json";
import profiles from "../mock/candidateProfiles.json";
import ivs from "../mock/interviews.json";
import fbs from "../mock/interviewFeedback.json";
import bgv from "../mock/bgvCases.json";
import people from "../mock/people.json";

type A = Applicant & { id: string };
const apps = appsRaw as Applicant[];
const flagsOf = (a: { flags: string[]; resume_attachment: string | null }) => [...a.flags, ...(a.resume_attachment ? [] : ["No resume"])];
const FlagChips: React.FC<{ a: A }> = ({ a }) => { const f = flagsOf(a); return <span className="flex flex-wrap gap-1">{f.length ? f.map((x) => <Chip key={x}>{x}</Chip>) : <span className="text-[var(--oxy-text-muted)]">None</span>}</span>; };

export const CandidatesList: React.FC = () => {
  const nav = useNavigate();
  const [view, setView] = useView();
  const [rows, setRows] = useMock<A[]>("cands", apps.map((a) => ({ id: a.name, ...a })));
  const [mode, setMode] = useState("Table"); const [q, setQ] = useState(""); const [stage, setStage] = useState("All stages"); const [opening, setOpening] = useState("All openings");
  const [density, setDensity] = useState<"Comfortable" | "Compact">("Comfortable"); const [page, setPage] = useState(1);
  const [drawer, setDrawer] = useState<A | null>(null); const [reject, setReject] = useState<{ ids: string[]; hold?: boolean } | null>(null); const [moveIds, setMoveIds] = useState<string[] | null>(null); const [moveTo, setMoveTo] = useState("Screening"); const [upload, setUpload] = useState(false);
  const f = rows.filter((a) => (stage === "All stages" || a.status === stage) && (opening === "All openings" || a.job_opening_title === opening) && a.applicant_name.toLowerCase().includes(q.toLowerCase()));
  const per = 15; const pages = Math.max(1, Math.ceil(f.length / per)); const pr = f.slice((page - 1) * per, page * per);
  const setStatus = (ids: string[], s: string, patch: Partial<A> = {}) => setRows((p) => p.map((a) => (ids.includes(a.id) ? { ...a, status: s, days_in_stage: 0, ...patch } : a)));
  const chips = [...(stage !== "All stages" ? [stage] : []), ...(opening !== "All openings" ? [opening] : [])];
  const cols: Column<A>[] = [
    { key: "n", header: "Candidate", width: "26%", sortValue: (r) => r.applicant_name, render: (r) => <span className="flex items-center gap-2"><Avatar name={r.applicant_name} size={28} /><span className="max-w-[220px] truncate font-medium text-[var(--oxy-text-primary)]" title={r.applicant_name}>{r.applicant_name}</span></span> },
    { key: "j", header: "Applied for", sortValue: (r) => r.job_opening_title, render: (r) => <span className="block max-w-[200px] truncate">{r.job_opening_title}</span> },
    { key: "c", header: "Current company", sortValue: (r) => r.current_company, render: (r) => r.current_company },
    { key: "e", header: "Exp.", sortValue: (r) => r.total_experience_years, render: (r) => `${r.total_experience_years} yrs` },
    { key: "s", header: "Stage", sortValue: (r) => r.status, render: (r) => <Pill s={r.status} /> },
    { key: "d", header: "Days in stage", sortValue: (r) => r.days_in_stage, render: (r) => <span className={cx("tabular-nums", r.days_in_stage > 14 && "font-semibold text-[#A0212C]")}>{r.days_in_stage}{r.days_in_stage > 14 && " · overdue"}</span> },
    { key: "f", header: "Flags", render: (r) => <FlagChips a={r} /> },
  ];
  const cards: Record<string, KCard[]> = Object.fromEntries(PIPE_STAGES.slice(0, 9).map((s) => [s, f.filter((a) => a.status === s).map((a) => ({ id: a.id, title: a.applicant_name, sub: `${a.job_opening_title}`, days: a.days_in_stage, flags: a.flags.filter((x) => ["Duplicate", "Rehire", "Referral"].includes(x)) as KCard["flags"] }))]));
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Candidates" }]} title="Candidates" count={f.length} lead="Every applicant across your openings"
        actions={<><Button variant="secondary" icon={<Upload className="h-4 w-4" />} onClick={() => setUpload(true)}>Upload resumes</Button><Button variant="secondary" icon={<Download className="h-4 w-4" />} onClick={() => toast("Export started (dummy)")}>Export</Button></>} />
      <StateGate state={view} onState={setView} empty={{ title: "No candidates yet", why: "Candidates appear here once someone applies or you upload resumes.", action: <Button onClick={() => setUpload(true)}>Upload resumes</Button> }} rowsHint={8}>
        <FilterBar chips={chips} onRemove={(c) => { if (c === stage) setStage("All stages"); else setOpening("All openings"); setPage(1); }} onClear={() => { setStage("All stages"); setOpening("All openings"); setPage(1); }}>
          <TextInput leading={<Search className="h-4 w-4" />} placeholder="Search candidates" aria-label="Search candidates" className="!w-60" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          <Select aria-label="Stage" className="!w-48" options={["All stages", ...PIPE_STAGES]} value={stage} onChange={(e) => { setStage(e.target.value); setPage(1); }} />
          <Select aria-label="Opening" className="!w-56" options={["All openings", ...Array.from(new Set(apps.map((a) => a.job_opening_title)))]} value={opening} onChange={(e) => { setOpening(e.target.value); setPage(1); }} />
          <Segmented label="View" options={["Table", "Board"]} value={mode} onChange={setMode} />
          {mode === "Table" && <Segmented label="Density" options={["Comfortable", "Compact"]} value={density} onChange={(v) => setDensity(v as typeof density)} />}
        </FilterBar>
        {f.length === 0 ? <EmptyState title="No candidates match" why="Try removing a filter or searching a different name." action={<Button variant="secondary" onClick={() => { setQ(""); setStage("All stages"); setOpening("All openings"); }}>Clear filters</Button>} />
          : mode === "Table" ? (<><DataTable<A> rows={pr} columns={cols} density={density} selectable mobileTitle={(r) => r.applicant_name} onRowClick={setDrawer}
              bulkActions={[{ label: "Move stage", onClick: (ids) => setMoveIds(ids) }, { label: "Schedule interview", onClick: () => nav(`${BASE}/interviews`) }, { label: "Put on hold", onClick: (ids) => setReject({ ids, hold: true }) }, { label: "Reject", onClick: (ids) => setReject({ ids }) }]} />
              <Pagination page={page} pages={pages} onChange={setPage} total={`Showing ${(page - 1) * per + 1} to ${Math.min(page * per, f.length)} of ${f.length}`} /></>)
          : <Kanban columns={PIPE_STAGES.slice(0, 9).map((s) => ({ key: s, label: s }))} cards={cards} onMove={(id, _from, to) => { setStatus([id], to); toast.success(`Moved to ${to}`); }} />}
      </StateGate>

      <Drawer open={!!drawer} title={drawer?.applicant_name ?? ""} onClose={() => setDrawer(null)}>
        {drawer && <div className="flex flex-col gap-4"><div className="flex items-center gap-2"><Pill s={drawer.status} size="md" /><span className="text-[13px] text-[var(--oxy-text-muted)]">{drawer.days_in_stage} days in stage</span></div>
          <dl className="grid grid-cols-2 gap-4"><Kv k="Applied for">{drawer.job_opening_title}</Kv><Kv k="Source">{drawer.source}</Kv><Kv k="Current company">{drawer.current_company}</Kv><Kv k="Experience">{drawer.total_experience_years} yrs</Kv><Kv k="Current CTC">{lakh(drawer.current_ctc_lakhs)}</Kv><Kv k="Expected CTC">{lakh(drawer.expected_ctc_lakhs)}</Kv><Kv k="Notice period">{drawer.notice_period_days} days</Kv><Kv k="Location">{drawer.location}</Kv></dl>
          <Kv k="Flags"><FlagChips a={drawer} /></Kv>
          <Kv k="Resume">{drawer.resume_attachment ? <button className="text-[var(--oxy-text-link)] hover:underline" onClick={() => toast("Resume preview opens here (dummy)")}>{drawer.resume_attachment}</button> : <span className="text-[#8A5F0E]">No resume uploaded</span>}</Kv>
          <div className="flex flex-wrap gap-2"><Button onClick={() => { nav(`${BASE}/candidates/${drawer.name}`); }}>Open full profile</Button><Button variant="secondary" onClick={() => { setMoveIds([drawer.id]); setDrawer(null); }}>Move stage</Button><Button variant="secondary" onClick={() => { setReject({ ids: [drawer.id] }); setDrawer(null); }}>Reject</Button></div></div>}
      </Drawer>
      <Modal open={!!moveIds} title={`Move ${moveIds?.length ?? 0} candidate${(moveIds?.length ?? 0) > 1 ? "s" : ""}`} onClose={() => setMoveIds(null)} footer={<><Button variant="secondary" onClick={() => setMoveIds(null)}>Cancel</Button><Button onClick={() => { setStatus(moveIds!, moveTo); toast.success(`${moveIds!.length} moved to ${moveTo}`); setMoveIds(null); }}>Move</Button></>}>
        <Select aria-label="New stage" options={PIPE_STAGES.filter((s) => !["Rejected", "On hold", "Withdrawn"].includes(s))} value={moveTo} onChange={(e) => setMoveTo(e.target.value)} /></Modal>
      <ReasonDialog open={!!reject} title={reject?.hold ? "Put on hold" : "Reject candidate"} reasons={reject?.hold ? ["Candidate requested time", "Budget on hold", "Waiting for other candidates"] : people.rejectionReasons} confirmLabel={reject?.hold ? "Put on hold" : "Reject"} danger={!reject?.hold} onClose={() => setReject(null)}
        onConfirm={(reason) => { setStatus(reject!.ids, reject!.hold ? "On hold" : "Rejected", reject!.hold ? { hold_reason: reason } : { rejection_reason: reason }); toast.success(`${reject!.ids.length} ${reject!.hold ? "put on hold" : "rejected"}: ${reason}`); setReject(null); }} />
      <Modal open={upload} title="Upload resumes" onClose={() => setUpload(false)} footer={<Button onClick={() => { setUpload(false); toast.success("5 resumes uploaded. Duplicate check found 1 match (dummy)"); }}>Done</Button>}>
        <div className="flex flex-col gap-3"><FileDrop /><Checkbox checked onChange={() => {}} label="Run duplicate and rehire check" /></div></Modal>
    </div>
  );
};

const PTABS = [{ key: "overview", label: "Overview" }, { key: "resume", label: "Resume" }, { key: "screening", label: "Screening" }, { key: "interviews", label: "Interviews" }, { key: "bgv", label: "BGV" }, { key: "activity", label: "Notes and activity" }];

export const CandidateProfile: React.FC = () => {
  const { id } = useParams(); const nav = useNavigate();
  const [rows, setRows] = useMock<A[]>("cands", apps.map((a) => ({ id: a.name, ...a })));
  const a = rows.find((x) => x.id === id);
  const p = profiles.find((x) => x.job_applicant === id) ?? profiles[0];
  const [tab, setTab] = useState("overview"); const [reject, setReject] = useState<null | "reject" | "hold">(null); const [move, setMove] = useState(false); const [to, setTo] = useState("Screening");
  const [notes, setNotes] = useMock("notes-" + id, p.notes); const [tl, setTl] = useMock("tl-" + id, p.timeline);
  if (!a) return <EmptyState title="Candidate not found" why="The link may be old." action={<Button onClick={() => nav(`${BASE}/candidates`)}>Back to candidates</Button>} />;
  const mine = ivs.filter((i) => i.job_applicant === a.name);
  const set = (s: string, extra: Partial<A> = {}, msg?: string) => { setRows((r) => r.map((x) => (x.id === a.id ? { ...x, status: s, days_in_stage: 0, ...extra } : x))); setTl((t) => [...t, { who: "You", what: msg ?? `moved stage to ${s}`, when: "11 Dec 2026, now" }]); toast.success(msg ?? `Moved to ${s}`); };
  const bg = bgv.find((b) => b.job_applicant === a.name);
  const other = apps.filter((x) => x.applicant_name === a.applicant_name && x.name !== a.name);
  return (
    <div className="flex flex-col gap-4">
      <BackLink to={`${BASE}/candidates`} label="All candidates" />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3"><Avatar name={a.applicant_name} size={56} /><div className="min-w-0"><h1 className="break-words text-[24px] font-bold leading-8 text-[var(--oxy-text-primary)]">{a.applicant_name}</h1><p className="text-[var(--oxy-text-muted)]">{a.job_opening_title} · {a.current_company} · {a.location}</p><div className="mt-1 flex flex-wrap items-center gap-2"><Pill s={a.status} size="md" /><FlagChips a={a} /></div></div></div>
        <div className="flex flex-wrap gap-2"><Button onClick={() => setMove(true)}>Move stage</Button><Button variant="secondary" onClick={() => { nav(`${BASE}/interviews`); toast("Pick a slot to schedule (dummy)"); }}>Schedule interview</Button><Button variant="secondary" onClick={() => setReject("hold")}>Put on hold</Button><Button variant="secondary" onClick={() => setReject("reject")}>Reject</Button></div>
      </div>
      {a.flags.includes("Duplicate") && <Alert tone="warning" title="Possible duplicate" action={<Button size="sm" variant="secondary" onClick={() => toast("Merge dialog opens here (dummy)")}>Review match</Button>}>Matches another application by phone number.</Alert>}
      {a.flags.includes("Rehire") && <Alert tone="info" title="Former employee">Left Meridian in March 2024. Rehire policy check is attached below.</Alert>}
      {a.status === "Rejected" && <Alert tone="danger" title={`Rejected: ${a.rejection_reason}`}>Candidates can be reopened from the Move stage menu.</Alert>}
      {a.status === "On hold" && <Alert tone="warning" title={`On hold: ${a.hold_reason}`}>Move stage to resume.</Alert>}
      <Tabs tabs={PTABS.map((t) => ({ ...t, count: t.key === "interviews" ? mine.length : undefined }))} value={tab} onChange={setTab} />
      {tab === "overview" && <div className="grid gap-4 lg:grid-cols-3"><Card title="Summary" className="lg:col-span-2"><p className="mb-4">{p.summary}</p><dl className="grid gap-4 sm:grid-cols-3"><Kv k="Email">{a.email_id}</Kv><Kv k="Phone">{a.phone_number}</Kv><Kv k="Source">{a.source}</Kv><Kv k="Experience">{a.total_experience_years} yrs</Kv><Kv k="Current CTC">{lakh(a.current_ctc_lakhs)}</Kv><Kv k="Expected CTC">{lakh(a.expected_ctc_lakhs)}</Kv><Kv k="Notice period">{a.notice_period_days} days</Kv><Kv k="Applied on">{fdate(a.applied_on)}</Kv><Kv k="Recruiter">{a.recruiter}</Kv></dl></Card>
        <div className="flex flex-col gap-4"><Card title="Skills"><div className="flex flex-wrap gap-1.5">{p.skills.map((s) => <Chip key={s}>{s}</Chip>)}</div></Card><Card title="Other applications">{other.length || p.other_applications.length ? <ul className="flex flex-col gap-2">{(other.length ? other.map((o) => ({ job_title: o.job_opening_title, status: o.status, applied_on: fdate(o.applied_on) })) : p.other_applications.map((o) => ({ ...o, applied_on: o.applied_on }))).map((o) => <li key={o.job_title} className="flex items-center justify-between gap-2"><span className="min-w-0 truncate">{o.job_title}</span><Pill s={o.status} /></li>)}</ul> : <p className="text-[var(--oxy-text-muted)]">No other applications.</p>}</Card></div>
        <Card title="Experience and education" className="lg:col-span-3"><div className="grid gap-4 md:grid-cols-2"><ul className="flex flex-col gap-3">{p.work_history.map((w) => <li key={w.company + w.from}><p className="font-medium text-[var(--oxy-text-primary)]">{w.title}</p><p className="text-[13px] text-[var(--oxy-text-muted)]">{w.company} · {w.from} to {w.to}</p></li>)}</ul><ul className="flex flex-col gap-3">{p.education.map((e) => <li key={e.degree}><p className="font-medium text-[var(--oxy-text-primary)]">{e.degree}</p><p className="text-[13px] text-[var(--oxy-text-muted)]">{e.institute} · {e.year}</p></li>)}</ul></div></Card></div>}
      {tab === "resume" && (a.resume_attachment ? <Card title={a.resume_attachment} action={<Button size="sm" variant="secondary" onClick={() => toast("Download started (dummy)")}>Download</Button>}><div className="mx-auto flex h-[420px] max-w-md flex-col gap-2 rounded border border-[var(--oxy-border)] bg-white p-6 text-[#1B2124]"><p className="text-[18px] font-bold">{a.applicant_name}</p><p className="text-[13px] text-[#5E6166]">{a.current_company} · {a.location}</p><div className="mt-3 h-2 w-full rounded bg-[#EAECEF]" /><div className="h-2 w-5/6 rounded bg-[#EAECEF]" /><div className="h-2 w-4/6 rounded bg-[#EAECEF]" /><p className="mt-4 text-[13px] font-semibold">Experience</p><div className="h-2 w-full rounded bg-[#EAECEF]" /><div className="h-2 w-3/4 rounded bg-[#EAECEF]" /><p className="mt-auto text-center text-[12px] text-[#5E6166]">Resume preview (placeholder)</p></div></Card>
        : <EmptyState title="No resume on file" why="This candidate applied without a resume. Ask them to upload one." action={<Button onClick={() => toast.success("Request sent to candidate (dummy)")}>Request resume</Button>} />)}
      {tab === "screening" && <Card title="Screening" action={<span className="flex items-center gap-2"><Pill s={p.screening_result === "Review" ? "Review" : "Auto-shortlisted"} />Score {p.screening_score}/100</span>}><ProgressBar label="Screening score" value={p.screening_score} /><table className="mt-4 w-full text-left"><thead><tr className="text-[12px] uppercase text-[var(--oxy-text-muted)]"><th className="py-2">Question</th><th>Answer</th><th className="text-right">Score</th></tr></thead><tbody>{p.screening_answers.map((s) => <tr key={s.question} className="border-t border-[var(--oxy-border)]"><td className="py-2.5 pr-3">{s.question}</td><td>{s.answer}</td><td className="text-right tabular-nums">{s.score}/5</td></tr>)}</tbody></table><div className="mt-4 flex justify-end gap-2"><Button variant="secondary" onClick={() => setReject("reject")}>Reject</Button><Button onClick={() => set("Shortlisted", {}, "Shortlisted from screening")}>Shortlist</Button></div></Card>}
      {tab === "interviews" && (mine.length === 0 ? <EmptyState title="No interviews yet" why="Schedule the first round to see it here." action={<Button onClick={() => nav(`${BASE}/interviews`)}>Schedule interview</Button>} /> : <Card padded={false}><ul className="divide-y divide-[var(--oxy-border)]">{mine.map((i) => { const fb = fbs.find((f) => f.interview === i.name); return <li key={i.name}><button onClick={() => nav(`${BASE}/interviews/${i.name}`)} className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left hover:bg-[var(--oxy-surface-sunken)]"><span className="min-w-0 flex-1"><span className="block font-medium text-[var(--oxy-text-primary)]">{i.interview_round}</span><span className="text-[13px] text-[var(--oxy-text-muted)]">{fdate(i.scheduled_on)} · {i.panel.join(", ")}</span></span><Pill s={i.status} /><Pill s={i.feedback_status} />{fb?.recommendation && <span className="text-[13px] font-medium">{fb.recommendation}</span>}</button></li>; })}</ul></Card>)}
      {tab === "bgv" && <Card title="Background verification" action={<span className="text-[12px] text-[var(--oxy-text-muted)]">Read only</span>}>{bg || p.bgv ? (<><div className="mb-3 flex items-center gap-2"><Pill s={(bg ?? p.bgv).status} size="md" /><span className="text-[13px] text-[var(--oxy-text-muted)]">Agency: {(bg ?? p.bgv).agency}</span></div><ul className="divide-y divide-[var(--oxy-border)]">{(bg?.checks ?? p.bgv.items.map((i) => ({ check: i.check, status: i.status === "Pending" ? "Not initiated" : i.status }))).map((c) => <li key={c.check} className="flex items-center justify-between py-2.5"><span>{c.check}</span><Pill s={c.status} /></li>)}</ul></>) : null}</Card>}
      {tab === "activity" && <div className="grid gap-4 lg:grid-cols-2"><Card title="Notes"><Comments items={notes} people={[...people.recruiters, ...people.hiringManagers]} onAdd={(t) => { setNotes((n) => [...n, { who: "You", text: t, when: "11 Dec 2026, now" }]); toast.success("Note added"); }} /></Card><Card title="Timeline"><Timeline items={tl} /></Card></div>}

      <Modal open={move} title="Move stage" onClose={() => setMove(false)} footer={<><Button variant="secondary" onClick={() => setMove(false)}>Cancel</Button><Button onClick={() => { set(to); setMove(false); }}>Move</Button></>}><Select aria-label="New stage" options={PIPE_STAGES.filter((s) => !["Rejected", "On hold", "Withdrawn"].includes(s))} value={to} onChange={(e) => setTo(e.target.value)} /></Modal>
      <ReasonDialog open={!!reject} title={reject === "hold" ? "Put on hold" : "Reject candidate"} reasons={reject === "hold" ? ["Candidate requested time", "Budget on hold", "Waiting for other candidates"] : people.rejectionReasons} confirmLabel={reject === "hold" ? "Put on hold" : "Reject"} danger={reject === "reject"} onClose={() => setReject(null)}
        onConfirm={(reason) => { set(reject === "hold" ? "On hold" : "Rejected", reject === "hold" ? { hold_reason: reason } : { rejection_reason: reason }, `${reject === "hold" ? "Put on hold" : "Rejected"}: ${reason}`); setReject(null); }} />
    </div>
  );
};
