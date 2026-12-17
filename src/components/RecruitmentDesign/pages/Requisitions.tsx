import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus, Search } from "lucide-react";
import { Alert, Avatar, Button, Card, Column, CurrencyInput, DataTable, DateInput, EmptyState, Field, FilterBar, MultiSelect, ReasonDialog, Segmented, Select, Stepper, TextArea, TextInput, Timeline } from "../oxygen/ui";
import { BASE, BackLink, Kv, Pill, PageHeader, StateGate, fdate, lakh, useMock, useView } from "../common";
import reqs from "../mock/jobRequisitions.json";
import people from "../mock/people.json";

type R = (typeof reqs)[number] & { id: string };

export const RequisitionsList: React.FC = () => {
  const nav = useNavigate(); const [view, setView] = useView();
  const [rows, setRows] = useMock<R[]>("reqs", reqs.map((r) => ({ id: r.name, ...r })));
  const [st, setSt] = useState("All"); const [q, setQ] = useState("");
  const f = rows.filter((r) => (st === "All" || r.status === st) && r.designation.toLowerCase().includes(q.toLowerCase()));
  const cols: Column<R>[] = [
    { key: "d", header: "Role", sortValue: (r) => r.designation, render: (r) => <span><span className="block font-medium text-[var(--oxy-text-primary)]">{r.designation}</span><span className="text-[12px] text-[var(--oxy-text-muted)]">{r.name}</span></span> },
    { key: "p", header: "Positions", sortValue: (r) => r.no_of_positions, render: (r) => r.no_of_positions },
    { key: "l", header: "Department", render: (r) => `${r.department} · ${r.location}` },
    { key: "r", header: "Requested by", render: (r) => r.requested_by },
    { key: "s", header: "Status", sortValue: (r) => r.status, render: (r) => <Pill s={r.status} /> },
    { key: "o", header: "Opening", hideOnMobile: true, render: (r) => r.linked_opening ?? <span className="text-[var(--oxy-text-muted)]">Not linked</span> },
  ];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Requisitions" }]} title="Requisitions" count={f.length} lead="Requests to hire, from draft to approval" actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => nav(`${BASE}/requisitions/new`)}>Raise requisition</Button>} />
      <StateGate state={view} onState={setView} empty={{ title: "No requisitions yet", why: "Raise a requisition to ask for a new hire.", action: <Button onClick={() => nav(`${BASE}/requisitions/new`)}>Raise requisition</Button> }}>
        <FilterBar chips={[]} onRemove={() => {}} onClear={() => {}}><TextInput leading={<Search className="h-4 w-4" />} aria-label="Search requisitions" placeholder="Search by role" className="!w-60" value={q} onChange={(e) => setQ(e.target.value)} /><Segmented label="Status" options={["All", "Draft", "Pending approval", "Approved", "Sent back", "Rejected"]} value={st} onChange={setSt} /></FilterBar>
        {f.length === 0 ? <EmptyState title="No requisitions match" why="Try a different status." action={<Button variant="secondary" onClick={() => setSt("All")}>Show all</Button>} /> : <DataTable<R> rows={f} columns={cols} density="Comfortable" mobileTitle={(r) => r.designation} onRowClick={(r) => nav(`${BASE}/requisitions/${r.name}`)} />}
      </StateGate>
      <span hidden>{setRows.length}</span>
    </div>
  );
};

