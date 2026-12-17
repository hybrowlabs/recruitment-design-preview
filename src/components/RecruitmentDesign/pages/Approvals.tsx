import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowRight } from "lucide-react";
import { Avatar, Button, Column, DataTable, EmptyState, ReasonDialog, Segmented, Tabs } from "../oxygen/ui";
import { BASE, Pill, PageHeader, StateGate, useMock, useView } from "../common";
import ap from "../mock/approvals.json";

type A = (typeof ap)[number] & { id: string };
const LINK: Record<string, string> = { Requisition: "requisitions", Position: "requisitions", Offer: "offers", "New hire": "new-hires", "Pre-offer field change": "candidates", "Interview feedback": "interviews" };
const Approvals: React.FC = () => {
  const nav = useNavigate(); const [view, setView] = useView();
  const [rows, setRows] = useMock<A[]>("aprs", ap.map((a) => ({ id: a.name, ...a })));
  const [type, setType] = useState("All"); const [tab, setTab] = useState("Pending"); const [rej, setRej] = useState<string[] | null>(null);
  const types = ["All", ...Array.from(new Set(ap.map((a) => a.approval_type)))];
  const f = rows.filter((a) => a.status === tab && (type === "All" || a.approval_type === type));
  const decide = (ids: string[], s: string) => setRows((p) => p.map((a) => (ids.includes(a.id) ? { ...a, status: s } : a)));
  const cols: Column<A>[] = [
    { key: "t", header: "Request", width: "30%", sortValue: (r) => r.title, render: (r) => <span><span className="block font-medium text-[var(--oxy-text-primary)]">{r.title}</span><span className="text-[12px] text-[var(--oxy-text-muted)]">{r.approval_type} · {r.reference}</span></span> },
    { key: "c", header: "Change", render: (r) => <span className="inline-flex flex-wrap items-center gap-1.5"><code className="text-[12px] text-[var(--oxy-text-muted)]">{r.field}</code><span className="rounded bg-[#FDECEE] px-1.5 text-[#8A1C26] line-through">{r.old_value}</span><ArrowRight className="h-3.5 w-3.5" aria-label="to" /><span className="rounded bg-[#EDFCF2] px-1.5 font-medium text-[#067647]">{r.new_value}</span></span> },
    { key: "r", header: "From", render: (r) => <span className="inline-flex items-center gap-2"><Avatar name={r.requested_by} size={22} />{r.requested_by}</span> },
    { key: "w", header: "Waiting", sortValue: (r) => r.waiting_days, render: (r) => `${r.waiting_days} day${r.waiting_days > 1 ? "s" : ""}` },
    { key: "s", header: "SLA", sortValue: (r) => r.sla, render: (r) => <Pill s={r.sla} /> },
    { key: "a", header: "", hideOnMobile: true, render: (r) => <span className="flex gap-1"><Button size="sm" onClick={() => { decide([r.id], "Approved"); toast.success("Approved"); }}>Approve</Button><Button size="sm" variant="secondary" onClick={() => setRej([r.id])}>Reject</Button></span> },
  ];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Approvals" }]} title="Approvals" count={f.length} lead="One inbox for every recruitment approval" />
      <Tabs value={tab} onChange={setTab} tabs={[{ key: "Pending", label: "Pending", count: rows.filter((a) => a.status === "Pending").length }, { key: "Approved", label: "Approved" }, { key: "Rejected", label: "Rejected" }]} />
      <StateGate state={view} onState={setView} empty={{ title: "Inbox zero", why: "Nothing is waiting for you." }}>
        <Segmented label="Type" options={types} value={type} onChange={setType} />
        {f.length === 0 ? <EmptyState title={tab === "Pending" ? "All caught up" : "Nothing here"} why={tab === "Pending" ? "Nothing is waiting for your approval." : "Decisions you make show up here."} /> :
          <DataTable<A> rows={f} columns={cols} density="Comfortable" selectable={tab === "Pending"} mobileTitle={(r) => r.title} onRowClick={(r) => nav(`${BASE}/${LINK[r.approval_type] ?? "approvals"}`)} bulkActions={tab === "Pending" ? [{ label: "Approve", onClick: (i) => { decide(i, "Approved"); toast.success(`${i.length} approved`); } }, { label: "Reject", onClick: (i) => setRej(i) }] : undefined} />}
      </StateGate>
      <ReasonDialog open={!!rej} title={`Reject ${rej?.length ?? 0} request${(rej?.length ?? 0) > 1 ? "s" : ""}`} reasons={["Budget not available", "Not aligned with plan", "Needs more detail", "Duplicate request"]} confirmLabel="Reject" danger onClose={() => setRej(null)} onConfirm={(r) => { decide(rej!, "Rejected"); toast.success(`Rejected: ${r}`); setRej(null); }} />
    </div>
  );
};
export default Approvals;
