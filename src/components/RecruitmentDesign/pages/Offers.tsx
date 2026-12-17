import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Plus } from "lucide-react";
import { Alert, Avatar, Button, Card, Column, ConfirmDialog, CurrencyInput, DataTable, DateInput, EmptyState, Field, ReasonDialog, Segmented, Select, Stepper, Timeline } from "../oxygen/ui";
import { BASE, BackLink, Kv, Pill, PageHeader, StateGate, fdate, inr, lakh, useMock, useView } from "../common";
import offers from "../mock/jobOffers.json";
import apps from "../mock/jobApplicants.json";

type O = (typeof offers)[number] & { id: string };
export const OffersList: React.FC = () => {
  const nav = useNavigate(); const [view, setView] = useView();
  const [st, setSt] = useState("All");
  const rows: O[] = offers.map((o) => ({ id: o.name, ...o }));
  const f = rows.filter((o) => st === "All" || o.status === st || (st === "Expiring soon" && o.expires_in_days !== null && o.expires_in_days >= 0 && o.expires_in_days <= 3));
  const cols: Column<O>[] = [
    { key: "c", header: "Candidate", sortValue: (r) => r.applicant_name, render: (r) => <span className="flex items-center gap-2"><Avatar name={r.applicant_name} size={28} /><span><span className="block font-medium text-[var(--oxy-text-primary)]">{r.applicant_name}</span><span className="text-[12px] text-[var(--oxy-text-muted)]">{r.designation}</span></span></span> },
    { key: "t", header: "CTC", sortValue: (r) => r.ctc_lakhs, render: (r) => <span className="tabular-nums">{lakh(r.ctc_lakhs)}</span> },
    { key: "s", header: "Status", sortValue: (r) => r.status, render: (r) => <Pill s={r.status} /> },
    { key: "d", header: "Valid till", sortValue: (r) => r.valid_till, render: (r) => <span>{fdate(r.valid_till)}{r.status === "Released" && r.expires_in_days !== null && r.expires_in_days <= 3 && <span className="ml-1 font-medium text-[#8A5F0E]">· expires in {r.expires_in_days} days</span>}</span> },
    { key: "j", header: "Joining", hideOnMobile: true, render: (r) => fdate(r.joining_date) },
  ];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Offers" }]} title="Offers" count={f.length} lead="From draft to the candidate's response" actions={<Button icon={<Plus className="h-4 w-4" />} onClick={() => nav(`${BASE}/offers/new`)}>Create offer</Button>} />
      <StateGate state={view} onState={setView} empty={{ title: "No offers yet", why: "Create an offer for a candidate in the Offer stage.", action: <Button onClick={() => nav(`${BASE}/offers/new`)}>Create offer</Button> }}>
        <Segmented label="Status" options={["All", "Draft", "Pending approval", "Approved", "Released", "Accepted", "Declined", "Expiring soon"]} value={st} onChange={setSt} />
        {f.length === 0 ? <EmptyState title="No offers match" why="Try another status." action={<Button variant="secondary" onClick={() => setSt("All")}>Show all</Button>} /> : <DataTable<O> rows={f} columns={cols} density="Comfortable" mobileTitle={(r) => r.applicant_name} onRowClick={(r) => nav(`${BASE}/offers/${r.name}`)} />}
      </StateGate>
    </div>
  );
};

