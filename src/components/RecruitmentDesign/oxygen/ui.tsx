/* Oxygen component library (design preview). Pure presentation: no API calls. */
import React, { useEffect, useId, useRef, useState } from "react";
import {
  AlertTriangle, Ban, BadgeCheck, Calendar, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  Circle, Clock, FileText, Info, Lock, Pause, PenLine, Search, Send, Star, Undo2, X, XCircle, Loader2,
  Upload, ArrowUp, ArrowDown, ArrowUpDown, MoreHorizontal, Inbox, ShieldAlert, RotateCcw,
} from "lucide-react";
import { StatusDef, StatusIcon, toneStyles } from "./tokens";

// eslint-disable-next-line react-refresh/only-export-components
export const cx = (...a: Array<string | false | null | undefined>) => a.filter(Boolean).join(" ");
const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--oxy-focus-ring)]";

/* ---------------------------------------------------------------- Buttons */
type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
type BtnSize = "sm" | "md" | "lg";
export const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant; size?: BtnSize; loading?: boolean; icon?: React.ReactNode; forceState?: "hover" | "active" | "focus";
}>(({ variant = "primary", size = "md", loading, icon, children, className, disabled, forceState, ...p }, ref) => {
  const v: Record<BtnVariant, string> = {
    primary: "bg-[var(--oxy-action-bg)] text-white hover:bg-[var(--oxy-action-bg-hover)] active:bg-[#3538CD]",
    secondary: "bg-[var(--oxy-surface)] text-[var(--oxy-text-primary)] border border-[var(--oxy-border-strong)] hover:bg-[var(--oxy-surface-sunken)] active:bg-[var(--oxy-border)]",
    ghost: "bg-transparent text-[var(--oxy-text-brand)] hover:bg-[var(--oxy-surface-sunken)] active:bg-[var(--oxy-border)]",
    danger: "bg-[#A0212C] text-white hover:bg-[#8A1C26] active:bg-[#63141B]",
  };
  const forced = forceState === "hover" ? (variant === "primary" ? "!bg-[var(--oxy-action-bg-hover)]" : variant === "danger" ? "!bg-[#8A1C26]" : "!bg-[var(--oxy-surface-sunken)]")
    : forceState === "active" ? (variant === "primary" ? "!bg-[#3538CD]" : variant === "danger" ? "!bg-[#63141B]" : "!bg-[var(--oxy-border)]")
    : forceState === "focus" ? "outline outline-2 outline-offset-2 outline-[var(--oxy-focus-ring)]" : "";
  const s: Record<BtnSize, string> = { sm: "h-8 px-3 text-[13px]", md: "h-10 px-4 text-[14px]", lg: "h-11 px-5 text-[14px]" };
  return (
    <button ref={ref} disabled={disabled || loading} aria-busy={loading || undefined}
      className={cx("inline-flex items-center justify-center gap-2 rounded-[var(--oxy-radius-md)] font-medium transition-colors duration-150 select-none",
        "disabled:cursor-not-allowed disabled:!bg-[var(--oxy-surface-sunken)] disabled:!text-[var(--oxy-text-disabled)] disabled:!border-transparent",
        FOCUS, v[variant], s[size], forced, className)} {...p}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});
Button.displayName = "Button";

export const IconButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string; children: React.ReactNode }> = ({ label, children, className, ...p }) => (
  <button aria-label={label} title={label} className={cx("inline-flex h-10 w-10 items-center justify-center rounded-[var(--oxy-radius-md)] text-[var(--oxy-text-muted)] hover:bg-[var(--oxy-surface-sunken)] hover:text-[var(--oxy-text-primary)] disabled:opacity-50", FOCUS, className)} {...p}>{children}</button>
);

export const SplitButton: React.FC<{ label: string; items: string[]; onPick?: (i: string) => void; onMain?: () => void }> = ({ label, items, onPick, onMain }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative inline-flex">
      <Button className="rounded-r-none" onClick={onMain}>{label}</Button>
      <button aria-label="More actions" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={cx("inline-flex h-10 w-10 items-center justify-center rounded-r-[var(--oxy-radius-md)] border-l border-white/30 bg-[var(--oxy-action-bg)] text-white hover:bg-[var(--oxy-action-bg-hover)]", FOCUS)}>
        <ChevronDown className="h-4 w-4" />
      </button>
      {open && <Menu items={items} onPick={(i) => { setOpen(false); onPick?.(i); }} className="right-0 top-11" />}
    </div>
  );
};

export const ButtonGroup: React.FC<{ items: string[]; value: string; onChange: (v: string) => void; label?: string }> = ({ items, value, onChange, label }) => (
  <div role="group" aria-label={label} className="inline-flex overflow-hidden rounded-[var(--oxy-radius-md)] border border-[var(--oxy-border-strong)]">
    {items.map((i, idx) => (
      <button key={i} aria-pressed={value === i} onClick={() => onChange(i)}
        className={cx("h-10 px-4 text-[14px] font-medium", FOCUS, idx > 0 && "border-l border-[var(--oxy-border-strong)]",
          value === i ? "bg-[var(--oxy-action-bg)] text-white" : "bg-[var(--oxy-surface)] text-[var(--oxy-text-primary)] hover:bg-[var(--oxy-surface-sunken)]")}>{i}</button>
    ))}
  </div>
);

export const Menu: React.FC<{ items: string[]; onPick?: (i: string) => void; className?: string; danger?: string[] }> = ({ items, onPick, className, danger = [] }) => (
  <ul role="menu" className={cx("absolute z-40 min-w-[180px] rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface-raised)] p-1 shadow-[var(--oxy-shadow-lg)]", className)}>
    {items.map((i) => (
      <li key={i} role="none"><button role="menuitem" onClick={() => onPick?.(i)}
        className={cx("flex h-9 w-full items-center rounded-[var(--oxy-radius-sm)] px-3 text-left text-[14px] hover:bg-[var(--oxy-surface-sunken)]", FOCUS, danger.includes(i) ? "text-[#A0212C]" : "text-[var(--oxy-text-primary)]")}>{i}</button></li>
    ))}
  </ul>
);

