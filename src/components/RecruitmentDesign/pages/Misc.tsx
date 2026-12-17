import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Check, X as XI } from "lucide-react";
import { Alert, Avatar, Button, Card, Column, ConfirmDialog, DataTable, DateInput, EmptyState, Field, Modal, Segmented, Select, TextArea, TextInput } from "../oxygen/ui";
import { BASE, Pill, PageHeader, StateGate, fdate, useMock, useView } from "../common";
import hires from "../mock/newHires.json";
import refs from "../mock/referrals.json";
import ijp from "../mock/ijpOpenings.json";
import opens from "../mock/jobOpenings.json";

type H = (typeof hires)[number] & { id: string };
export const NewHires: React.FC = () => {
  const nav = useNavigate(); const [view, setView] = useView();
  const [rows, setRows] = useMock<H[]>("nh", hires.map((h) => ({ id: h.name, ...h })));
  const [sel, setSel] = useState<H | null>(null); const [ho, setHo] = useState(false);
  const cols: Column<H>[] = [
    { key: "n", header: "New hire", sortValue: (r) => r.applicant_name, render: (r) => <span className="flex items-center gap-2"><Avatar name={r.applicant_name} size={28} /><span><span className="block font-medium text-[var(--oxy-text-primary)]">{r.applicant_name}</span><span className="text-[12px] text-[var(--oxy-text-muted)]">{r.designation}</span></span></span> },
    { key: "d", header: "Joining", sortValue: (r) => r.joining_date, render: (r) => fdate(r.joining_date) },
    { key: "l", header: "Location", render: (r) => r.location },
    { key: "s", header: "Status", render: (r) => <Pill s={r.status} /> },
    { key: "o", header: "HR Ops owner", hideOnMobile: true, render: (r) => r.hr_ops_owner },
  ];
  const Check_: React.FC<{ ok: boolean; label: string }> = ({ ok, label }) => <li className="flex items-center gap-2">{ok ? <Check className="h-4 w-4 text-[#067647]" aria-label="Done" /> : <XI className="h-4 w-4 text-[#A0212C]" aria-label="Not done" />}{label}</li>;
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "New hires" }]} title="Ready to join" count={rows.length} lead="Confirm the joining date, then hand over to Onboarding" />
      <StateGate state={view} onState={setView} empty={{ title: "No one is joining soon", why: "Accepted offers appear here once background checks start." }}>
        <DataTable<H> rows={rows} columns={cols} density="Comfortable" mobileTitle={(r) => r.applicant_name} onRowClick={setSel} />
      </StateGate>
      <Modal open={!!sel} title={sel?.applicant_name ?? ""} onClose={() => setSel(null)} footer={<><Button variant="secondary" onClick={() => setSel(null)}>Close</Button><Button disabled={!sel || sel.status === "Handed to Onboarding"} onClick={() => setHo(true)}>Hand over to Onboarding</Button></>}>
        {sel && <div className="flex flex-col gap-4"><Pill s={sel.status} size="md" /><dl className="grid grid-cols-2 gap-3"><div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Role</dt><dd>{sel.designation}</dd></div><div><dt className="text-[12px] text-[var(--oxy-text-muted)]">Reports to</dt><dd>{sel.reporting_to}</dd></div></dl>
          <Field label="Joining date">{(id) => <DateInput id={id} defaultValue={sel.joining_date} />}</Field>
          <ul className="flex flex-col gap-1.5"><Check_ ok={sel.checks.offer_accepted} label="Offer accepted" /><Check_ ok={sel.checks.bgv_clear} label="Background verification clear" /><Check_ ok={sel.checks.documents_received} label="Documents received" /><Check_ ok={sel.checks.assets_requested} label="Laptop and access requested" /></ul>
          {(!sel.checks.bgv_clear || !sel.checks.documents_received) && <Alert tone="warning" title="Not ready yet">Hand-over is allowed, but Onboarding will see these as open items.</Alert>}</div>}
      </Modal>
      <ConfirmDialog open={ho} title="Hand over to Onboarding?" body={`${sel?.applicant_name} moves to the Onboarding flow. You can still see them here.`} confirmLabel="Hand over" onClose={() => setHo(false)} onConfirm={() => { setRows((p) => p.map((h) => (h.id === sel!.id ? { ...h, status: "Handed to Onboarding" } : h))); toast.success("Handed over to Onboarding (dummy)"); setHo(false); setSel(null); nav(`${BASE}/new-hires`); }} />
    </div>
  );
};

