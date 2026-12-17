import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus, Search, Star } from "lucide-react";
import { Alert, Avatar, AvatarGroup, Button, Card, Column, ConfirmDialog, DataTable, DateInput, EmptyState, Field, FilterBar, Modal, Radio, ReasonDialog, Segmented, Select, Stepper, Tabs, TextArea, TextInput, cx } from "../oxygen/ui";
import { BASE, BackLink, Kv, Pill, PageHeader, StateGate, fdate, useMock, useView } from "../common";
import ivs from "../mock/interviews.json";
import fbs from "../mock/interviewFeedback.json";
import gdsRaw from "../mock/groupDiscussions.json";
import apps from "../mock/jobApplicants.json";
import people from "../mock/people.json";

type GDScores = { communication: number; leadership: number; analysis: number } | null;
type GD = Omit<(typeof gdsRaw)[number], "candidates"> & { candidates: { job_applicant: string; applicant_name: string; scores: GDScores; remarks: string }[] };
const gds = gdsRaw as GD[];
type I = (typeof ivs)[number] & { id: string };
const SLOTS = ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"];

export const InterviewsList: React.FC = () => {
  const nav = useNavigate();
  const [view, setView] = useView();
  const [rows, setRows] = useMock<I[]>("ivs", ivs.map((i) => ({ id: i.name, ...i })));
  const [tab, setTab] = useState("today"); const [q, setQ] = useState(""); const [sched, setSched] = useState(false);
  const [cancel, setCancel] = useState<string | null>(null);
  const today = "2026-12-11";
  const f = rows.filter((i) => i.applicant_name.toLowerCase().includes(q.toLowerCase()) && (tab === "today" ? i.scheduled_on === today && i.status !== "Cancelled" : tab === "upcoming" ? i.scheduled_on > today && i.status !== "Cancelled" : tab === "past" ? i.scheduled_on < today || i.status === "Cancelled" : tab === "due" ? i.feedback_status === "Feedback due" : true));
  const cnt = (fn: (i: I) => boolean) => rows.filter(fn).length;
  const cols: Column<I>[] = [
    { key: "c", header: "Candidate", sortValue: (r) => r.applicant_name, render: (r) => <span className="flex items-center gap-2"><Avatar name={r.applicant_name} size={28} /><span><span className="block max-w-[200px] truncate font-medium text-[var(--oxy-text-primary)]">{r.applicant_name}</span><span className="text-[12px] text-[var(--oxy-text-muted)]">{r.job_title}</span></span></span> },
    { key: "r", header: "Round", render: (r) => r.interview_round },
    { key: "w", header: "When", sortValue: (r) => r.scheduled_on + r.from_time, render: (r) => <span>{fdate(r.scheduled_on)}<span className="block text-[12px] text-[var(--oxy-text-muted)]">{r.from_time} to {r.to_time} · {r.interview_type}</span></span> },
    { key: "p", header: "Panel", render: (r) => <AvatarGroup names={r.panel} /> },
    { key: "s", header: "Status", sortValue: (r) => r.status, render: (r) => <Pill s={r.status} /> },
    { key: "f", header: "Feedback", render: (r) => <Pill s={r.feedback_status} /> },
  ];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Interviews" }]} title="Interviews" count={rows.length} lead="Your schedule and feedback to give" actions={<><Button variant="secondary" onClick={() => nav(`${BASE}/interviews/group-discussions`)}>Group discussions</Button><Button icon={<Plus className="h-4 w-4" />} onClick={() => setSched(true)}>Schedule interview</Button></>} />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: "today", label: "Today", count: cnt((i) => i.scheduled_on === today && i.status !== "Cancelled") }, { key: "upcoming", label: "Upcoming", count: cnt((i) => i.scheduled_on > today && i.status !== "Cancelled") }, { key: "due", label: "Feedback due", count: cnt((i) => i.feedback_status === "Feedback due") }, { key: "past", label: "Past and cancelled" }, { key: "all", label: "All" }]} />
      <StateGate state={view} onState={setView} empty={{ title: "No interviews scheduled", why: "Schedule a round from a candidate profile or here.", action: <Button onClick={() => setSched(true)}>Schedule interview</Button> }}>
        <FilterBar chips={[]} onRemove={() => {}} onClear={() => {}}><TextInput leading={<Search className="h-4 w-4" />} aria-label="Search interviews" placeholder="Search by candidate" className="!w-64" value={q} onChange={(e) => setQ(e.target.value)} /></FilterBar>
        {f.length === 0 ? <EmptyState title="Nothing here" why={tab === "today" ? "No interviews are scheduled for today." : "No interviews match this view."} action={<Button variant="secondary" onClick={() => setTab("all")}>Show all</Button>} />
          : <DataTable<I> rows={f} columns={cols} density="Comfortable" mobileTitle={(r) => r.applicant_name} onRowClick={(r) => nav(`${BASE}/interviews/${r.name}`)} />}
      </StateGate>
      <ScheduleModal open={sched} onClose={() => setSched(false)} onDone={(c, r) => { setRows((p) => [{ ...p[0], id: "HR-INT-2026-0021", name: "HR-INT-2026-0021", applicant_name: c, interview_round: r, status: "Scheduled", feedback_status: "Not due", scheduled_on: "2026-12-14" }, ...p]); toast.success(`Interview scheduled with ${c}. Invite sent (dummy)`); setSched(false); }} />
      <ConfirmDialog open={!!cancel} title="Cancel this interview?" body="The candidate and panel get a cancellation email." confirmLabel="Cancel interview" danger onClose={() => setCancel(null)} onConfirm={() => { setRows((p) => p.map((i) => (i.id === cancel ? { ...i, status: "Cancelled", feedback_status: "Not applicable" } : i))); toast.success("Interview cancelled"); setCancel(null); }} />
    </div>
  );
};