/* ---------------------------------------------------------------- Form fields */
export const Field: React.FC<{ label: string; hint?: string; error?: string; required?: boolean; children: (id: string, describedBy?: string) => React.ReactNode }> = ({ label, hint, error, required, children }) => {
  const id = useId();
  const desc = error ? `${id}-e` : hint ? `${id}-h` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-[var(--oxy-text-primary)]">{label}{required && <span className="text-[#A0212C]" aria-hidden> *</span>}</label>
      {children(id, desc)}
      {error ? <p id={`${id}-e`} className="flex items-center gap-1 text-[13px] text-[#A0212C]"><XCircle className="h-3.5 w-3.5" aria-hidden />{error}</p>
        : hint ? <p id={`${id}-h`} className="text-[13px] text-[var(--oxy-text-muted)]">{hint}</p> : null}
    </div>
  );
};
const inputBase = (err?: boolean) => cx("h-10 w-full rounded-[var(--oxy-radius-md)] border bg-[var(--oxy-surface)] px-3 text-[14px] text-[var(--oxy-text-primary)] placeholder:text-[var(--oxy-text-muted)]",
  "disabled:cursor-not-allowed disabled:bg-[var(--oxy-surface-sunken)] disabled:text-[var(--oxy-text-disabled)]", FOCUS,
  err ? "border-[#BF2734]" : "border-[var(--oxy-border-strong)] hover:border-[var(--oxy-text-muted)]");

export const TextInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; leading?: React.ReactNode }>(
  ({ invalid, leading, className, ...p }, ref) => (
    <div className="relative">
      {leading && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--oxy-text-muted)]">{leading}</span>}
      <input ref={ref} aria-invalid={invalid || undefined} className={cx(inputBase(invalid), leading ? "pl-9" : "", className)} {...p} />
    </div>
  ));
TextInput.displayName = "TextInput";
export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }> = ({ invalid, className, ...p }) => (
  <textarea aria-invalid={invalid || undefined} className={cx(inputBase(invalid), "h-auto min-h-[88px] py-2", className)} {...p} />
);
export const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { options: string[]; invalid?: boolean }> = ({ options, invalid, className, ...p }) => (
  <select aria-invalid={invalid || undefined} className={cx(inputBase(invalid), "appearance-none bg-[length:16px] pr-8", className)} {...p}>
    {options.map((o) => <option key={o}>{o}</option>)}
  </select>
);
export const CurrencyInput: React.FC<{ id?: string; value: string; onChange: (v: string) => void; invalid?: boolean }> = ({ id, value, onChange, invalid }) => {
  const n = Number(value.replace(/[^0-9.]/g, "")) || 0;
  const lakh = n >= 10000000 ? `${(n / 10000000).toFixed(2)} Cr` : n >= 100000 ? `${(n / 100000).toFixed(2)} lakh` : "";
  return (
    <div>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--oxy-text-muted)]">₹</span>
        <input id={id} inputMode="numeric" value={n ? n.toLocaleString("en-IN") : ""} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} className={cx(inputBase(invalid), "pl-7 text-right tabular-nums")} placeholder="0" />
      </div>
      {lakh && <p className="mt-1 text-right text-[12px] text-[var(--oxy-text-muted)]">{lakh} per annum</p>}
    </div>
  );
};
export const PhoneInput: React.FC<{ id?: string; value: string; onChange: (v: string) => void }> = ({ id, value, onChange }) => (
  <div className="flex">
    <span className="inline-flex h-10 items-center rounded-l-[var(--oxy-radius-md)] border border-r-0 border-[var(--oxy-border-strong)] bg-[var(--oxy-surface-sunken)] px-3 text-[14px]">+91</span>
    <input id={id} inputMode="tel" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="98765 43210" className={cx(inputBase(), "rounded-l-none")} />
  </div>
);
export const DateInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (p) => <input type="date" className={inputBase()} {...p} />;

export const MultiSelect: React.FC<{ options: string[]; value: string[]; onChange: (v: string[]) => void; placeholder?: string }> = ({ options, value, onChange, placeholder = "Select" }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}
        className={cx(inputBase(), "flex items-center justify-between gap-2 text-left")}>
        <span className="flex min-w-0 flex-wrap gap-1">{value.length ? value.map((v) => <Chip key={v}>{v}</Chip>) : <span className="text-[var(--oxy-text-muted)]">{placeholder}</span>}</span>
        <ChevronDown className="h-4 w-4 shrink-0" aria-hidden />
      </button>
      {open && (
        <ul role="listbox" aria-multiselectable className="absolute z-40 mt-1 max-h-56 w-full overflow-auto rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface-raised)] p-1 shadow-[var(--oxy-shadow-lg)]">
          {options.map((o) => {
            const on = value.includes(o);
            return <li key={o} role="option" aria-selected={on}><button type="button" onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={cx("flex h-9 w-full items-center gap-2 rounded-[var(--oxy-radius-sm)] px-2 text-left hover:bg-[var(--oxy-surface-sunken)]", FOCUS)}>
              <span className={cx("flex h-4 w-4 items-center justify-center rounded border", on ? "border-[var(--oxy-action-bg)] bg-[var(--oxy-action-bg)] text-white" : "border-[var(--oxy-border-strong)]")}>{on && <Check className="h-3 w-3" />}</span>{o}</button></li>;
          })}
        </ul>
      )}
    </div>
  );
};

export const AsyncSearchSelect: React.FC<{ source: string[]; value: string; onChange: (v: string) => void; placeholder?: string }> = ({ source, value, onChange, placeholder = "Search…" }) => {
  const [q, setQ] = useState(value); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false);
  const t = useRef<number | undefined>(undefined);
  const hits = source.filter((s) => s.toLowerCase().includes(q.toLowerCase())).slice(0, 6);
  return (
    <div className="relative">
      <TextInput value={q} leading={<Search className="h-4 w-4" />} placeholder={placeholder} role="combobox" aria-expanded={open} aria-autocomplete="list"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setBusy(true); window.clearTimeout(t.current); t.current = window.setTimeout(() => setBusy(false), 400); }} onFocus={() => setOpen(true)} />
      {open && (
        <ul role="listbox" className="absolute z-40 mt-1 w-full rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface-raised)] p-1 shadow-[var(--oxy-shadow-lg)]">
          {busy ? <li className="flex items-center gap-2 px-3 py-2 text-[var(--oxy-text-muted)]"><Loader2 className="h-4 w-4 animate-spin" />Searching…</li>
            : hits.length === 0 ? <li className="px-3 py-2 text-[var(--oxy-text-muted)]">No match. Try a different spelling.</li>
            : hits.map((h) => <li key={h} role="option" aria-selected={h === value}><button type="button" onClick={() => { onChange(h); setQ(h); setOpen(false); }} className={cx("flex h-9 w-full items-center rounded-[var(--oxy-radius-sm)] px-3 text-left hover:bg-[var(--oxy-surface-sunken)]", FOCUS)}>{h}</button></li>)}
        </ul>
      )}
    </div>
  );
};