export const RaiseRequisition: React.FC = () => {
  const nav = useNavigate(); const [step, setStep] = useState(0); const [touched, setTouched] = useState(false);
  const [role, setRole] = useState(""); const [n, setN] = useState("1"); const [skills, setSkills] = useState<string[]>(["Credit analysis"]);
  const bad = touched && step === 0 && !role.trim();
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <BackLink to={`${BASE}/requisitions`} label="All requisitions" />
      <h1 className="text-[24px] font-bold leading-8 text-[var(--oxy-text-primary)]">Raise a requisition</h1>
      <Stepper steps={["Role", "Positions", "Budget and skills", "Review"]} current={step} />
      <Card>
        {step === 0 && <div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><Field label="Role" required error={bad ? "Enter the role you need to hire" : undefined}>{(id, d) => <TextInput id={id} aria-describedby={d} invalid={bad} value={role} onChange={(e) => setRole(e.target.value)} placeholder="For example, Credit Analyst" />}</Field></div>
          <Field label="Department">{(id) => <Select id={id} options={["Credit & Risk", "Retail Lending", "Technology", "Collections", "Operations", "Finance"]} />}</Field><Field label="Location">{(id) => <Select id={id} options={people.cities} />}</Field><Field label="Reason">{(id) => <Select id={id} options={["New role", "Replacement", "Expansion"]} />}</Field><Field label="Needed by">{(id) => <DateInput id={id} defaultValue="2027-01-15" />}</Field></div>}
        {step === 1 && <div className="flex flex-col gap-4"><Field label="Number of positions" hint="Each position gets its own approval line">{(id) => <TextInput id={id} type="number" min={1} max={20} value={n} onChange={(e) => setN(e.target.value)} />}</Field><ul className="flex flex-col gap-2">{Array.from({ length: Math.min(Number(n) || 1, 4) }, (_, i) => <li key={i} className="flex items-center gap-3 rounded-md border border-[var(--oxy-border)] p-3"><span className="font-medium">Position {i + 1}</span><Select aria-label={`Grade ${i + 1}`} className="!w-28" options={["G5", "G6", "G7"]} /><Select aria-label={`Reports to ${i + 1}`} className="!w-56" options={people.hiringManagers} /></li>)}</ul></div>}
        {step === 2 && <div className="grid gap-4 sm:grid-cols-2"><Field label="Budget per position (per annum)">{(id) => <CurrencyInput id={id} value="1800000" onChange={() => {}} />}</Field><Field label="Qualification">{(id) => <Select id={id} options={["Graduate, any stream", "Post graduate", "CA / CFA", "B.Tech"]} />}</Field><div className="sm:col-span-2"><Field label="Skills">{() => <MultiSelect options={["Credit analysis", "Excel", "Communication", "SQL", "Python", "Collections"]} value={skills} onChange={setSkills} />}</Field></div><div className="sm:col-span-2"><Field label="Justification">{(id) => <TextArea id={id} placeholder="Why is this hire needed?" />}</Field></div></div>}
        {step === 3 && <div className="flex flex-col gap-3"><dl className="grid gap-4 sm:grid-cols-2"><Kv k="Role">{role}</Kv><Kv k="Positions">{n}</Kv><Kv k="Skills">{skills.join(", ")}</Kv><Kv k="Approval chain">Hiring manager, then HRBP, then TA Head</Kv></dl><Alert tone="info" title="What happens next">Approvers get a task. You can track it here, and edit it if it is sent back.</Alert></div>}
      </Card>
      <div className="flex justify-between gap-2"><Button variant="secondary" onClick={() => (step ? setStep(step - 1) : nav(`${BASE}/requisitions`))}>{step ? "Back" : "Cancel"}</Button>
        <div className="flex gap-2"><Button variant="secondary" onClick={() => { toast.success("Saved as draft"); nav(`${BASE}/requisitions`); }}>Save draft</Button>{step < 3 ? <Button onClick={() => { setTouched(true); if (step === 0 && !role.trim()) return; setTouched(false); setStep(step + 1); }}>Next</Button> : <Button onClick={() => { toast.success("Requisition sent for approval (dummy)"); nav(`${BASE}/requisitions`); }}>Submit for approval</Button>}</div></div>
    </div>
  );
};

