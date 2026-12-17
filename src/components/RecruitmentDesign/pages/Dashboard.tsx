import React from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { AlertTriangle, CalendarClock, ClipboardCheck, FileSignature } from "lucide-react";
import { Avatar, BarChart, Button, Card, DonutChart, FunnelChart, KpiTile, ProgressBar } from "../oxygen/ui";
import { BASE, Pill, PageHeader, StateGate, fdate, useView } from "../common";
import apps from "../mock/jobApplicants.json";
import opens from "../mock/jobOpenings.json";
import ivs from "../mock/interviews.json";
import approvals from "../mock/approvals.json";
import offers from "../mock/jobOffers.json";
import newHires from "../mock/newHires.json";
import people from "../mock/people.json";

const Dashboard: React.FC = () => {
  const nav = useNavigate();
  const [view, setView] = useView();
  const open = opens.filter((o) => o.status === "Open");
  const active = apps.filter((a) => !["Rejected", "Withdrawn", "Joined"].includes(a.status));
  const count = (s: string) => apps.filter((a) => a.status === s).length;
  const reached = (stages: string[]) => apps.filter((a) => stages.includes(a.status)).length;
  const funnel = [
    { label: "Applied", count: apps.length },
    { label: "Screened", count: apps.length - count("Applied") },
    { label: "Shortlisted", count: reached(["Shortlisted", "Interview round 1", "Interview round 2", "Pre-offer", "Offer", "Offer accepted", "Joined"]) },
    { label: "Interviewed", count: reached(["Interview round 1", "Interview round 2", "Pre-offer", "Offer", "Offer accepted", "Joined"]) },
    { label: "Offered", count: reached(["Offer", "Offer accepted", "Joined"]) },
    { label: "Joined", count: count("Joined") },
  ];
  const breached = apps.filter((a) => a.days_in_stage > 14 && !["Rejected", "Withdrawn", "Joined", "Offer accepted"].includes(a.status));
  const age = [0, 0, 0, 0];
  open.forEach((o) => { const d = o.days_open; age[d <= 30 ? 0 : d <= 60 ? 1 : d <= 90 ? 2 : 3]++; });
  const workload = people.recruiters.map((r) => ({ label: r.split(" ")[0], value: opens.filter((o) => o.recruiter === r && o.status === "Open").length }));
  const bySource = ["Careers page", "Job board", "Referral", "Agency", "LinkedIn", "Campus"].map((s, i) => ({ label: s, value: apps.filter((a) => a.source === s).length, color: ["#444CE7", "#7A5AF8", "#16B364", "#EAAA2E", "#0EA5E9", "#98A2B3"][i] })).filter((d) => d.value > 0);
  const todayIv = ivs.filter((i) => i.scheduled_on === "2026-12-11" && i.status !== "Cancelled");
  const feedbackDue = ivs.filter((i) => i.feedback_status === "Feedback due");
  const pendingApprovals = approvals.filter((a) => a.status === "Pending");
  const expiring = offers.filter((o) => o.status === "Released" && o.expires_in_days !== null && o.expires_in_days <= 3);
  const actions = [
    { icon: ClipboardCheck, tone: "#8A5F0E", text: `${pendingApprovals.length} approvals are waiting for you`, sub: `${pendingApprovals.filter((a) => a.sla === "Breached").length} past SLA`, to: `${BASE}/approvals` },
    { icon: CalendarClock, tone: "#8A5F0E", text: `${feedbackDue.length} interview feedback forms are due`, sub: "Oldest: 6 days", to: `${BASE}/interviews` },
    { icon: AlertTriangle, tone: "#A0212C", text: `${breached.length} candidates stuck more than 14 days in a stage`, sub: "SLA breached", to: `${BASE}/candidates` },
    { icon: FileSignature, tone: "#8A5F0E", text: `${expiring.length} released ${expiring.length === 1 ? "offer expires" : "offers expire"} within 3 days`, sub: expiring.map((o) => o.applicant_name).join(", "), to: `${BASE}/offers` },
  ];
  const kpi = [
    { label: "Open positions", value: String(open.reduce((a, o) => a + o.planned_vacancies, 0)), trend: { dir: "up" as const, text: "4 more than last month" }, spark: [30, 33, 35, 34, 38, 41, 43] },
    { label: "Active candidates", value: String(active.length), trend: { dir: "up" as const, text: "12 this week" }, spark: [50, 55, 52, 60, 66, 70, 74] },
    { label: "Interviews this week", value: String(ivs.filter((i) => ["2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14"].includes(i.scheduled_on)).length), trend: { dir: "down" as const, text: "3 fewer than last week", good: false }, spark: [9, 12, 10, 14, 11, 9, 8] },
    { label: "Avg. time to hire", value: "38 days", trend: { dir: "down" as const, text: "4 days faster" }, spark: [46, 44, 45, 42, 41, 40, 38] },
  ];
  return (
    <div className="flex flex-col gap-4">
      <PageHeader crumbs={[{ label: "Recruitment" }, { label: "Dashboard" }]} title="Recruitment dashboard" lead="Meridian Finserv Ltd · as of 11 Dec 2026" actions={<><Button variant="secondary" onClick={() => toast("Export started (dummy)")}>Export</Button><Button onClick={() => nav(`${BASE}/openings`)}>View openings</Button></>} />
      <StateGate state={view} onState={setView} empty={{ title: "No recruitment activity yet", why: "Create a job opening to start collecting candidates.", action: <Button onClick={() => nav(`${BASE}/openings`)}>Go to openings</Button> }} rowsHint={8}>
        <Card title="Needs your action">
          <ul className="grid gap-2 md:grid-cols-2">
            {actions.map((a) => (
              <li key={a.text}><button onClick={() => nav(a.to)} className="flex w-full items-center gap-3 rounded-[var(--oxy-radius-md)] border border-[var(--oxy-border)] p-3 text-left hover:bg-[var(--oxy-surface-sunken)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]">
                <a.icon className="h-5 w-5 shrink-0" style={{ color: a.tone }} aria-hidden /><span className="min-w-0 flex-1"><span className="block font-medium text-[var(--oxy-text-primary)]">{a.text}</span><span className="block truncate text-[13px] text-[var(--oxy-text-muted)]">{a.sub}</span></span><span className="text-[var(--oxy-text-brand)]">Review →</span></button></li>
            ))}
          </ul>
        </Card>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{kpi.map((k) => <KpiTile key={k.label} {...k} />)}</div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Hiring funnel" className="lg:col-span-2"><FunnelChart stages={funnel} /></Card>
          <Card title="Candidate sources"><DonutChart data={bySource} /></Card>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Opening ageing">
            <BarChart data={[{ label: "0 to 30 d", value: age[0] }, { label: "31 to 60 d", value: age[1] }, { label: "61 to 90 d", value: age[2] }, { label: "90+ d", value: age[3] }]} />
            <p className="mt-3 text-[13px] text-[var(--oxy-text-muted)]">Openings open longer than 90 days need attention.</p>
          </Card>
          <Card title="Stage SLA">
            <ul className="flex flex-col gap-3">{["Screening", "Interview round 1", "Offer"].map((s, i) => { const inStage = apps.filter((a) => a.status === s); const br = inStage.filter((a) => a.days_in_stage > 14).length; return (<li key={s}><div className="mb-1 flex items-center justify-between"><span>{s}</span><Pill s={br ? (br > 1 ? "Breached" : "At risk") : "On track"} /></div><ProgressBar label={s} value={Math.round(((inStage.length - br) / Math.max(inStage.length, 1)) * 100)} /><p className="mt-1 text-[12px] text-[var(--oxy-text-muted)]">{inStage.length - br} of {inStage.length} within SLA{i === 0 ? " (7 days)" : i === 1 ? " (10 days)" : " (5 days)"}</p></li>); })}</ul>
          </Card>
          <Card title="Recruiter workload"><BarChart data={workload} /><p className="mt-3 text-[13px] text-[var(--oxy-text-muted)]">Open openings per recruiter.</p></Card>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Upcoming interviews" action={<Button variant="ghost" size="sm" onClick={() => nav(`${BASE}/interviews`)}>All interviews</Button>}>
            <ul className="divide-y divide-[var(--oxy-border)]">{todayIv.concat(ivs.filter((i) => i.scheduled_on > "2026-12-11" && i.status === "Scheduled").slice(0, 2)).map((i) => (
              <li key={i.name}><button onClick={() => nav(`${BASE}/interviews/${i.name}`)} className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-[var(--oxy-surface-sunken)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]"><Avatar name={i.applicant_name} size={28} /><span className="min-w-0 flex-1"><span className="block truncate font-medium text-[var(--oxy-text-primary)]">{i.applicant_name}</span><span className="block truncate text-[13px] text-[var(--oxy-text-muted)]">{i.interview_round} · {i.job_title}</span></span><span className="text-right text-[13px]"><span className="block">{fdate(i.scheduled_on)}</span><span className="text-[var(--oxy-text-muted)]">{i.from_time}</span></span></button></li>
            ))}</ul>
          </Card>
          <Card title="Upcoming joinings" action={<Button variant="ghost" size="sm" onClick={() => nav(`${BASE}/new-hires`)}>All new hires</Button>}>
            <ul className="divide-y divide-[var(--oxy-border)]">{newHires.slice(0, 4).map((n) => (
              <li key={n.name} className="flex items-center gap-3 py-2.5"><Avatar name={n.applicant_name} size={28} /><span className="min-w-0 flex-1"><span className="block truncate font-medium text-[var(--oxy-text-primary)]">{n.applicant_name}</span><span className="block truncate text-[13px] text-[var(--oxy-text-muted)]">{n.designation} · {n.location}</span></span><span className="text-right text-[13px]"><span className="block">{fdate(n.joining_date)}</span><Pill s={n.status} /></span></li>
            ))}</ul>
          </Card>
        </div>
      </StateGate>
    </div>
  );
};
export default Dashboard;
