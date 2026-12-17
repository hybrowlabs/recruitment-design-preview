import { FORM_DOCTYPES } from "../fields/schema";
import React from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Card, StatusPill } from "../oxygen/ui";
import { BASE } from "../common";

interface Item { title: string; to: string; states?: string }
interface Group { checkpoint: string; name: string; approver: string; items: Item[] }
const S = "Loading, empty, error: use the Preview state switch on the page. Mobile: resize under 768 px.";
const GROUPS: Group[] = [
  { checkpoint: "1", name: "Oxygen theme and component library", approver: "Business owner, Product lead",
    items: [{ title: "Style guide: tokens, status system, every component and state, layout patterns (light and dark)", to: `${BASE}/style-guide` }] },
  { checkpoint: "2", name: "Phase 1: Dashboard, Openings, Candidates, Interviews", approver: "TA team, Hiring managers",
    items: [
      { title: "Dashboard", to: `${BASE}/dashboard`, states: S },
      { title: "Job Openings list (create opening wizard)", to: `${BASE}/openings`, states: S },
      { title: "Opening detail: Pipeline, Details, Hiring team, Sourcing, Activity (try HR-OPEN-2026-0010 for zero candidates, 0004 for over 90 days)", to: `${BASE}/openings/HR-OPEN-2026-0001` },
      { title: "Candidates list: table, board, bulk actions, quick-view drawer", to: `${BASE}/candidates`, states: S },
      { title: "Candidate profile: Overview, Resume, Screening, Interviews, BGV, Notes (first candidate has a very long name; second has no resume)", to: `${BASE}/candidates/HR-APP-2026-00412` },
      { title: "Interviews: Today, Upcoming, Feedback due, Past; schedule dialog", to: `${BASE}/interviews`, states: S },
      { title: "Interview detail: reschedule and cancel", to: `${BASE}/interviews/HR-INT-2026-0007` },
      { title: "Feedback scorecard, filled (mobile first)", to: `${BASE}/interviews/HR-INT-2026-0013/feedback` },
      { title: "Feedback scorecard, blank (with previous rounds)", to: `${BASE}/interviews/HR-INT-2026-0011/feedback` },
    ] },
  { checkpoint: "3", name: "Phase 2: Requisitions, Approvals", approver: "HRBP, Approvers",
    items: [
      { title: "Requisitions list", to: `${BASE}/requisitions`, states: S },
      { title: "Raise requisition wizard", to: `${BASE}/requisitions/new` },
      { title: "Requisition detail: pending (approve, send back, reject)", to: `${BASE}/requisitions/HR-REQ-2026-0001` },
      { title: "Requisition detail: sent back and rejected", to: `${BASE}/requisitions/HR-REQ-2026-0005` },
      { title: "Approvals inbox: before and after values, bulk approve, reject with reason", to: `${BASE}/approvals`, states: S },
      { title: "Screening review list and answers drawer", to: `${BASE}/screening`, states: S },
    ] },
  { checkpoint: "4", name: "Phase 3: Offers, GD, BGV, New Hire", approver: "TA team, HR Ops",
    items: [
      { title: "Offers list", to: `${BASE}/offers`, states: S },
      { title: "Offer detail: draft", to: `${BASE}/offers/HR-OFR-2026-0001` },
      { title: "Offer detail: approved, released, accepted, expired (change last digit 1 to 10)", to: `${BASE}/offers/HR-OFR-2026-0003` },
      { title: "Create offer wizard", to: `${BASE}/offers/new` },
      { title: "Group discussion: schedule and evaluate", to: `${BASE}/interviews/group-discussions` },
      { title: "BGV status tab on the candidate profile", to: `${BASE}/candidates/HR-APP-2026-00433` },
      { title: "New hire: Ready to join hand-off", to: `${BASE}/new-hires`, states: S },
      { title: "Referrals (restyle)", to: `${BASE}/referrals`, states: S },
      { title: "Internal jobs (restyle)", to: `${BASE}/internal-jobs`, states: S },
    ] },
  { checkpoint: "5", name: "Full clickable prototype, end to end", approver: "All of the above",
    items: [{ title: "Dashboard → Opening → Pipeline → Candidate → Interview → Feedback → Offer → Approval. Start at the Dashboard and follow \"Needs your action\".", to: `${BASE}/dashboard` }] },
  { checkpoint: "6", name: "Backend field coverage", approver: "Build team, TA team",
    items: [
      { title: "Backend fields index: the ten recruitment doctypes with field, mandatory and tab counts", to: `${BASE}/forms` },
      ...FORM_DOCTYPES.map((d) => ({ title: `${d.name}: real fields as Form, Field reference and List columns`, to: `${BASE}/forms/${d.slug}` })),
    ] },
];

const ReviewIndex: React.FC = () => {
  const nav = useNavigate();
  return (
    <div className="flex flex-col gap-4">
      <div><h1 className="text-[24px] font-bold leading-8 text-[var(--oxy-text-primary)]">Design review index</h1>
        <p className="text-[var(--oxy-text-muted)]">Every screen and state for review. Every page is also reachable from the tabs above. Buttons work on dummy data and reset on reload.</p></div>
      {GROUPS.map((g) => (
        <Card key={g.checkpoint} title={`Checkpoint ${g.checkpoint}: ${g.name}`} action={<StatusPill size="sm" def={{ label: "Ready for review", tone: "info", icon: "dot" }} />}>
          <p className="mb-3 text-[13px] text-[var(--oxy-text-muted)]">Approver: {g.approver}</p>
          <ul className="flex flex-col divide-y divide-[var(--oxy-border)]">
            {g.items.map((i) => (
              <li key={i.title} className="flex items-center justify-between gap-3 py-2.5">
                <span className="min-w-0"><span className="block text-[var(--oxy-text-primary)]">{i.title}</span>{i.states && <span className="block text-[12px] text-[var(--oxy-text-muted)]">{i.states}</span>}</span>
                <button onClick={() => nav(i.to)} className="inline-flex h-9 shrink-0 items-center gap-1 rounded-md px-3 font-semibold text-[var(--oxy-text-brand)] hover:bg-[var(--oxy-surface-sunken)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]">Open <ExternalLink className="h-4 w-4" aria-hidden /></button>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
};
export default ReviewIndex;