export const FileDrop: React.FC<{ onFiles?: (names: string[]) => void; state?: "idle" | "uploading" | "error" }> = ({ onFiles, state = "idle" }) => {
  const [over, setOver] = useState(false); const [names, setNames] = useState<string[]>([]);
  const pick = (files: FileList | null) => { const n = Array.from(files ?? []).map((f) => f.name); setNames(n); onFiles?.(n); };
  return (
    <label onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); pick(e.dataTransfer.files); }}
      className={cx("flex cursor-pointer flex-col items-center gap-2 rounded-[var(--oxy-radius-lg)] border-2 border-dashed p-6 text-center focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--oxy-focus-ring)]",
        state === "error" ? "border-[#BF2734] bg-[#FDECEE] text-[#A0212C]" : over ? "border-[var(--oxy-action-bg)] bg-[#EEF4FF] text-[#3538CD]" : "border-[var(--oxy-border-strong)] text-[var(--oxy-text-muted)] hover:bg-[var(--oxy-surface-sunken)]")}>
      {state === "uploading" ? <Loader2 className="h-6 w-6 animate-spin" /> : <Upload className="h-6 w-6" aria-hidden />}
      <span className="text-[14px] font-medium text-[var(--oxy-text-primary)]">{state === "uploading" ? "Uploading 3 of 5 resumes…" : state === "error" ? "Upload failed. Resume.pdf is over 5 MB" : names.length ? names.join(", ") : "Drop resumes here or browse"}</span>
      <span className="text-[13px]">PDF or DOCX, up to 5 MB each</span>
      <input type="file" multiple className="sr-only" onChange={(e) => pick(e.target.files)} />
    </label>
  );
};

export const RichText: React.FC<{ defaultValue?: string }> = ({ defaultValue = "" }) => (
  <div className="rounded-[var(--oxy-radius-md)] border border-[var(--oxy-border-strong)] focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--oxy-focus-ring)]">
    <div role="toolbar" aria-label="Formatting" className="flex gap-1 border-b border-[var(--oxy-border)] p-1">
      {["B", "I", "U", "• List", "1. List", "Link"].map((t) => <button key={t} type="button" className={cx("h-8 min-w-8 rounded px-2 text-[13px] font-semibold hover:bg-[var(--oxy-surface-sunken)]", FOCUS)}>{t}</button>)}
    </div>
    <div contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label="Description" className="min-h-[96px] p-3 text-[14px] text-[var(--oxy-text-primary)] outline-none">{defaultValue}</div>
  </div>
);

export const Checkbox: React.FC<{ checked: boolean; onChange: (c: boolean) => void; label?: string; indeterminate?: boolean; disabled?: boolean }> = ({ checked, onChange, label, indeterminate, disabled }) => (
  <label className={cx("inline-flex min-h-6 items-center gap-2", disabled && "opacity-50")}>
    <input type="checkbox" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} aria-checked={indeterminate ? "mixed" : checked} />
    <span className={cx("flex h-[18px] w-[18px] items-center justify-center rounded border peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--oxy-focus-ring)]",
      checked || indeterminate ? "border-[var(--oxy-action-bg)] bg-[var(--oxy-action-bg)] text-white" : "border-[var(--oxy-text-muted)] bg-[var(--oxy-surface)]")}>
      {indeterminate ? <span className="h-0.5 w-2.5 bg-white" /> : checked && <Check className="h-3 w-3" />}
    </span>{label && <span className="text-[14px] text-[var(--oxy-text-primary)]">{label}</span>}
  </label>
);
export const Radio: React.FC<{ checked: boolean; onChange: () => void; label: string; name: string; disabled?: boolean }> = ({ checked, onChange, label, name, disabled }) => (
  <label className={cx("inline-flex min-h-6 items-center gap-2", disabled && "opacity-50")}>
    <input type="radio" name={name} className="peer sr-only" checked={checked} disabled={disabled} onChange={onChange} />
    <span className={cx("flex h-[18px] w-[18px] items-center justify-center rounded-full border peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--oxy-focus-ring)]", checked ? "border-[var(--oxy-action-bg)]" : "border-[var(--oxy-text-muted)]")}>
      {checked && <span className="h-2.5 w-2.5 rounded-full bg-[var(--oxy-action-bg)]" />}
    </span><span className="text-[14px] text-[var(--oxy-text-primary)]">{label}</span>
  </label>
);
export const Switch: React.FC<{ checked: boolean; onChange: (c: boolean) => void; label: string; disabled?: boolean }> = ({ checked, onChange, label, disabled }) => (
  <button role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className={cx("inline-flex items-center gap-2 disabled:opacity-50", FOCUS, "rounded-full")}>
    <span className={cx("relative h-6 w-11 rounded-full transition-colors", checked ? "bg-[var(--oxy-action-bg)]" : "bg-[var(--oxy-border-strong)]")}>
      <span className={cx("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-[22px]" : "left-0.5")} />
    </span><span className="text-[14px] text-[var(--oxy-text-primary)]">{label}</span>
  </button>
);
export const Segmented: React.FC<{ options: string[]; value: string; onChange: (v: string) => void; label?: string }> = ({ options, value, onChange, label }) => (
  <div role="radiogroup" aria-label={label} className="inline-flex rounded-[var(--oxy-radius-md)] bg-[var(--oxy-segment-bg)] p-1">
    {options.map((o) => <button key={o} role="radio" aria-checked={value === o} onClick={() => onChange(o)} className={cx("h-8 rounded-[var(--oxy-radius-sm)] px-3 text-[13px] font-semibold", FOCUS, value === o ? "bg-[var(--oxy-surface)] text-[#3538CD] shadow-[var(--oxy-shadow-xs)]" : "text-[var(--oxy-text-muted)] hover:text-[var(--oxy-text-primary)]")}>{o}</button>)}
  </div>
);

