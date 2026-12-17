import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Avatar, Button, Column, DataTable, Drawer, EmptyState, ReasonDialog, Segmented } from "../oxygen/ui";
import { BASE, Pill, PageHeader, StateGate, useMock, useView } from "../common";
import scr from "../mock/screeningEvaluations.json";
import people from "../mock/people.json";

type S = (typeof scr)[number] & { id: string };
const Screening: React.FC = () => {
  const nav = useNavigate(); const [view, setView] = useView();
  const [rows, setRows] = useMock<S[]>("scr", scr.map((s) => ({ id: s.name, ...s })));
  const [f, setF] = useState("All"); const [open, setOpen] = useState<S | null>(null); const [rej, setRej] = useState<string[] | null>(null);
  const list = rows.filter((r) => f === "All" || r.result === f || (f === "Needs review" && r.result === "Review"));
  const set = (ids: string[], result: string) => setRows((p) => p.map((r) => (ids.includes(r.id) ? { ...r, result } : r)));
  const cols: Column<S>[] = [
    { key: "c", header: "Candidate", sortValue: (r) => r.applicant_name, render: (r) => <span className="flex items-center gap-2"><Avatar name={r.applicant_name} size={28} /><span className="font-medium text-[var(--oxy-text-primary)]">{r.applicant_name}</span></span> },
    { key: "j", header: "Opening", render: (r) => r.job_title },
    { key: "s", header: "Score", sortValue: (r) => r.score, render: (r) => <span className="tabular-nums font-semibold">{r.score}<span className="font-normal text-[var(--oxy-text-muted)]">/100</span></span> },
    { key: "r", header: "Result", sortValue: (r) => r.result, render: (r) => <Pill s={r.result} /> },
  ];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Screening" }]} title="Screening review" count={list.length} lead="Auto-scored answers waiting for a recruiter decision" />
      <StateGate state={view} onState={setView} empty={{ title: "Nothing to screen", why: "New applications with screening questions appear here." }}>
        <Segmented label="Result" options={["All", "Needs review", "Auto-shortlisted", "Auto-rejected"]} value={f} onChange={setF} />
        {list.length === 0 ? <EmptyState title="No candidates in this view" why="Try another filter." action={<Button variant="secondary" onClick={() => setF("All")}>Show all</Button>} /> :
          <DataTable<S> rows={list} columns={cols} density="Comfortable" selectable mobileTitle={(r) => r.applicant_name} onRowClick={setOpen} bulkActions={[{ label: "Shortlist", onClick: (i) => { set(i, "Auto-shortlisted"); toast.success(`${i.length} shortlisted`); } }, { label: "Reject", onClick: (i) => setRej(i) }]} />}
      </StateGate>
      <Drawer open={!!open} title={open?.applicant_name ?? ""} onClose={() => setOpen(null)}>{open && <div className="flex flex-col gap-4"><div className="flex items-center gap-2"><Pill s={open.result} size="md" /><span className="font-semibold tabular-nums">{open.score}/100</span></div><ul className="flex flex-col gap-3">{open.answers.map((a) => <li key={a.question} className="rounded-md border border-[var(--oxy-border)] p-3"><p className="font-medium text-[var(--oxy-text-primary)]">{a.question}</p><p>{a.answer}</p><p className="text-[12px] text-[var(--oxy-text-muted)]">Score {a.score}/5</p></li>)}</ul>
        <div className="flex flex-wrap gap-2"><Button onClick={() => { set([open.id], "Auto-shortlisted"); toast.success("Shortlisted"); setOpen(null); }}>Shortlist</Button><Button variant="secondary" onClick={() => { setRej([open.id]); setOpen(null); }}>Reject</Button><Button variant="ghost" onClick={() => nav(`${BASE}/candidates/${open.job_applicant}`)}>Open profile</Button></div></div>}</Drawer>
      <ReasonDialog open={!!rej} title="Reject from screening" reasons={people.rejectionReasons} confirmLabel="Reject" danger onClose={() => setRej(null)} onConfirm={(r) => { set(rej!, "Auto-rejected"); toast.success(`${rej!.length} rejected: ${r}`); setRej(null); }} />
    </div>
  );
};
export default Screening;
