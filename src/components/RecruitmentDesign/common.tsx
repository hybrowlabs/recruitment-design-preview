/* eslint-disable react-refresh/only-export-components */
/* Shared helpers for the recruitment design preview. Dummy data only, nothing is saved. */
import React, { useState, useSyncExternalStore } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Breadcrumbs, EmptyState, ErrorState, Segmented, Skeleton, StatusPill } from "./oxygen/ui";
import * as T from "./oxygen/tokens";

export const BASE = "/webapp/recruitment-design";

/* ---- in-memory store: edits survive navigation, reset on reload ---- */
const store = new Map<string, unknown>();
const subs = new Set<() => void>();
let version = 0;
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function useMock<T>(key: string, initial: T): [T, (f: (p: T) => T) => void] {
  useSyncExternalStore(subscribe, () => version);
  if (!store.has(key)) store.set(key, initial);
  const set = (f: (p: T) => T) => { store.set(key, f(store.get(key) as T)); version++; subs.forEach((s) => s()); };
  return [store.get(key) as T, set];
}

/* ---- formatters: Indian dates and lakhs ---- */
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fdate = (iso?: string | null) => { if (!iso) return "—"; const [y, m, d] = iso.split("-").map(Number); return `${d} ${MON[m - 1]} ${y}`; };
export const lakh = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })} lakh`;
export const inr = (lakhs: number) => `₹${Math.round(lakhs * 100000).toLocaleString("en-IN")}`;
export const TODAY = "2026-12-11";

/* ---- status helpers ---- */
export const pipe = (s: string) => T.pipelineStages[s] ?? { label: s, tone: "neutral" as const, icon: "dot" as const };
export const PIPE_STAGES = Object.keys(T.pipelineStages);
const OFFER: Record<string, T.StatusDef> = {
  Draft: { label: "Draft", tone: "neutral", icon: "edit" }, "Pending approval": { label: "Pending approval", tone: "warning", icon: "clock" },
  Approved: { label: "Approved", tone: "success", icon: "check" }, Released: { label: "Released", tone: "brand", icon: "send" },
  Accepted: { label: "Accepted", tone: "success", icon: "badge" }, Declined: { label: "Declined", tone: "danger", icon: "x" },
  Revised: { label: "Revised", tone: "purple", icon: "edit" }, Withdrawn: { label: "Withdrawn", tone: "neutral", icon: "undo" },
  Expired: { label: "Expired", tone: "danger", icon: "clock" },
  "Sent back": { label: "Sent back", tone: "warning", icon: "undo" }, Rejected: { label: "Rejected", tone: "danger", icon: "x" },
  Pending: { label: "Pending", tone: "warning", icon: "clock" }, Done: { label: "Done", tone: "success", icon: "check" },
  Scheduled: { label: "Scheduled", tone: "info", icon: "calendar" }, Rescheduled: { label: "Rescheduled", tone: "warning", icon: "calendar" },
  Completed: { label: "Completed", tone: "success", icon: "check" }, Cancelled: { label: "Cancelled", tone: "danger", icon: "ban" },
  "Feedback due": { label: "Feedback due", tone: "warning", icon: "clock" }, "Feedback submitted": { label: "Feedback submitted", tone: "success", icon: "check" },
  "Not due": { label: "Not due", tone: "neutral", icon: "dot" }, "Not applicable": { label: "Not applicable", tone: "neutral", icon: "ban" },
  Clear: { label: "Clear", tone: "success", icon: "check" }, "In progress": { label: "In progress", tone: "info", icon: "clock" },
  Insufficient: { label: "Insufficient", tone: "warning", icon: "alert" }, Discrepancy: { label: "Discrepancy", tone: "danger", icon: "alert" },
  "Not initiated": { label: "Not initiated", tone: "neutral", icon: "dot" },
  "Ready to join": { label: "Ready to join", tone: "success", icon: "check" }, "Awaiting BGV": { label: "Awaiting BGV", tone: "warning", icon: "clock" },
  "Documents pending": { label: "Documents pending", tone: "warning", icon: "file" }, "Handed to Onboarding": { label: "Handed to Onboarding", tone: "brand", icon: "send" },
  Submitted: { label: "Submitted", tone: "info", icon: "send" }, "Under review": { label: "Under review", tone: "info", icon: "search" },
  Interview: { label: "Interview", tone: "purple", icon: "calendar" }, Hired: { label: "Hired", tone: "success", icon: "badge" }, "Bonus paid": { label: "Bonus paid", tone: "success", icon: "check" },
  Applied: { label: "Applied", tone: "info", icon: "check" }, Evaluated: { label: "Evaluated", tone: "success", icon: "check" },
  "Auto-shortlisted": { label: "Auto-shortlisted", tone: "success", icon: "star" }, Review: { label: "Needs review", tone: "warning", icon: "search" }, "Auto-rejected": { label: "Auto-rejected", tone: "danger", icon: "x" },
  Pending_: { label: "Pending", tone: "warning", icon: "clock" },
};
export const Pill: React.FC<{ s: string; size?: "sm" | "md" }> = ({ s, size = "sm" }) => {
  const def = T.documentStatuses[s] && !OFFER[s] ? T.documentStatuses[s] : OFFER[s] ?? T.slaStatuses[s] ?? pipe(s);
  return <StatusPill size={size} def={def} />;
};

/* ---- page chrome ---- */
export const PageHeader: React.FC<{ crumbs: { label: string; to?: string }[]; title: string; count?: number; lead?: string; actions?: React.ReactNode }> = ({ crumbs, title, count, lead, actions }) => {
  const nav = useNavigate();
  return (
  <div className="flex flex-col gap-3">
    <Breadcrumbs items={crumbs.map((c) => ({ label: c.label, onClick: c.to ? () => nav(c.to!) : undefined }))} />
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><h1 className="text-[24px] font-bold leading-8 text-[var(--oxy-text-primary)]">{title}{count !== undefined && <span className="ml-2 text-[16px] font-medium text-[var(--oxy-text-muted)]">{count}</span>}</h1>
        {lead && <p className="mt-0.5 text-[var(--oxy-text-muted)]">{lead}</p>}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  </div>
  );
};
export const BackLink: React.FC<{ to: string; label: string }> = ({ to, label }) => (
  <Link to={to} className="inline-flex w-fit items-center gap-1 rounded text-[13px] font-medium text-[var(--oxy-text-link)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]">← {label}</Link>
);

/* ---- list state switch: lets a reviewer see loading, empty and error on every list ---- */
export type ViewState = "Normal" | "Loading" | "Empty" | "Error";
export const StateSwitch: React.FC<{ value: ViewState; onChange: (v: ViewState) => void }> = ({ value, onChange }) => (
  <div className="flex items-center gap-2 text-[12px] text-[var(--oxy-text-muted)]"><span>Preview state</span><Segmented label="Preview state" options={["Normal", "Loading", "Empty", "Error"]} value={value} onChange={(v) => onChange(v as ViewState)} /></div>
);
export const StateGate: React.FC<{ state: ViewState; onState: (v: ViewState) => void; empty: { title: string; why: string; action?: React.ReactNode }; rowsHint?: number; children: React.ReactNode }> = ({ state, onState, empty, rowsHint = 6, children }) => (
  <div className="flex flex-col gap-3">
    <div className="flex justify-end"><StateSwitch value={state} onChange={onState} /></div>
    {state === "Loading" ? <div role="status" aria-label="Loading" className="flex flex-col gap-2 rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface)] p-4">{Array.from({ length: rowsHint }, (_, i) => <Skeleton key={i} className={i === 0 ? "h-8 w-full" : "h-6 w-full"} />)}</div>
      : state === "Empty" ? <EmptyState {...empty} />
      : state === "Error" ? <ErrorState onRetry={() => onState("Normal")} />
      : children}
  </div>
);

export const Kv: React.FC<{ k: string; children: React.ReactNode }> = ({ k, children }) => (
  <div className="flex flex-col gap-0.5"><dt className="text-[12px] font-medium uppercase tracking-wide text-[var(--oxy-text-muted)]">{k}</dt><dd className="text-[var(--oxy-text-primary)]">{children}</dd></div>
);
export const LinkBtn: React.FC<{ to: string; children: React.ReactNode }> = ({ to, children }) => (
  <Link to={to} className="font-medium text-[var(--oxy-text-brand)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)]">{children}</Link>
);
export const Soon: React.FC<{ children: React.ReactNode }> = ({ children }) => <Button variant="secondary" size="sm" disabled>{children}</Button>;

export const useView = () => useState<ViewState>("Normal");

export interface Applicant {
  name: string; applicant_name: string; email_id: string; phone_number: string; job_title: string; job_opening_title: string; company: string; status: string; source: string;
  current_company: string; total_experience_years: number; location: string; current_ctc_lakhs: number; expected_ctc_lakhs: number; notice_period_days: number;
  resume_attachment: string | null; days_in_stage: number; applied_on: string; recruiter: string; flags: string[]; rejection_reason: string | null; hold_reason: string | null; withdraw_reason: string | null;
}