/* ---------------------------------------------------------------- Navigation */
export const Tabs: React.FC<{ tabs: { key: string; label: string; count?: number }[]; value: string; onChange: (k: string) => void }> = ({ tabs, value, onChange }) => (
  <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-[var(--oxy-border)]">
    {tabs.map((t) => (
      <button key={t.key} role="tab" aria-selected={value === t.key} onClick={() => onChange(t.key)}
        className={cx("relative inline-flex h-11 shrink-0 items-center gap-2 px-4 text-[14px] font-medium", FOCUS, value === t.key ? "text-[var(--oxy-text-brand)] after:absolute after:inset-x-0 after:bottom-[-1px] after:h-0.5 after:bg-[var(--oxy-action-bg)]" : "text-[var(--oxy-text-muted)] hover:text-[var(--oxy-text-primary)]")}>
        {t.label}{t.count !== undefined && <span className="rounded-full bg-[var(--oxy-surface-sunken)] px-2 text-[12px] text-[var(--oxy-text-secondary)]">{t.count}</span>}
      </button>
    ))}
  </div>
);
export const Breadcrumbs: React.FC<{ items: { label: string; onClick?: () => void }[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb"><ol className="flex flex-wrap items-center gap-1 text-[13px]">
    {items.map((i, idx) => (
      <li key={i.label} className="flex items-center gap-1">
        {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[var(--oxy-text-muted)]" aria-hidden />}
        {idx < items.length - 1 ? <button onClick={i.onClick} className={cx("rounded text-[var(--oxy-text-link)] hover:underline", FOCUS)}>{i.label}</button> : <span aria-current="page" className="text-[var(--oxy-text-primary)]">{i.label}</span>}
      </li>
    ))}
  </ol></nav>
);
export const Pagination: React.FC<{ page: number; pages: number; onChange: (p: number) => void; total?: string }> = ({ page, pages, onChange, total }) => (
  <nav aria-label="Pagination" className="flex items-center justify-between gap-3 text-[13px]">
    <span className="text-[var(--oxy-text-muted)]">{total}</span>
    <div className="flex items-center gap-1">
      <IconButton label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)} className="!h-8 !w-8"><ChevronLeft className="h-4 w-4" /></IconButton>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button key={p} aria-current={p === page ? "page" : undefined} onClick={() => onChange(p)} className={cx("h-8 min-w-8 rounded-[var(--oxy-radius-sm)] px-2 font-medium", FOCUS, p === page ? "bg-[var(--oxy-action-bg)] text-white" : "text-[var(--oxy-text-secondary)] hover:bg-[var(--oxy-surface-sunken)]")}>{p}</button>
      ))}
      <IconButton label="Next page" disabled={page === pages} onClick={() => onChange(page + 1)} className="!h-8 !w-8"><ChevronRight className="h-4 w-4" /></IconButton>
    </div>
  </nav>
);
export const Stepper: React.FC<{ steps: string[]; current: number }> = ({ steps, current }) => (
  <ol className="flex items-center gap-2 overflow-x-auto" aria-label="Progress">
    {steps.map((s, i) => (
      <li key={s} aria-current={i === current ? "step" : undefined} className="flex shrink-0 items-center gap-2">
        <span className={cx("flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold", i < current ? "bg-[#067647] text-white" : i === current ? "bg-[var(--oxy-action-bg)] text-white" : "bg-[var(--oxy-surface-sunken)] text-[var(--oxy-text-muted)]")}>{i < current ? <Check className="h-4 w-4" aria-label="Done" /> : i + 1}</span>
        <span className={cx("text-[13px]", i === current ? "font-semibold text-[var(--oxy-text-primary)]" : "text-[var(--oxy-text-muted)]")}>{s}</span>
        {i < steps.length - 1 && <span className="h-px w-6 bg-[var(--oxy-border-strong)]" aria-hidden />}
      </li>
    ))}
  </ol>
);
export const ProgressBar: React.FC<{ value: number; label?: string }> = ({ value, label }) => (
  <div><div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 overflow-hidden rounded-full bg-[var(--oxy-surface-sunken)]"><div className="h-full rounded-full bg-[var(--oxy-action-bg)]" style={{ width: `${value}%` }} /></div></div>
);

/* ---------------------------------------------------------------- Status / badges */
const ICONS: Record<StatusIcon, React.ComponentType<{ className?: string }>> = {
  dot: Circle, search: Search, star: Star, calendar: Calendar, file: FileText, send: Send, check: CheckCircle2, badge: BadgeCheck,
  x: XCircle, pause: Pause, undo: Undo2, clock: Clock, edit: PenLine, lock: Lock, alert: AlertTriangle, ban: Ban,
};
export const StatusPill: React.FC<{ def: StatusDef; size?: "sm" | "md" }> = ({ def, size = "md" }) => {
  const t = toneStyles[def.tone]; const I = ICONS[def.icon];
  return <span style={{ color: t.fg, background: t.bg }} className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full font-medium", size === "sm" ? "h-5 px-2 text-[12px]" : "h-6 px-2.5 text-[13px]")}><I className="h-3.5 w-3.5" aria-hidden />{def.label}</span>;
};
export const Chip: React.FC<{ children: React.ReactNode; onRemove?: () => void }> = ({ children, onRemove }) => (
  <span className="inline-flex h-6 items-center gap-1 rounded-full bg-[var(--oxy-surface-sunken)] px-2.5 text-[13px] text-[var(--oxy-text-primary)]">{children}
    {onRemove && <button aria-label={`Remove ${children}`} onClick={onRemove} className={cx("rounded-full", FOCUS)}><X className="h-3 w-3" /></button>}</span>
);
const AV = ["#3538CD", "#5925DC", "#067647", "#026AA2", "#8A5F0E", "#A0212C"];
export const Avatar: React.FC<{ name: string; size?: number }> = ({ name, size = 32 }) => {
  const init = name.split(" ").filter(Boolean).slice(0, 2).map((s) => s[0]).join("").toUpperCase();
  const c = AV[[...name].reduce((a, ch) => a + ch.charCodeAt(0), 0) % AV.length];
  return <span title={name} role="img" aria-label={name} style={{ width: size, height: size, background: c, fontSize: size * 0.38 }} className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white">{init}</span>;
};
export const AvatarGroup: React.FC<{ names: string[]; max?: number }> = ({ names, max = 3 }) => (
  <span className="inline-flex -space-x-2">{names.slice(0, max).map((n) => <span key={n} className="rounded-full ring-2 ring-[var(--oxy-surface)]"><Avatar name={n} size={28} /></span>)}
    {names.length > max && <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--oxy-surface-sunken)] text-[12px] font-semibold ring-2 ring-[var(--oxy-surface)]">+{names.length - max}</span>}</span>
);
export const Tooltip: React.FC<{ text: string; children: React.ReactNode }> = ({ text, children }) => (
  <span className="group relative inline-flex">{children}
    <span role="tooltip" className="pointer-events-none absolute -top-9 left-1/2 z-[70] -translate-x-1/2 whitespace-nowrap rounded-[var(--oxy-radius-sm)] bg-[#26282D] px-2.5 py-1 text-[12px] text-white opacity-0 shadow-[var(--oxy-shadow-md)] transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">{text}</span></span>
);
export const Popover: React.FC<{ trigger: string; children: React.ReactNode }> = ({ trigger, children }) => {
  const [o, setO] = useState(false);
  return <div className="relative inline-block"><Button variant="secondary" aria-expanded={o} onClick={() => setO(!o)}>{trigger}</Button>
    {o && <div role="dialog" className="absolute left-0 top-12 z-40 w-72 rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface-raised)] p-4 shadow-[var(--oxy-shadow-lg)]">{children}</div>}</div>;
};