export const RequisitionDetail: React.FC = () => {
  const { id } = useParams(); const nav = useNavigate();
  const r = reqs.find((x) => x.name === id);
  const [status, setStatus] = useState(r?.status ?? "Draft"); const [dlg, setDlg] = useState<null | "reject" | "back">(null);
  if (!r) return <EmptyState title="Requisition not found" why="The link may be old." action={<Button onClick={() => nav(`${BASE}/requisitions`)}>Back</Button>} />;
  const pending = status === "Pending approval";
  return (
    <div className="flex flex-col gap-4">
      <BackLink to={`${BASE}/requisitions`} label="All requisitions" />
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Requisitions", to: `${BASE}/requisitions` }, { label: r.name }]} title={r.designation} lead={`${r.name} · ${r.department} · ${r.location}`}
        actions={<><Pill s={status} size="md" />{pending && <><Button onClick={() => { setStatus("Approved"); toast.success("Approved"); }}>Approve</Button><Button variant="secondary" onClick={() => setDlg("back")}>Send back</Button><Button variant="secondary" onClick={() => setDlg("reject")}>Reject</Button></>}{status === "Approved" && !r.linked_opening && <Button onClick={() => { nav(`${BASE}/openings`); toast.success("Opening created from requisition (dummy)"); }}>Create opening</Button>}</>} />
      {r.remarks && <Alert tone={status === "Rejected" ? "danger" : "warning"} title={r.remarks} />}
      <div className="grid gap-4 lg:grid-cols-3"><Card title="Request" className="lg:col-span-2"><dl className="grid gap-4 sm:grid-cols-3"><Kv k="Requested by">{r.requested_by}</Kv><Kv k="Requested on">{fdate(r.requested_on)}</Kv><Kv k="Needed by">{fdate(r.expected_by)}</Kv><Kv k="Positions">{r.no_of_positions}</Kv><Kv k="Budget each">{lakh(r.budget_ctc_lakhs)}</Kv><Kv k="Reason">{r.reason}</Kv><Kv k="Skills">{r.skills.join(", ")}</Kv><Kv k="Qualification">{r.qualification}</Kv><Kv k="Linked opening">{r.linked_opening ? <button className="text-[var(--oxy-text-link)] hover:underline" onClick={() => nav(`${BASE}/openings/${r.linked_opening}`)}>{r.linked_opening}</button> : "None"}</Kv></dl></Card>
        <Card title="Approval chain"><Timeline items={r.approval_chain.map((a) => ({ who: a.who, what: `${a.role}: ${a.status}`, when: a.status === "Pending" ? "Waiting" : "Done" }))} /></Card>
        <Card title="Positions" className="lg:col-span-3" padded={false}><table className="w-full text-left"><thead className="bg-[var(--oxy-surface-sunken)] text-[12px] uppercase text-[var(--oxy-text-muted)]"><tr><th className="px-4 py-2">Position</th><th>Grade</th><th>Reports to</th><th>Status</th></tr></thead><tbody>{r.positions.map((p) => <tr key={p.position_id} className="border-t border-[var(--oxy-border)]"><td className="px-4 py-2.5">{p.position_id}</td><td>{p.grade}</td><td><span className="inline-flex items-center gap-2"><Avatar name={p.reporting_to} size={22} />{p.reporting_to}</span></td><td>{p.status}</td></tr>)}</tbody></table></Card></div>
      <ReasonDialog open={!!dlg} title={dlg === "reject" ? "Reject requisition" : "Send back to requester"} reasons={dlg === "reject" ? ["Headcount frozen", "Budget not available", "Duplicate request"] : ["Budget code missing", "Justification unclear", "Wrong department"]} confirmLabel={dlg === "reject" ? "Reject" : "Send back"} danger={dlg === "reject"} onClose={() => setDlg(null)} onConfirm={(x) => { setStatus(dlg === "reject" ? "Rejected" : "Sent back"); toast.success(`${dlg === "reject" ? "Rejected" : "Sent back"}: ${x}`); setDlg(null); }} />
    </div>
  );
};
