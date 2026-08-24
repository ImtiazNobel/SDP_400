"use client";

import { useEffect, useRef, useState } from "react";
import { GraduationCap, ChevronDown, Check, Star, X, Plus } from "lucide-react";
import { NAVY, GOLD, BORDER, GREEN_BG, GREEN_TX, PEACH_BG, PEACH_TX, MUTE_BG, RED_TX, RED_BG, INK, GRAY, gradientFor, initials } from "@/lib/theme";

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <div className="rounded-lg flex items-center justify-center shrink-0" style={{ width: size, height: size, background: NAVY }}>
      <GraduationCap size={size * 0.58} color="white" strokeWidth={2.2} />
    </div>
  );
}

export function Card({ children, className = "", style = {}, onClick }: { children: React.ReactNode; className?: string; style?: React.CSSProperties; onClick?: () => void }) {
  return (
    <div className={`bg-white rounded-2xl border ${className}`} style={{ borderColor: BORDER, boxShadow: "0 1px 2px rgba(20,20,40,0.04)", ...style }} onClick={onClick}>
      {children}
    </div>
  );
}

type Tone = "green" | "peach" | "mute" | "red";
export function Badge({ tone, children, icon: Icon }: { tone: Tone; children: React.ReactNode; icon?: any }) {
  const map: Record<Tone, { bg: string; tx: string }> = {
    green: { bg: GREEN_BG, tx: GREEN_TX },
    peach: { bg: PEACH_BG, tx: PEACH_TX },
    mute: { bg: MUTE_BG, tx: GRAY },
    red: { bg: RED_BG, tx: RED_TX },
  };
  const c = map[tone];
  return (
    <span className="inline-flex items-center gap-1 sans text-[12.5px] font-medium px-2.5 py-1 rounded-full" style={{ background: c.bg, color: c.tx }}>
      {Icon && <Icon size={12} />} {children}
    </span>
  );
}

export function Avatar({ name, size = 44, gradient = false }: { name: string; size?: number; gradient?: boolean }) {
  const g = gradient ? gradientFor(name) : null;
  return (
    <div className="rounded-full flex items-center justify-center shrink-0 serif font-semibold"
      style={{ width: size, height: size, fontSize: size * 0.36, background: g || "#EEF0F6", color: g ? "white" : NAVY }}>
      {initials(name) || "?"}
    </div>
  );
}