/* ---------------------------------------------------------------- Feedback */
type Tone = "info" | "success" | "warning" | "danger";
const AL: Record<Tone, { c: string; bg: string; I: React.ComponentType<{ className?: string }> }> = {
  info: { c: "#026AA2", bg: "#E0F2FE", I: Info }, success: { c: "#067647", bg: "#EDFCF2", I: CheckCircle2 },
  warning: { c: "#8A5F0E", bg: "#FFF8E6", I: AlertTriangle }, danger: { c: "#A0212C", bg: "#FDECEE", I: ShieldAlert },
};
export const Alert: React.FC<{ tone: Tone; title: string; children?: React.ReactNode; action?: React.ReactNode; onClose?: () => void }> = ({ tone, title, children, action, onClose }) => {
  const a = AL[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} style={{ background: a.bg, color: a.c, borderColor: a.c + "55" }} className="flex items-start gap-3 rounded-[var(--oxy-radius-lg)] border p-3">
      <a.I className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1"><p className="font-semibold">{title}</p>{children && <p className="mt-0.5 text-[13px]">{children}</p>}{action && <div className="mt-2">{action}</div>}</div>
      {onClose && <button aria-label="Dismiss" onClick={onClose} className={cx("rounded", FOCUS)}><X className="h-4 w-4" /></button>}
    </div>
  );
};
export const Banner: React.FC<{ tone: Tone; children: React.ReactNode; action?: React.ReactNode }> = ({ tone, children, action }) => {
  const a = AL[tone];
  return <div style={{ background: a.bg, color: a.c }} className="flex flex-wrap items-center gap-3 rounded-[var(--oxy-radius-md)] px-4 py-2.5"><a.I className="h-4 w-4 shrink-0" aria-hidden /><span className="flex-1 font-medium">{children}</span>{action}</div>;
};
export const ToastCard: React.FC<{ tone: Tone; text: string; onUndo?: () => void }> = ({ tone, text, onUndo }) => {
  const a = AL[tone];
  return <div role="status" className="flex w-full max-w-sm items-center gap-3 rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface-raised)] p-3 shadow-[var(--oxy-shadow-lg)]"><a.I className="h-5 w-5 shrink-0" aria-hidden /><span className="flex-1 text-[var(--oxy-text-primary)]" style={{ }}>{text}</span>{onUndo && <button onClick={onUndo} className={cx("rounded font-semibold text-[var(--oxy-text-brand)]", FOCUS)}>Undo</button>}</div>;
};
export const Skeleton: React.FC<{ className?: string }> = ({ className }) => <span aria-hidden className={cx("block animate-pulse rounded-[var(--oxy-radius-sm)] bg-[var(--oxy-border)]", className)} />;
export const EmptyState: React.FC<{ title: string; why: string; action?: React.ReactNode; icon?: React.ReactNode }> = ({ title, why, action, icon }) => (
  <div className="flex flex-col items-center gap-2 rounded-[var(--oxy-radius-lg)] border border-dashed border-[var(--oxy-border-strong)] px-6 py-10 text-center">
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--oxy-surface-sunken)] text-[var(--oxy-text-muted)]">{icon ?? <Inbox className="h-6 w-6" aria-hidden />}</span>
    <p className="text-[16px] font-semibold text-[var(--oxy-text-primary)]">{title}</p><p className="max-w-sm text-[var(--oxy-text-muted)]">{why}</p>{action && <div className="mt-2">{action}</div>}
  </div>
);
export const ErrorState: React.FC<{ title?: string; detail?: string; onRetry?: () => void; denied?: boolean }> = ({ title, detail, onRetry, denied }) => (
  <div role="alert" className="flex flex-col items-center gap-2 rounded-[var(--oxy-radius-lg)] border border-[#BF2734]/30 bg-[var(--oxy-surface)] px-6 py-10 text-center">
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDECEE] text-[#A0212C]">{denied ? <Lock className="h-6 w-6" /> : <AlertTriangle className="h-6 w-6" />}</span>
    <p className="text-[16px] font-semibold text-[var(--oxy-text-primary)]">{title ?? (denied ? "You don't have access to this" : "We couldn't load this")}</p>
    <p className="max-w-sm text-[var(--oxy-text-muted)]">{detail ?? (denied ? "Ask your TA head to add the Recruiter role to your account." : "Check your connection and try again. Your changes are safe.")}</p>
    {!denied && <Button variant="secondary" icon={<RotateCcw className="h-4 w-4" />} onClick={onRetry} className="mt-2">Try again</Button>}
  </div>
);