const ScheduleModal: React.FC<{ open: boolean; onClose: () => void; onDone: (cand: string, round: string) => void; prefill?: string }> = ({ open, onClose, onDone, prefill }) => {
  const [step, setStep] = useState(0); const [cand, setCand] = useState(prefill ?? ""); const [round, setRound] = useState("Technical round 1"); const [slot, setSlot] = useState("11:00"); const [panel, setPanel] = useState<string[]>([people.interviewers[0]]); const [touched, setTouched] = useState(false);
  const names = ["", ...apps.filter((a) => ["Shortlisted", "Interview round 1", "Interview round 2"].includes(a.status)).map((a) => a.applicant_name)];
  const next = () => { setTouched(true); if (step === 0 && !cand) return; if (step === 1 && panel.length === 0) return; setTouched(false); setStep(step + 1); };
  return (
    <Modal open={open} title="Schedule interview" onClose={() => { setStep(0); onClose(); }} footer={<><Button variant="secondary" onClick={() => (step ? setStep(step - 1) : onClose())}>{step ? "Back" : "Cancel"}</Button>{step < 2 ? <Button onClick={next}>Next</Button> : <Button onClick={() => { onDone(cand, round); setStep(0); }}>Send invite</Button>}</>}>
      <div className="flex flex-col gap-4"><Stepper steps={["Candidate and round", "Panel and slot", "Review"]} current={step} />
        {step === 0 && <><Field label="Candidate" required error={touched && !cand ? "Pick a candidate" : undefined}>{(id, d) => <Select id={id} aria-describedby={d} invalid={touched && !cand} options={names} value={cand} onChange={(e) => setCand(e.target.value)} />}</Field><Field label="Round">{(id) => <Select id={id} options={["Screening call", "Technical round 1", "Technical round 2", "Managerial round", "HR round"]} value={round} onChange={(e) => setRound(e.target.value)} />}</Field></>}
        {step === 1 && <><Field label="Panel" required error={touched && panel.length === 0 ? "Pick at least one interviewer" : undefined}>{() => <div className="flex flex-wrap gap-2">{people.interviewers.map((n) => <button key={n} aria-pressed={panel.includes(n)} onClick={() => setPanel(panel.includes(n) ? panel.filter((x) => x !== n) : [...panel, n])} className={cx("inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[13px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]", panel.includes(n) ? "border-[var(--oxy-action-bg)] bg-[#EEF4FF] font-semibold text-[#3538CD]" : "border-[var(--oxy-border-strong)]")}><Avatar name={n} size={20} />{n}</button>)}</div>}</Field>
          <Field label="Date">{(id) => <DateInput id={id} defaultValue="2026-12-14" />}</Field><Field label="Slot" hint="Slots where the whole panel is free">{() => <div className="flex flex-wrap gap-2">{SLOTS.map((s, i) => <button key={s} disabled={i === 3 || i === 6} aria-pressed={slot === s} onClick={() => setSlot(s)} className={cx("h-9 rounded-md border px-3 text-[13px] disabled:cursor-not-allowed disabled:opacity-40 disabled:line-through focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]", slot === s ? "border-[var(--oxy-action-bg)] bg-[var(--oxy-action-bg)] text-white" : "border-[var(--oxy-border-strong)]")}>{s}</button>)}</div>}</Field></>}
        {step === 2 && <dl className="grid gap-3 sm:grid-cols-2"><Kv k="Candidate">{cand}</Kv><Kv k="Round">{round}</Kv><Kv k="When">14 Dec 2026, {slot}</Kv><Kv k="Panel">{panel.join(", ")}</Kv><Kv k="Invite">Calendar invite and email go to the candidate and panel.</Kv></dl>}
      </div>
    </Modal>
  );
};