export const OfferDetail: React.FC = () => {
  const { id } = useParams(); const nav = useNavigate();
  const o = offers.find((x) => x.name === id);
  const [status, setStatus] = useMock("offer-" + id, o?.status ?? "Draft"); const [dlg, setDlg] = useState<null | "withdraw" | "release" | "send">(null);
  if (!o) return <EmptyState title="Offer not found" why="The link may be old." action={<Button onClick={() => nav(`${BASE}/offers`)}>Back to offers</Button>} />;
  const total = o.ctc_breakup.reduce((a, c) => a + c.annual_lakhs, 0);
  return (
    <div className="flex flex-col gap-4">
      <BackLink to={`${BASE}/offers`} label="All offers" />
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Offers", to: `${BASE}/offers` }, { label: o.name }]} title={`Offer: ${o.applicant_name}`} lead={`${o.designation} · ${o.job_opening}`}
        actions={<><Pill s={status} size="md" />{status === "Draft" && <Button onClick={() => setDlg("send")}>Send for approval</Button>}{status === "Approved" && <Button onClick={() => setDlg("release")}>Release to candidate</Button>}{status === "Released" && <Button variant="secondary" onClick={() => { toast.success("Reminder sent to candidate"); }}>Send reminder</Button>}{["Released", "Approved", "Pending approval"].includes(status) && <Button variant="secondary" onClick={() => setDlg("withdraw")}>Withdraw</Button>}{["Released", "Declined", "Expired"].includes(status) && <Button variant="secondary" onClick={() => { setStatus(() => "Revised"); toast.success("Revision created (dummy)"); }}>Revise</Button>}</>} />
      {o.expires_in_days !== null && o.expires_in_days <= 3 && o.expires_in_days >= 0 && status === "Released" && <Alert tone="warning" title={`Expires in ${o.expires_in_days} days`} action={<Button size="sm" variant="secondary" onClick={() => toast.success("Validity extended by 7 days")}>Extend validity</Button>}>The candidate has not responded yet.</Alert>}
      {status === "Expired" && <Alert tone="danger" title="Offer expired">No response before {fdate(o.valid_till)}. Revise the offer to send it again.</Alert>}
      {o.candidate_response && <Alert tone={status === "Accepted" ? "success" : status === "Declined" ? "danger" : "info"} title={o.candidate_response} />}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="CTC breakup" className="lg:col-span-2" padded={false}><table className="w-full text-left"><thead className="bg-[var(--oxy-surface-sunken)] text-[12px] uppercase text-[var(--oxy-text-muted)]"><tr><th className="px-4 py-2">Component</th><th className="text-right">Per annum</th><th className="px-4 text-right">Per month</th></tr></thead><tbody>{o.ctc_breakup.map((c) => <tr key={c.component} className="border-t border-[var(--oxy-border)]"><td className="px-4 py-2.5">{c.component}</td><td className="text-right tabular-nums">{inr(c.annual_lakhs)}</td><td className="px-4 text-right tabular-nums">{inr(c.annual_lakhs / 12)}</td></tr>)}<tr className="border-t-2 border-[var(--oxy-border-strong)] font-semibold text-[var(--oxy-text-primary)]"><td className="px-4 py-2.5">Total CTC</td><td className="text-right tabular-nums">{inr(total)}</td><td className="px-4 text-right tabular-nums">{inr(total / 12)}</td></tr></tbody></table></Card>
        <Card title="Approval chain"><Timeline items={o.approval_chain.map((a) => ({ who: a.who, what: `${a.role}: ${status === "Draft" && a.role !== "Recruiter" ? "Not started" : a.status}`, when: a.status === "Pending" ? "Waiting" : "Done" }))} /></Card>
        <Card title="Offer" className="lg:col-span-3"><dl className="grid gap-4 sm:grid-cols-4"><Kv k="Offer date">{fdate(o.offer_date)}</Kv><Kv k="Valid till">{fdate(o.valid_till)}</Kv><Kv k="Joining date">{fdate(o.joining_date)}</Kv><Kv k="Candidate"><button className="text-[var(--oxy-text-link)] hover:underline" onClick={() => nav(`${BASE}/candidates/${o.job_applicant}`)}>{o.applicant_name}</button></Kv>{o.revision_of && <Kv k="Revision of">{o.revision_of}</Kv>}</dl></Card>
      </div>
      <ConfirmDialog open={dlg === "send"} title="Send for approval?" body="The hiring manager, HRBP and TA Head approve in that order." confirmLabel="Send" onClose={() => setDlg(null)} onConfirm={() => { setStatus(() => "Pending approval"); toast.success("Sent for approval"); setDlg(null); }} />
      <ConfirmDialog open={dlg === "release"} title="Release this offer?" body={`${o.applicant_name} gets the offer letter by email and in the candidate portal.`} confirmLabel="Release" onClose={() => setDlg(null)} onConfirm={() => { setStatus(() => "Released"); toast.success("Offer released (dummy)"); setDlg(null); }} />
      <ReasonDialog open={dlg === "withdraw"} title="Withdraw offer" reasons={["Role cancelled", "Budget withdrawn", "Candidate failed BGV", "Candidate request"]} confirmLabel="Withdraw offer" danger onClose={() => setDlg(null)} onConfirm={(r) => { setStatus(() => "Withdrawn"); toast.success(`Offer withdrawn: ${r}`); setDlg(null); }} />
    </div>
  );
};