/* ---------------------------------------------------------------- Surfaces */
export const Card: React.FC<{ children: React.ReactNode; className?: string; title?: string; action?: React.ReactNode; padded?: boolean }> = ({ children, className, title, action, padded = true }) => (
  <section className={cx("rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface)] shadow-[var(--oxy-shadow-xs)]", className)}>
    {(title || action) && <header className="flex items-center justify-between gap-2 border-b border-[var(--oxy-border)] px-4 py-3"><h3 className="text-[16px] font-semibold text-[var(--oxy-text-primary)]">{title}</h3>{action}</header>}
    <div className={padded ? "p-4" : ""}>{children}</div>
  </section>
);
export const Modal: React.FC<{ open: boolean; title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode }> = ({ open, title, onClose, children, footer }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) ref.current?.focus(); const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal aria-label={title} onMouseDown={(e) => e.stopPropagation()} className="max-h-[90vh] w-full overflow-auto rounded-t-[var(--oxy-radius-xl)] bg-[var(--oxy-surface-raised)] shadow-[var(--oxy-shadow-xl)] outline-none sm:max-w-lg sm:rounded-[var(--oxy-radius-xl)]">
        <header className="flex items-center justify-between border-b border-[var(--oxy-border)] px-5 py-4"><h2 className="text-[18px] font-semibold text-[var(--oxy-text-primary)]">{title}</h2><IconButton label="Close" onClick={onClose}><X className="h-5 w-5" /></IconButton></header>
        <div className="px-5 py-4">{children}</div>
        {footer && <footer className="flex flex-wrap justify-end gap-2 border-t border-[var(--oxy-border)] px-5 py-3">{footer}</footer>}
      </div>
    </div>
  );
};
export const Drawer: React.FC<{ open: boolean; title: string; onClose: () => void; children: React.ReactNode }> = ({ open, title, onClose, children }) => {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, [onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 bg-black/30" onMouseDown={onClose}>
      <aside role="dialog" aria-modal aria-label={title} onMouseDown={(e) => e.stopPropagation()} className="absolute inset-y-0 right-0 flex w-full flex-col bg-[var(--oxy-surface-raised)] shadow-[var(--oxy-shadow-xl)] sm:w-[440px]">
        <header className="flex items-center justify-between border-b border-[var(--oxy-border)] px-5 py-4"><h2 className="text-[18px] font-semibold text-[var(--oxy-text-primary)]">{title}</h2><IconButton label="Close drawer" onClick={onClose}><X className="h-5 w-5" /></IconButton></header>
        <div className="flex-1 overflow-auto p-5">{children}</div>
      </aside>
    </div>
  );
};
/** Reason-capture dialog for reject / hold. Reason is required to confirm. */
export const ReasonDialog: React.FC<{ open: boolean; title: string; reasons: string[]; confirmLabel: string; danger?: boolean; onClose: () => void; onConfirm: (reason: string, note: string) => void }> = ({ open, title, reasons, confirmLabel, danger, onClose, onConfirm }) => {
  const [reason, setReason] = useState(""); const [note, setNote] = useState("");
  useEffect(() => { if (open) { setReason(""); setNote(""); } }, [open]);
  return (
    <Modal open={open} title={title} onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant={danger ? "danger" : "primary"} disabled={!reason} onClick={() => onConfirm(reason, note)}>{confirmLabel}</Button></>}>
      <div className="flex flex-col gap-4">
        <Field label="Reason" required hint={reason ? undefined : "Pick a reason to continue"}>{(id) => <Select id={id} value={reason} onChange={(e) => setReason(e.target.value)} options={["", ...reasons]} />}</Field>
        <Field label="Note (optional)">{(id) => <TextArea id={id} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add context for the next person" />}</Field>
      </div>
    </Modal>
  );
};
export const ConfirmDialog: React.FC<{ open: boolean; title: string; body: string; confirmLabel: string; danger?: boolean; onClose: () => void; onConfirm: () => void }> = ({ open, title, body, confirmLabel, danger, onClose, onConfirm }) => (
  <Modal open={open} title={title} onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>{confirmLabel}</Button></>}><p>{body}</p></Modal>
);

/* ---------------------------------------------------------------- Data viz */
export const KpiTile: React.FC<{ label: string; value: string; trend?: { dir: "up" | "down"; text: string; good?: boolean }; spark?: number[] }> = ({ label, value, trend, spark }) => (
  <div className="rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface)] p-4 shadow-[var(--oxy-shadow-xs)]">
    <p className="text-[13px] text-[var(--oxy-text-muted)]">{label}</p>
    <div className="mt-1 flex items-end justify-between gap-2">
      <p className="text-[28px] font-bold leading-9 tabular-nums text-[var(--oxy-text-primary)]">{value}</p>
      {spark && <Sparkline data={spark} />}
    </div>
    {trend && <p className={cx("mt-1 inline-flex items-center gap-1 text-[13px] font-medium", trend.good === false ? "text-[#A0212C]" : "text-[#067647]")}>{trend.dir === "up" ? <ArrowUp className="h-3.5 w-3.5" aria-label="Up" /> : <ArrowDown className="h-3.5 w-3.5" aria-label="Down" />}{trend.text}</p>}
  </div>
);
export const Sparkline: React.FC<{ data: number[]; color?: string }> = ({ data, color = "#444CE7" }) => {
  const w = 72, h = 28, max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((d, i) => `${(i / (data.length - 1)) * w},${h - 2 - ((d - min) / (max - min || 1)) * (h - 4)}`).join(" ");
  return <svg width={w} height={h} aria-hidden><polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
};
export const FunnelChart: React.FC<{ stages: { label: string; count: number }[] }> = ({ stages }) => {
  const max = stages[0]?.count || 1;
  return (
    <ul className="flex flex-col gap-2" aria-label="Hiring funnel">
      {stages.map((s, i) => {
        const conv = i > 0 ? Math.round((s.count / stages[i - 1].count) * 100) : null;
        return (
          <li key={s.label} className="grid grid-cols-[110px_1fr_90px] items-center gap-3 text-[13px]">
            <span className="text-[var(--oxy-text-secondary)]">{s.label}</span>
            <span className="h-7 overflow-hidden rounded-[var(--oxy-radius-sm)] bg-[var(--oxy-surface-sunken)]"><span className="flex h-full items-center justify-end rounded-[var(--oxy-radius-sm)] bg-[#444CE7] px-2 font-semibold tabular-nums text-white" style={{ width: `${Math.max(12, (s.count / max) * 100)}%`, opacity: 1 - i * 0.09 }}>{s.count}</span></span>
            <span className="text-right tabular-nums text-[var(--oxy-text-muted)]">{conv === null ? "—" : `${conv}% passed`}</span>
          </li>
        );
      })}
    </ul>
  );
};
export const BarChart: React.FC<{ data: { label: string; value: number; tone?: string }[] }> = ({ data }) => {
  const max = Math.max(...data.map((d) => d.value));
  return <div className="flex h-36 items-end gap-3" role="img" aria-label={data.map((d) => `${d.label} ${d.value}`).join(", ")}>
    {data.map((d) => <div key={d.label} className="flex flex-1 flex-col items-center gap-1"><span className="text-[12px] font-semibold tabular-nums text-[var(--oxy-text-primary)]">{d.value}</span><div className="w-full rounded-t-[var(--oxy-radius-sm)]" style={{ height: `${(d.value / max) * 100}px`, background: d.tone ?? "#444CE7" }} /><span className="text-[12px] text-[var(--oxy-text-muted)]">{d.label}</span></div>)}
  </div>;
};
export const DonutChart: React.FC<{ data: { label: string; value: number; color: string }[] }> = ({ data }) => {
  const total = data.reduce((a, d) => a + d.value, 0); let acc = 0; const r = 40, c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-4">
      <svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label={data.map((d) => `${d.label} ${d.value}`).join(", ")}>
        {data.map((d) => { const len = (d.value / total) * c; const el = <circle key={d.label} cx="52" cy="52" r={r} fill="none" stroke={d.color} strokeWidth="14" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-acc} transform="rotate(-90 52 52)" />; acc += len; return el; })}
        <text x="52" y="57" textAnchor="middle" className="fill-[var(--oxy-text-primary)] text-[18px] font-bold">{total}</text>
      </svg>
      <ul className="flex flex-col gap-1 text-[13px]">{data.map((d) => <li key={d.label} className="flex items-center gap-2"><span className="h-3 w-3 rounded-sm" style={{ background: d.color }} aria-hidden />{d.label} <span className="tabular-nums text-[var(--oxy-text-muted)]">{Math.round((d.value / total) * 100)}%</span></li>)}</ul>
    </div>
  );
};