export const InterviewDetail: React.FC = () => {
  const { id } = useParams(); const nav = useNavigate();
  const base = ivs.find((i) => i.name === id);
  const [status, setStatus] = useState(base?.status ?? "Scheduled"); const [resched, setResched] = useState(false); const [cancel, setCancel] = useState(false); const [slot, setSlot] = useState("15:00");
  if (!base) return <EmptyState title="Interview not found" why="The link may be old." action={<Button onClick={() => nav(`${BASE}/interviews`)}>Back to interviews</Button>} />;
  const fb = fbs.find((f) => f.interview === base.name);
  return (
    <div className="flex flex-col gap-4">
      <BackLink to={`${BASE}/interviews`} label="All interviews" />
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Interviews", to: `${BASE}/interviews` }, { label: base.name }]} title={`${base.interview_round}: ${base.applicant_name}`} lead={`${base.job_title} · ${fdate(base.scheduled_on)}, ${base.from_time} to ${base.to_time}`}
        actions={<><Pill s={status} size="md" />{status === "Scheduled" || status === "Rescheduled" ? <><Button variant="secondary" onClick={() => setResched(true)}>Reschedule</Button><Button variant="secondary" onClick={() => setCancel(true)}>Cancel</Button></> : null}<Button onClick={() => nav(`${BASE}/interviews/${base.name}/feedback`)}>{fb?.status === "Submitted" ? "View feedback" : "Give feedback"}</Button></>} />
      {status === "Rescheduled" && base.reschedule_reason && <Alert tone="warning" title="Rescheduled">{base.reschedule_reason}</Alert>}
      {status === "Cancelled" && <Alert tone="danger" title="Cancelled">{base.cancel_reason ?? "Cancelled by recruiter"}</Alert>}
      <div className="grid gap-4 lg:grid-cols-3"><Card title="Details" className="lg:col-span-2"><dl className="grid gap-4 sm:grid-cols-2"><Kv k="Candidate"><button className="text-[var(--oxy-text-link)] hover:underline" onClick={() => nav(`${BASE}/candidates/${base.job_applicant}`)}>{base.applicant_name}</button></Kv><Kv k="Opening">{base.job_title}</Kv><Kv k="Mode">{base.interview_type}</Kv><Kv k="Where">{base.location_or_link}</Kv><Kv k="Recruiter">{base.recruiter}</Kv><Kv k="Feedback"><Pill s={base.feedback_status} /></Kv></dl></Card>
        <Card title="Panel"><ul className="flex flex-col gap-3">{base.panel.map((n) => <li key={n} className="flex items-center gap-2"><Avatar name={n} /><span>{n}</span></li>)}</ul></Card></div>
      <Modal open={resched} title="Reschedule interview" onClose={() => setResched(false)} footer={<><Button variant="secondary" onClick={() => setResched(false)}>Cancel</Button><Button onClick={() => { setStatus("Rescheduled"); setResched(false); toast.success(`Rescheduled to ${slot}. Invite updated (dummy)`); }}>Reschedule</Button></>}><div className="flex flex-col gap-3"><Field label="New date">{(i) => <DateInput id={i} defaultValue="2026-12-15" />}</Field><Field label="Slot">{() => <div className="flex flex-wrap gap-2">{SLOTS.map((s) => <button key={s} aria-pressed={slot === s} onClick={() => setSlot(s)} className={cx("h-9 rounded-md border px-3 text-[13px]", slot === s ? "border-[var(--oxy-action-bg)] bg-[var(--oxy-action-bg)] text-white" : "border-[var(--oxy-border-strong)]")}>{s}</button>)}</div>}</Field></div></Modal>
      <ReasonDialog open={cancel} title="Cancel interview" reasons={["Candidate withdrew", "Position on hold", "Panelist unavailable", "Other"]} confirmLabel="Cancel interview" danger onClose={() => setCancel(false)} onConfirm={(r) => { setStatus("Cancelled"); setCancel(false); toast.success(`Interview cancelled: ${r}`); }} />
    </div>
  );
};