type F = (typeof refs)[number] & { id: string };
export const Referrals: React.FC = () => {
  const [view, setView] = useView(); const [mine, setMine] = useState("Everyone");
  const [rows, setRows] = useMock<F[]>("refs", refs.map((r) => ({ id: r.name, ...r }))); const [open, setOpen] = useState(false); const [nm, setNm] = useState(""); const [tried, setTried] = useState(false);
  const f = rows.filter((r) => mine === "Everyone" || r.referrer === "Deepa Krishnan");
  const cols: Column<F>[] = [
    { key: "c", header: "Referred", sortValue: (r) => r.referral_name, render: (r) => <span className="flex items-center gap-2"><Avatar name={r.referral_name} size={28} /><span><span className="block font-medium text-[var(--oxy-text-primary)]">{r.referral_name}</span><span className="text-[12px] text-[var(--oxy-text-muted)]">{r.relationship}</span></span></span> },
    { key: "j", header: "Opening", render: (r) => r.job_title },
    { key: "r", header: "Referrer", render: (r) => r.referrer },
    { key: "s", header: "Status", sortValue: (r) => r.status, render: (r) => <Pill s={r.status} /> },
    { key: "b", header: "Bonus", render: (r) => (r.bonus_lakhs ? `₹${(r.bonus_lakhs * 100000).toLocaleString("en-IN")}` : "—") },
    { key: "d", header: "Referred on", sortValue: (r) => r.referred_on, render: (r) => fdate(r.referred_on) },
  ];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Referrals" }]} title="Referrals" count={f.length} lead="Refer someone you know and follow their progress" actions={<Button onClick={() => setOpen(true)}>Refer a candidate</Button>} />
      <StateGate state={view} onState={setView} empty={{ title: "No referrals yet", why: "Refer someone you know and track them here.", action: <Button onClick={() => setOpen(true)}>Refer a candidate</Button> }}>
        <Segmented label="Show" options={["Everyone", "My referrals"]} value={mine} onChange={setMine} />
        {f.length === 0 ? <EmptyState title="You have not referred anyone" why="Use Refer a candidate to start." /> : <DataTable<F> rows={f} columns={cols} density="Comfortable" mobileTitle={(r) => r.referral_name} />}
      </StateGate>
      <Modal open={open} title="Refer a candidate" onClose={() => setOpen(false)} footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={() => { setTried(true); if (!nm.trim()) return; setRows((p) => [{ ...p[0], id: "HR-REF-2026-0009", name: "HR-REF-2026-0009", referral_name: nm, referrer: "Deepa Krishnan", status: "Submitted", bonus_lakhs: null as unknown as number }, ...p]); setOpen(false); setNm(""); setTried(false); toast.success("Referral submitted"); }}>Submit referral</Button></>}>
        <div className="flex flex-col gap-3"><Field label="Candidate name" required error={tried && !nm.trim() ? "Enter the candidate's name" : undefined}>{(id, d) => <TextInput id={id} aria-describedby={d} invalid={tried && !nm.trim()} value={nm} onChange={(e) => setNm(e.target.value)} />}</Field><Field label="Opening">{(id) => <Select id={id} options={opens.filter((o) => o.status === "Open").map((o) => o.job_title)} />}</Field><Field label="How do you know them?">{(id) => <Select id={id} options={["Ex-colleague", "Friend", "Classmate", "Relative"]} />}</Field><Field label="Note">{(id) => <TextArea id={id} />}</Field></div></Modal>
    </div>
  );
};

export const InternalJobs: React.FC = () => {
  const [view, setView] = useView(); const [rows, setRows] = useMock("ijp", ijp);
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Internal jobs" }]} title="Internal jobs" count={rows.length} lead="Open roles for current employees" />
      <StateGate state={view} onState={setView} empty={{ title: "No internal openings", why: "Roles open to employees appear here." }}>
        <ul className="grid gap-3 md:grid-cols-2">{rows.map((o) => (
          <li key={o.name}><Card><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold text-[var(--oxy-text-primary)]">{o.job_title}</h3><p className="text-[13px] text-[var(--oxy-text-muted)]">{o.department} · {o.location} · closes {fdate(o.closes_on)}</p></div>{o.my_application && <Pill s={o.my_application} />}</div>
            <p className="mt-2 text-[13px]">Eligibility: {o.eligibility}</p><p className="text-[13px] text-[var(--oxy-text-muted)]">{o.applicants} {o.applicants === 1 ? "employee" : "employees"} applied</p>
            <div className="mt-3 flex gap-2">{!o.my_application || o.my_application === "Withdrawn" ? <Button size="sm" onClick={() => { setRows((p) => p.map((x) => (x.name === o.name ? { ...x, my_application: "Applied", applied_on: "11 Dec 2026" } : x))); toast.success("Application submitted. Your manager is notified."); }}>Apply</Button> : <Button size="sm" variant="secondary" onClick={() => { setRows((p) => p.map((x) => (x.name === o.name ? { ...x, my_application: "Withdrawn" } : x))); toast.success("Application withdrawn"); }}>Withdraw application</Button>}</div></Card></li>))}</ul>
      </StateGate>
    </div>
  );
};