/* ---------------------------------------------------------------- Data table */
export interface Column<T> { key: string; header: string; render: (r: T) => React.ReactNode; sortValue?: (r: T) => string | number; hideOnMobile?: boolean; width?: string }
export function DataTable<T extends { id: string }>({ rows, columns, density, selectable, onRowClick, bulkActions, mobileTitle }: {
  rows: T[]; columns: Column<T>[]; density: "Comfortable" | "Compact"; selectable?: boolean; onRowClick?: (r: T) => void;
  bulkActions?: { label: string; onClick: (ids: string[]) => void }[]; mobileTitle: (r: T) => React.ReactNode;
}) {
  const [sort, setSort] = useState<{ k: string; d: 1 | -1 } | null>(null);
  const [sel, setSel] = useState<string[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [colMenu, setColMenu] = useState(false);
  const cols = columns.filter((c) => !hidden.includes(c.key));
  const sorted = [...rows].sort((a, b) => { if (!sort) return 0; const c = columns.find((x) => x.key === sort.k); const av = c?.sortValue?.(a) ?? "", bv = c?.sortValue?.(b) ?? ""; return av < bv ? -sort.d : av > bv ? sort.d : 0; });
  const all = sel.length === rows.length && rows.length > 0;
  const py = density === "Compact" ? "py-1.5" : "py-3.5";
  return (
    <div className="relative">
      <div className="mb-2 flex justify-end"><div className="relative"><Button variant="ghost" size="sm" aria-expanded={colMenu} onClick={() => setColMenu(!colMenu)}>Columns</Button>
        {colMenu && <div className="absolute right-0 z-40 mt-1 w-48 rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface-raised)] p-3 shadow-[var(--oxy-shadow-lg)]"><div className="flex flex-col gap-2">{columns.map((c) => <Checkbox key={c.key} checked={!hidden.includes(c.key)} onChange={(on) => setHidden(on ? hidden.filter((h) => h !== c.key) : [...hidden, c.key])} label={c.header} />)}</div></div>}</div></div>
      {sel.length > 0 && bulkActions && (
        <div role="region" aria-label="Bulk actions" className="sticky top-0 z-20 mb-2 flex flex-wrap items-center gap-2 rounded-[var(--oxy-radius-md)] bg-[#2D3282] px-4 py-2 text-white">
          <span className="font-semibold">{sel.length} selected</span>
          {bulkActions.map((b) => <button key={b.label} onClick={() => { b.onClick(sel); setSel([]); }} className={cx("h-8 rounded-[var(--oxy-radius-sm)] bg-white/15 px-3 text-[13px] font-medium hover:bg-white/25", FOCUS)}>{b.label}</button>)}
          <button onClick={() => setSel([])} className={cx("ml-auto text-[13px] underline", FOCUS)}>Clear</button>
        </div>
      )}
      {/* desktop table */}
      <div className="overflow-auto rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] max-md:hidden">
        <table className="w-full border-collapse text-left">
          <thead className="sticky top-0 z-10 bg-[var(--oxy-table-head)]"><tr>
            {selectable && <th className="w-10 px-3"><Checkbox checked={all} indeterminate={sel.length > 0 && !all} onChange={(c) => setSel(c ? rows.map((r) => r.id) : [])} label="" /></th>}
            {cols.map((c) => (
              <th key={c.key} scope="col" aria-sort={sort?.k === c.key ? (sort.d === 1 ? "ascending" : "descending") : undefined} className="whitespace-nowrap px-3 py-3.5 text-left text-[14px] font-bold text-[var(--oxy-text-primary)]" style={{ width: c.width }}>
                {c.sortValue ? <button onClick={() => setSort(sort?.k === c.key ? { k: c.key, d: (sort.d * -1) as 1 | -1 } : { k: c.key, d: 1 })} className={cx("inline-flex items-center gap-1 rounded font-bold", FOCUS)}>{c.header}{sort?.k === c.key ? (sort.d === 1 ? <ArrowUp className="h-3.5 w-3.5 text-[#444CE7]" /> : <ArrowDown className="h-3.5 w-3.5 text-[#444CE7]" />) : <ArrowUpDown className="h-3.5 w-3.5 text-[#98A2B3]" />}</button> : c.header}
              </th>
            ))}<th className="w-10" />
          </tr></thead>
          <tbody>{sorted.map((r) => (
            <tr key={r.id} onClick={() => onRowClick?.(r)} className={cx("group border-t border-[var(--oxy-border)] bg-[var(--oxy-surface)] hover:bg-[#F8F7FF]", onRowClick && "cursor-pointer", sel.includes(r.id) && "!bg-[#EEF4FF]")}>
              {selectable && <td className="px-3" onClick={(e) => e.stopPropagation()}><Checkbox checked={sel.includes(r.id)} onChange={(c) => setSel(c ? [...sel, r.id] : sel.filter((x) => x !== r.id))} label="" /></td>}
              {cols.map((c) => <td key={c.key} className={cx("px-3", py)}>{c.render(r)}</td>)}
              <td className="px-2" onClick={(e) => e.stopPropagation()}><span className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"><IconButton label="Row actions" className="!h-8 !w-8"><MoreHorizontal className="h-4 w-4" /></IconButton></span></td>
            </tr>))}</tbody>
        </table>
      </div>
      {/* mobile: rows collapse into cards */}
      <ul className="flex flex-col gap-2 md:hidden">
        {sorted.map((r) => (
          <li key={r.id}><button onClick={() => onRowClick?.(r)} className={cx("w-full rounded-[var(--oxy-radius-lg)] border border-[var(--oxy-border)] bg-[var(--oxy-surface)] p-3 text-left", FOCUS)}>
            <div className="font-semibold text-[var(--oxy-text-primary)]">{mobileTitle(r)}</div>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[13px]">{columns.filter((c) => !c.hideOnMobile).map((c) => <div key={c.key}><dt className="text-[12px] text-[var(--oxy-text-muted)]">{c.header}</dt><dd>{c.render(r)}</dd></div>)}</dl>
          </button></li>
        ))}
      </ul>
    </div>
  );
}
export const FilterBar: React.FC<{ chips: string[]; onRemove: (c: string) => void; onClear: () => void; children?: React.ReactNode }> = ({ chips, onRemove, onClear, children }) => (
  <div className="flex flex-wrap items-center gap-2">{children}{chips.map((c) => <Chip key={c} onRemove={() => onRemove(c)}>{c}</Chip>)}{chips.length > 0 && <button onClick={onClear} className={cx("rounded px-1 text-[13px] font-medium text-[var(--oxy-text-link)] hover:underline", FOCUS)}>Clear all</button>}</div>
);

/* ---------------------------------------------------------------- Kanban */
export interface KCard { id: string; title: string; sub: string; days: number; flags?: ("Duplicate" | "Rehire" | "Referral")[] }
export const Kanban: React.FC<{ columns: { key: string; label: string; wip?: number }[]; cards: Record<string, KCard[]>; onMove: (id: string, from: string, to: string) => void }> = ({ columns, cards, onMove }) => {
  const [drag, setDrag] = useState<{ id: string; from: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {columns.map((col) => (
        <section key={col.key} aria-label={col.label} onDragOver={(e) => { e.preventDefault(); setOver(col.key); }} onDragLeave={() => setOver(null)} onDrop={() => { if (drag && drag.from !== col.key) onMove(drag.id, drag.from, col.key); setDrag(null); setOver(null); }}
          className={cx("w-[272px] shrink-0 rounded-[var(--oxy-radius-lg)] bg-[var(--oxy-surface-sunken)] p-2", over === col.key && "outline outline-2 outline-[var(--oxy-action-bg)]")}>
          <header className="flex items-center justify-between px-2 py-1.5"><h4 className="font-semibold text-[var(--oxy-text-primary)]">{col.label}</h4>
            <span className={cx("rounded-full px-2 text-[12px] font-semibold", col.wip && (cards[col.key]?.length ?? 0) > col.wip ? "bg-[#FDECEE] text-[#A0212C]" : "bg-[var(--oxy-surface)] text-[var(--oxy-text-secondary)]")}>{cards[col.key]?.length ?? 0}{col.wip ? ` / ${col.wip}` : ""}</span></header>
          <ul className="flex min-h-[48px] flex-col gap-2">
            {(cards[col.key] ?? []).map((c) => (
              <li key={c.id} draggable onDragStart={() => setDrag({ id: c.id, from: col.key })} className="cursor-grab rounded-[var(--oxy-radius-md)] border border-[var(--oxy-border)] bg-[var(--oxy-surface)] p-3 shadow-[var(--oxy-shadow-xs)] active:cursor-grabbing">
                <div className="flex items-center gap-2"><Avatar name={c.title} size={24} /><p className="truncate font-semibold text-[var(--oxy-text-primary)]">{c.title}</p></div>
                <p className="mt-1 truncate text-[13px] text-[var(--oxy-text-muted)]">{c.sub}</p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <span className={cx("inline-flex items-center gap-1 text-[12px] font-medium", c.days > 14 ? "text-[#A0212C]" : c.days > 7 ? "text-[#8A5F0E]" : "text-[var(--oxy-text-muted)]")}><Clock className="h-3 w-3" aria-hidden />{c.days}d in stage{c.days > 14 && " (overdue)"}</span>
                  {c.flags?.map((f) => <span key={f} className="rounded bg-[#FFF8E6] px-1.5 text-[12px] font-medium text-[#8A5F0E]">{f}</span>)}
                </div>
                <div className="mt-2 flex gap-1 sm:hidden" aria-label="Move to">{columns.filter((x) => x.key !== col.key).slice(0, 2).map((x) => <button key={x.key} onClick={() => onMove(c.id, col.key, x.key)} className={cx("h-8 rounded border border-[var(--oxy-border-strong)] px-2 text-[12px]", FOCUS)}>→ {x.label}</button>)}</div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

/* ---------------------------------------------------------------- Timeline / comments */
export const Timeline: React.FC<{ items: { who: string; what: string; when: string }[] }> = ({ items }) => (
  <ol className="relative flex flex-col gap-4 border-l border-[var(--oxy-border-strong)] pl-5" aria-label="Activity">
    {items.map((i, idx) => <li key={idx} className="relative"><span className="absolute -left-[26px] top-1 h-3 w-3 rounded-full border-2 border-[var(--oxy-surface)] bg-[var(--oxy-action-bg)]" aria-hidden />
      <p className="text-[var(--oxy-text-primary)]"><span className="font-semibold">{i.who}</span> {i.what}</p><p className="text-[12px] text-[var(--oxy-text-muted)]">{i.when}</p></li>)}
  </ol>
);
export const Comments: React.FC<{ items: { who: string; text: string; when: string }[]; people: string[]; onAdd: (t: string) => void }> = ({ items, people, onAdd }) => {
  const [t, setT] = useState(""); const m = /@(\w*)$/.exec(t);
  const sugg = m ? people.filter((p) => p.toLowerCase().startsWith(m[1].toLowerCase())).slice(0, 4) : [];
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">{items.map((c, i) => <li key={i} className="flex gap-2"><Avatar name={c.who} size={28} /><div className="min-w-0"><p><span className="font-semibold text-[var(--oxy-text-primary)]">{c.who}</span> <span className="text-[12px] text-[var(--oxy-text-muted)]">{c.when}</span></p><p>{c.text.split(/(@\w+ ?\w*)/).map((s, j) => s.startsWith("@") ? <span key={j} className="rounded bg-[#EEF4FF] px-1 font-medium text-[#3538CD]">{s}</span> : s)}</p></div></li>)}</ul>
      <div className="relative"><TextArea value={t} onChange={(e) => setT(e.target.value)} placeholder="Write a note. Type @ to mention someone" aria-label="Add a note" />
        {sugg.length > 0 && <Menu items={sugg} onPick={(p) => setT(t.replace(/@\w*$/, `@${p} `))} className="left-2 top-full mt-1" />}</div>
      <div className="flex justify-end"><Button size="sm" disabled={!t.trim()} onClick={() => { onAdd(t); setT(""); }}>Add note</Button></div>
    </div>
  );
};
