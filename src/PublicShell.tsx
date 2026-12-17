import React, { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Banner, Button } from "./components/RecruitmentDesign/oxygen/ui";
import { OxygenRoot } from "./components/RecruitmentDesign/oxygen/OxygenRoot";
import { BASE } from "./components/RecruitmentDesign/common";

const NAV: { label: string; to: string }[] = [
  { label: "Dashboard", to: `${BASE}/dashboard` },
  { label: "Job openings", to: `${BASE}/openings` },
  { label: "Candidates", to: `${BASE}/candidates` },
  { label: "Interviews", to: `${BASE}/interviews` },
  { label: "Screening", to: `${BASE}/screening` },
  { label: "Requisitions", to: `${BASE}/requisitions` },
  { label: "Approvals", to: `${BASE}/approvals` },
  { label: "Offers", to: `${BASE}/offers` },
  { label: "New hires", to: `${BASE}/new-hires` },
  { label: "Referrals", to: `${BASE}/referrals` },
  { label: "Internal jobs", to: `${BASE}/internal-jobs` },
  { label: "Backend fields", to: `${BASE}/forms` },
  { label: "Style guide", to: `${BASE}/style-guide` },
  { label: "Design review", to: `${BASE}/index` },
];

/** Public shell: same screens as the ESS design preview, no login and no bench. */
const PublicShell: React.FC = () => {
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);

  const sidebar = (
    <nav aria-label="Recruitment sections" className="flex h-full flex-col gap-1 overflow-y-auto p-3">
      <p className="px-3 pb-2 text-[12px] font-semibold uppercase tracking-wide text-[var(--oxy-text-muted)]">Recruitment design</p>
      {NAV.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `rounded-md px-3 py-2 text-[14px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--oxy-focus-ring)] ${
              isActive
                ? "bg-[var(--oxy-surface-sunken)] text-[var(--oxy-text-brand)]"
                : "text-[var(--oxy-text-secondary)] hover:bg-[var(--oxy-surface-sunken)]"
            }`
          }
        >
          {n.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <OxygenRoot className="flex h-full min-h-screen bg-[var(--oxy-app-bg)]">
      <aside className="hidden w-60 shrink-0 border-r border-[var(--oxy-border)] bg-[var(--oxy-surface)] md:block">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button aria-label="Close menu" className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="relative h-full w-64 bg-[var(--oxy-surface)]">{sidebar}</aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-[var(--oxy-border)] bg-[var(--oxy-surface)] px-4">
          <button className="md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>Menu</button>
          <h1 className="text-[16px] font-semibold text-[var(--oxy-text-primary)]">Recruitment design preview</h1>
          <span className="ml-auto text-[12px] text-[var(--oxy-text-muted)]">Dummy data · nothing is saved</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4">
            <Banner
              tone="info"
              action={
                loc.pathname.endsWith("/index") ? null : (
                  <Button size="sm" variant="secondary" onClick={() => nav(`${BASE}/index`)}>
                    Design review index
                  </Button>
                )
              }
            >
              Design preview. All data is dummy and nothing is saved. Changes reset on reload.
            </Banner>
            <Outlet />
          </div>
        </main>
      </div>
    </OxygenRoot>
  );
};

export default PublicShell;