export const FeedbackScorecard: React.FC = () => {
  const { id } = useParams(); const nav = useNavigate();
  const base = ivs.find((i) => i.name === id)!;
  const seed = fbs.find((f) => f.interview === id) ?? { ...fbs[2], interview: base.name, applicant_name: base.applicant_name, job_title: base.job_title, interview_round: base.interview_round, interviewer: base.panel[0] };
  const [done, setDone] = useMock("fb-" + id, seed.status === "Submitted");
  const [ratings, setRatings] = useState<(number | null)[]>(seed.skill_assessment.map((s) => s.rating)); const [rec, setRec] = useState(seed.recommendation ?? ""); const [c, setC] = useState(seed.comments); const [tried, setTried] = useState(false);
  const missing = ratings.some((r) => r === null) || !rec;
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
      <BackLink to={`${BASE}/interviews/${id}`} label="Interview" />
      <div><h1 className="text-[24px] font-bold leading-8 text-[var(--oxy-text-primary)]">Feedback: {seed.applicant_name}</h1><p className="text-[var(--oxy-text-muted)]">{seed.interview_round} · {seed.job_title}</p></div>
      {seed.previous_rounds.length > 0 && <Card title="Previous rounds"><ul className="flex flex-col gap-3">{seed.previous_rounds.map((p) => <li key={p.round}><p className="font-medium text-[var(--oxy-text-primary)]">{p.round} · {p.interviewer}</p><p className="text-[13px] text-[var(--oxy-text-muted)]">{p.recommendation} · {p.rating}/5. {p.comment}</p></li>)}</ul></Card>}
      {done && <Alert tone="success" title="Feedback submitted" action={<Button size="sm" variant="secondary" onClick={() => setDone(() => false)}>Edit</Button>}>Recruiters can see it now. Recommendation: {rec}.</Alert>}
      <Card title="Rate each skill">
        <ul className="flex flex-col gap-4">{seed.skill_assessment.map((s, i) => (
          <li key={s.skill}><p className="mb-1.5 font-medium text-[var(--oxy-text-primary)]">{s.skill}</p>
            <div role="radiogroup" aria-label={s.skill} className="flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} role="radio" aria-checked={ratings[i] === n} aria-label={`${n} of 5`} disabled={done} onClick={() => setRatings(ratings.map((r, j) => (j === i ? n : r)))} className="inline-flex h-11 w-11 items-center justify-center rounded-md hover:bg-[var(--oxy-surface-sunken)] disabled:cursor-default focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]"><Star className="h-7 w-7" fill={(ratings[i] ?? 0) >= n ? "#EAAA2E" : "none"} stroke={(ratings[i] ?? 0) >= n ? "#C58F27" : "#757575"} /></button>)}</div>
            {tried && ratings[i] === null && <p className="mt-1 text-[13px] text-[#A0212C]">Rate this skill</p>}</li>))}</ul>
      </Card>
      <Card title="Recommendation"><div className="flex flex-col gap-2">{["Strong hire", "Hire", "Hire with reservations", "No hire"].map((r) => <Radio key={r} name="rec" label={r} checked={rec === r} disabled={done} onChange={() => setRec(r)} />)}</div>{tried && !rec && <p className="mt-2 text-[13px] text-[#A0212C]">Pick a recommendation</p>}</Card>
      <Card title="Comments"><TextArea aria-label="Comments" value={c} disabled={done} onChange={(e) => setC(e.target.value)} placeholder="What did you see? Give examples." /></Card>
      {!done && <div className="sticky bottom-0 flex justify-end gap-2 border-t border-[var(--oxy-border)] bg-[var(--oxy-app-bg)] py-3"><Button variant="secondary" onClick={() => toast("Draft saved")}>Save draft</Button><Button onClick={() => { setTried(true); if (missing) { toast.error("Complete all ratings and the recommendation"); return; } setDone(() => true); toast.success("Feedback submitted"); nav(`${BASE}/interviews/${id}/feedback`); }}>Submit feedback</Button></div>}
    </div>
  );
};