export function TextInput({ value, onChange, placeholder, type = "text", icon: Icon, ...rest }: any) {
  return (
    <div className="relative">
      {Icon && <Icon size={15} className="absolute left-3 top-1/2 -translate-y-1/2" color="#9AA0AE" />}
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        className="w-full sans text-[14px] border rounded-lg outline-none py-2.5 transition-shadow focus:shadow-[0_0_0_3px_rgba(20,36,106,0.12)] focus:border-[#14246A]"
        style={{ borderColor: BORDER, color: INK, paddingLeft: Icon ? 34 : 12, paddingRight: 12 }}
        {...rest}
      />
    </div>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return <div className="sans text-[13px] font-medium mb-1.5" style={{ color: "#3A3F55" }}>{children}</div>;
}

export function Select({ value, onChange, options, placeholder }: { value: string; onChange: (v: string) => void; options: string[]; placeholder: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between sans text-[14px] border rounded-lg px-3 py-2.5 outline-none"
        style={{ borderColor: BORDER, color: value ? INK : "#9AA0AE" }}>
        {value || placeholder} <ChevronDown size={15} color="#9AA0AE" />
      </button>
      {open && (
        <div className="absolute z-20 mt-1.5 w-full max-h-56 overflow-y-auto bg-white border rounded-lg shadow-lg py-1" style={{ borderColor: BORDER }}>
          {options.map((o) => (
            <button type="button" key={o} onClick={() => { onChange(o); setOpen(false); }}
              className="w-full text-left sans text-[13.5px] px-3 py-2 flex items-center justify-between"
              style={{ background: value === o ? GOLD : "transparent", color: INK, fontWeight: value === o ? 600 : 400 }}
              onMouseEnter={(e) => { if (value !== o) (e.currentTarget as HTMLElement).style.background = "#F5F5F8"; }}
              onMouseLeave={(e) => { if (value !== o) (e.currentTarget as HTMLElement).style.background = "transparent"; }}>
              {o} {value === o && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function TagPicker({ value, onChange, options, tone = "peach" }: { value: string; onChange: (v: string) => void; options: string[]; tone?: "peach" | "navy" }) {
  const tags = (value || "").split(",").map((t) => t.trim()).filter(Boolean);
  const [custom, setCustom] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const add = (t: string) => { const c = t.trim(); if (c && !tags.includes(c)) onChange([...tags, c].join(", ")); setCustom(""); };
  const remove = (t: string) => onChange(tags.filter((x) => x !== t).join(", "));
  const colors = tone === "peach" ? { bg: PEACH_BG, tx: PEACH_TX } : { bg: "#E4E9FB", tx: NAVY };

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {tags.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 sans text-[12.5px] font-medium px-2.5 py-1 rounded-full" style={{ background: colors.bg, color: colors.tx }}>
            {t} <button type="button" onClick={() => remove(t)}><X size={11} /></button>
          </span>
        ))}
      </div>
      <div className="relative" ref={ref}>
        <button type="button" onClick={() => setOpen((o) => !o)}
          className="w-full flex items-center justify-between sans text-[13.5px] border rounded-lg px-3 py-2.5" style={{ borderColor: BORDER, color: "#9AA0AE" }}>
          Add from list… <ChevronDown size={14} />
        </button>
        {open && (
          <div className="absolute z-20 mt-1.5 w-full max-h-52 overflow-y-auto bg-white border rounded-lg shadow-lg py-1" style={{ borderColor: BORDER }}>
            {options.filter((o) => !tags.includes(o)).map((o) => (
              <button type="button" key={o} onClick={() => { add(o); setOpen(false); }}
                className="w-full text-left sans text-[13px] px-3 py-2" style={{ color: INK }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = "#F5F5F8")}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = "transparent")}>
                {o}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="flex gap-2 mt-2">
        <input value={custom} onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add(custom))}
          placeholder="Or type a custom area…" className="flex-1 sans text-[13.5px] border rounded-lg px-3 py-2 outline-none" style={{ borderColor: BORDER }} />
        <button type="button" onClick={() => add(custom)} className="w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0" style={{ background: NAVY }}>
          <Plus size={15} />
        </button>
      </div>
    </div>
  );
}

export function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="w-10 h-6 rounded-full relative transition-colors shrink-0" style={{ background: checked ? NAVY : "#D8DAE3" }}>
      <span className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all" style={{ left: checked ? 18 : 2 }} />
    </button>
  );
}

export function StarRow({ value = 0, size = 14, color = GOLD }: { value?: number; size?: number; color?: string }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} fill={n <= Math.round(value) ? color : "none"} color={n <= Math.round(value) ? color : "#D8DAE3"} strokeWidth={1.75} />
      ))}
    </div>
  );
}

export function StarPicker({ value = 0, onChange, size = 24 }: { value?: number; onChange: (v: number) => void; size?: number }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => onChange(n)}>
          <Star size={size} fill={n <= (hover || value) ? GOLD : "none"} color={n <= (hover || value) ? GOLD : "#D8DAE3"} strokeWidth={1.75} />
        </button>
      ))}
    </div>
  );
}

export function RatingSummary({ stat, size = 13 }: { stat?: { avg: number; count: number } | null; size?: number }) {
  if (!stat || !stat.count) return <span className="sans text-[12px]" style={{ color: "#B0B4C0" }}>No reviews yet</span>;
  return (
    <div className="flex items-center gap-1.5">
      <StarRow value={stat.avg} size={size} />
      <span className="sans text-[12.5px] font-semibold" style={{ color: INK }}>{stat.avg.toFixed(1)}</span>
      <span className="sans text-[12px]" style={{ color: "#9AA0AE" }}>({stat.count})</span>
    </div>
  );
}
