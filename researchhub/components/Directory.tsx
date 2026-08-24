"use client";

import { useEffect, useState } from "react";
import { Search, MapPin, ChevronRight, Bookmark, Check, GraduationCap } from "lucide-react";
import { Card, Badge, Avatar, TextInput, Select, Toggle, RatingSummary } from "@/components/ui";
import { api } from "@/lib/api";
import { INK, GRAY, BORDER, GOLD, DEPARTMENTS, RESEARCH_AREAS } from "@/lib/theme";

type Supervisor = {
  id: string; name: string; designation: string; department: string;
  researchAreas: string; bio: string; acceptingStudents: boolean;
  rating: { avg: number; count: number };
};

function SupervisorCard({ sup, saved, onToggleSave, onOpen, allowSave }: { sup: Supervisor; saved: boolean; onToggleSave: (id: string) => void; onOpen: (s: Supervisor) => void; allowSave: boolean }) {
  const areas = (sup.researchAreas || "").split(",").map((a) => a.trim()).filter(Boolean);
  return (
    <Card className="p-6 flex flex-col hover:shadow-md transition-shadow">
      <div className="flex justify-end mb-2">
        {sup.acceptingStudents ? <Badge tone="green" icon={Check}>Accepting</Badge> : <Badge tone="mute">Not Accepting</Badge>}
      </div>
      <div className="flex flex-col items-center text-center">
        <Avatar name={sup.name} size={64} />
        <div className="serif font-bold text-[17px] mt-3" style={{ color: INK }}>{sup.name}</div>
        <div className="sans text-[13px] mt-0.5" style={{ color: "#4B5163" }}>{sup.designation}</div>
        <div className="sans text-[12.5px] flex items-center gap-1 mt-0.5" style={{ color: "#9AA0AE" }}><MapPin size={11} /> {sup.department}</div>
        <div className="mt-1.5"><RatingSummary stat={sup.rating} /></div>
      </div>
      <p className="sans text-[13px] mt-4 leading-relaxed line-clamp-3" style={{ color: "#4B5163" }}>{sup.bio}</p>
      <div className="flex flex-wrap gap-1.5 mt-4">{areas.slice(0, 2).map((a) => <Badge key={a} tone="peach">{a}</Badge>)}</div>
      <div className="mt-4 pt-4 border-t flex items-center gap-2" style={{ borderColor: BORDER }}>
        <button onClick={() => onOpen(sup)} className="flex-1 sans text-[13px] font-semibold rounded-lg py-2 border flex items-center justify-center gap-1.5" style={{ borderColor: BORDER, color: INK }}>
          View Profile <ChevronRight size={13} />
        </button>
        {allowSave && (
          <button onClick={() => onToggleSave(sup.id)} title={saved ? "Remove bookmark" : "Save profile"} className="w-9 h-9 shrink-0 rounded-lg border flex items-center justify-center" style={{ borderColor: BORDER }}>
            <Bookmark size={15} fill={saved ? GOLD : "none"} color={saved ? GOLD : GRAY} />
          </button>
        )}
      </div>
    </Card>
  );
}

export function Directory({ savedIds, onToggleSave, onOpen, allowSave, title, subtitle }: {
  savedIds: string[]; onToggleSave: (id: string) => void; onOpen: (s: Supervisor) => void; allowSave: boolean; title: string; subtitle: string;
}) {
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("");
  const [area, setArea] = useState("");
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api.searchSupervisors({ q, department: dept, area, accepting })
        .then(setSupervisors)
        .finally(() => setLoading(false));
    }, 250); // debounce search typing
    return () => clearTimeout(t);
  }, [q, dept, area, accepting]);

  return (
    <div className="px-8 py-8 max-w-[1080px] mx-auto">
      <h1 className="serif font-bold text-[26px]" style={{ color: INK }}>{title}</h1>
      <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>{subtitle}</p>

      <Card className="p-4 mt-6 flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[220px]"><TextInput value={q} onChange={(e: any) => setQ(e.target.value)} placeholder="Search by name, bio, or keywords…" icon={Search} /></div>
        <div className="w-48"><Select value={dept} onChange={setDept} options={DEPARTMENTS} placeholder="All Departments" /></div>
        <div className="w-52"><Select value={area} onChange={setArea} options={RESEARCH_AREAS} placeholder="All Research Areas" /></div>
        <div className="flex items-center gap-2 pl-1">
          <Toggle checked={accepting} onChange={setAccepting} />
          <span className="sans text-[13.5px] font-medium" style={{ color: INK }}>Accepting Students</span>
        </div>
        {(q || dept || area || accepting) && (
          <button onClick={() => { setQ(""); setDept(""); setArea(""); setAccepting(false); }} className="sans text-[13px] font-medium" style={{ color: GRAY }}>Clear</button>
        )}
      </Card>

      {loading ? (
        <div className="text-center py-20 sans text-[13.5px]" style={{ color: "#9AA0AE" }}>Loading…</div>
      ) : supervisors.length === 0 ? (
        <div className="text-center py-20">
          <GraduationCap size={34} color="#C6CAD6" className="mx-auto" />
          <div className="serif font-bold text-[18px] mt-3" style={{ color: INK }}>No supervisors found</div>
          <p className="sans text-[13.5px] mt-1" style={{ color: GRAY }}>We couldn't find any faculty matching your current search. Try adjusting your filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {supervisors.map((s) => (
            <SupervisorCard key={s.id} sup={s} saved={savedIds.includes(s.id)} onToggleSave={onToggleSave} onOpen={onOpen} allowSave={allowSave} />
          ))}
        </div>
      )}
    </div>
  );
}