export const CreateOffer: React.FC = () => {
  const nav = useNavigate(); const [step, setStep] = useState(0); const [cand, setCand] = useState(""); const [ctc, setCtc] = useState("1800000"); const [tried, setTried] = useState(false);
  const names = ["", ...apps.filter((a) => ["Pre-offer", "Offer", "Interview round 2"].includes(a.status)).map((a) => a.applicant_name)];
  const n = Number(ctc.replace(/\D/g, "")) / 100000;
  const parts = [["Basic", 0.4], ["HRA", 0.2], ["Special allowance", 0.18], ["Variable pay", 0.12], ["Employer PF and benefits", 0.1]] as const;
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <BackLink to={`${BASE}/offers`} label="All offers" />
      <h1 className="text-[24px] font-bold leading-8 text-[var(--oxy-text-primary)]">Create offer</h1>
      <Stepper steps={["Candidate", "CTC", "Terms", "Review"]} current={step} />
      <Card>
        {step === 0 && <Field label="Candidate" required error={tried && !cand ? "Pick a candidate" : undefined} hint="Only candidates in Pre-offer or later stages">{(id, d) => <Select id={id} aria-describedby={d} invalid={tried && !cand} options={names} value={cand} onChange={(e) => setCand(e.target.value)} />}</Field>}
        {step === 1 && <div className="flex flex-col gap-4"><Field label="Total CTC (per annum)">{(id) => <CurrencyInput id={id} value={ctc} onChange={setCtc} />}</Field><table className="w-full text-left"><tbody>{parts.map(([c, p]) => <tr key={c} className="border-t border-[var(--oxy-border)]"><td className="py-2">{c}</td><td className="text-right tabular-nums">{inr(n * p)}</td></tr>)}</tbody></table>{n > 25 && <Alert tone="warning" title="Above salary range" >This needs an extra approval from the TA Head.</Alert>}</div>}
        {step === 2 && <div className="grid gap-4 sm:grid-cols-2"><Field label="Joining date">{(id) => <DateInput id={id} defaultValue="2027-01-15" />}</Field><Field label="Offer valid till">{(id) => <DateInput id={id} defaultValue="2026-12-26" />}</Field><Field label="Offer template">{(id) => <Select id={id} options={["Standard offer", "Senior manager offer", "Campus offer"]} />}</Field><Field label="Probation">{(id) => <Select id={id} options={["3 months", "6 months"]} />}</Field></div>}
        {step === 3 && <dl className="grid gap-4 sm:grid-cols-2"><Kv k="Candidate">{cand}</Kv><Kv k="CTC">{lakh(n)}</Kv><Kv k="Approval chain">Hiring manager, HRBP, TA Head</Kv></dl>}
      </Card>
      <div className="flex justify-between"><Button variant="secondary" onClick={() => (step ? setStep(step - 1) : nav(`${BASE}/offers`))}>{step ? "Back" : "Cancel"}</Button><div className="flex gap-2"><Button variant="secondary" onClick={() => { toast.success("Saved as draft"); nav(`${BASE}/offers`); }}>Save draft</Button>{step < 3 ? <Button onClick={() => { setTried(true); if (step === 0 && !cand) return; setTried(false); setStep(step + 1); }}>Next</Button> : <Button onClick={() => { toast.success("Offer sent for approval (dummy)"); nav(`${BASE}/offers`); }}>Send for approval</Button>}</div></div>
    </div>
  );
};