export const GroupDiscussions: React.FC = () => {
  const [sel, setSel] = useState(gds[0].name); const [gd, setGd] = useMock("gds", gds);
  const g = gd.find((x) => x.name === sel)!; const [mode, setMode] = useState("Evaluate"); const [group, setGroup] = useState(false);
  return (
    <div className="flex flex-col gap-4">
      <BackLink to={`${BASE}/interviews`} label="Interviews" />
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Interviews", to: `${BASE}/interviews` }, { label: "Group discussions" }]} title="Group discussions" actions={<Button onClick={() => setGroup(true)}>Group candidates</Button>} />
      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <Card padded={false}><ul className="divide-y divide-[var(--oxy-border)]">{gd.map((x) => <li key={x.name}><button aria-current={sel === x.name} onClick={() => setSel(x.name)} className={cx("w-full px-4 py-3 text-left", sel === x.name && "bg-[#EEF4FF]")}><p className="font-medium text-[var(--oxy-text-primary)]">{x.job_title}</p><p className="text-[13px] text-[var(--oxy-text-muted)]">{fdate(x.scheduled_on)} · {x.slot}</p><span className="mt-1 inline-block"><Pill s={x.status} /></span></button></li>)}</ul></Card>
        <Card title={g.topic} action={<Segmented label="Mode" options={["Details", "Evaluate"]} value={mode} onChange={setMode} />}>
          {mode === "Details" ? <dl className="grid gap-4 sm:grid-cols-2"><Kv k="Opening">{g.job_title}</Kv><Kv k="Venue">{g.venue}</Kv><Kv k="When">{fdate(g.scheduled_on)}, {g.slot}</Kv><Kv k="Interviewers">{g.interviewers.join(", ")}</Kv></dl> : g.candidates.length === 0 ? <EmptyState title="No candidates grouped" why="Group candidates to start the evaluation." /> : (
            <div className="overflow-auto"><table className="w-full text-left"><thead><tr className="text-[12px] uppercase text-[var(--oxy-text-muted)]"><th className="py-2">Candidate</th><th>Communication</th><th>Leadership</th><th>Analysis</th><th>Remarks</th></tr></thead><tbody>{g.candidates.map((c, i) => <tr key={c.job_applicant} className="border-t border-[var(--oxy-border)] align-top"><td className="py-2.5 pr-3 font-medium text-[var(--oxy-text-primary)]">{c.applicant_name}</td>{(["communication", "leadership", "analysis"] as const).map((k) => <td key={k} className="pr-2"><Select aria-label={`${k} for ${c.applicant_name}`} className="!w-20" options={["", "1", "2", "3", "4", "5"]} value={String(c.scores?.[k] ?? "")} onChange={(e) => setGd((p) => p.map((x) => (x.name === g.name ? { ...x, candidates: x.candidates.map((y, j) => (j === i ? { ...y, scores: { communication: 0, leadership: 0, analysis: 0, ...(y.scores ?? {}), [k]: Number(e.target.value) } } : y)) } : x)))} /></td>)}<td><TextInput aria-label={`Remarks for ${c.applicant_name}`} defaultValue={c.remarks} /></td></tr>)}</tbody></table>
              <div className="mt-4 flex justify-end"><Button onClick={() => { setGd((p) => p.map((x) => (x.name === g.name ? { ...x, status: "Evaluated" } : x))); toast.success("GD evaluation saved"); }}>Save evaluation</Button></div></div>)}
        </Card>
      </div>
      <Modal open={group} title="Group candidates" onClose={() => setGroup(false)} footer={<><Button variant="secondary" onClick={() => setGroup(false)}>Cancel</Button><Button onClick={() => { setGroup(false); toast.success("Group created and invites sent (dummy)"); }}>Create group</Button></>}><div className="flex flex-col gap-3"><Field label="Opening">{(i) => <Select id={i} options={["Customer Service Executive", "Collections Team Lead"]} />}</Field><Field label="Date">{(i) => <DateInput id={i} defaultValue="2026-12-16" />}</Field><Field label="Topic">{(i) => <TextInput id={i} placeholder="Discussion topic" />}</Field></div></Modal>
    </div>
  );
};
