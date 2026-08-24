"use client";

import { useEffect, useState } from "react";
import { X, Search, Check, Loader2 } from "lucide-react";
import { Card, Avatar, TextInput, Label } from "@/components/ui";
import { api } from "@/lib/api";
import { INK, GRAY, BORDER, NAVY, GREEN_BG, GREEN_TX } from "@/lib/theme";

export function RecommendModal({ student, onClose, onSent }: { student: { id: string; name: string }; onClose: () => void; onSent: () => void }) {
  const [supervisors, setSupervisors] = useState<any[]>([]);
  const [targetId, setTargetId] = useState("");
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api.searchSupervisors({ q: search }).then(setSupervisors);
  }, [search]);

  const target = supervisors.find((s) => s.id === targetId);

  const submit = async () => {
    if (!targetId) return;
    setSaving(true);
    await api.sendRecommendation(student.id, targetId, note);
    setSaving(false);
    setDone(true);
    onSent();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6" style={{ background: "rgba(20,36,106,0.4)" }} onClick={onClose}>
      <div className="w-full max-w-[420px] bg-white rounded-2xl border p-6" style={{ borderColor: BORDER }} onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className="text-center py-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: GREEN_BG }}><Check size={22} color={GREEN_TX} /></div>
            <div className="serif font-bold text-[18px]" style={{ color: INK }}>Recommendation sent</div>
            <p className="sans text-[13.5px] mt-1" style={{ color: GRAY }}>{target?.name} will see {student.name} in their Recommendations tab.</p>
            <button onClick={onClose} className="mt-5 sans text-[13.5px] font-semibold text-white rounded-lg py-2.5 px-5" style={{ background: NAVY }}>Done</button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div className="serif font-bold text-[18px]" style={{ color: INK }}>Recommend {student.name}</div>
              <button onClick={onClose}><X size={18} color="#9AA0AE" /></button>
            </div>
            <p className="sans text-[13px] mt-1" style={{ color: GRAY }}>Send this student's profile to a colleague who might be a good fit.</p>

            <div className="mt-4">
              <Label>Recommend to</Label>
              {!targetId ? (
                <>
                  <TextInput value={search} onChange={(e: any) => setSearch(e.target.value)} placeholder="Search supervisors by name or department…" icon={Search} />
                  <div className="mt-2 max-h-44 overflow-y-auto border rounded-lg" style={{ borderColor: BORDER }}>
                    {supervisors.length === 0 && <div className="px-3 py-3 sans text-[13px]" style={{ color: "#9AA0AE" }}>No supervisors found.</div>}
                    {supervisors.map((s) => (
                      <button key={s.id} type="button" onClick={() => setTargetId(s.id)} className="w-full text-left px-3 py-2 flex items-center gap-2.5 hover:bg-[#FAFAFB]">
                        <Avatar name={s.name} size={28} />
                        <div className="min-w-0">
                          <div className="sans text-[13px] font-medium truncate" style={{ color: INK }}>{s.name}</div>
                          <div className="sans text-[11.5px] truncate" style={{ color: "#9AA0AE" }}>{s.department}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between border rounded-lg px-3 py-2 mt-1" style={{ borderColor: BORDER }}>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={target?.name} size={28} />
                    <div>
                      <div className="sans text-[13px] font-medium" style={{ color: INK }}>{target?.name}</div>
                      <div className="sans text-[11.5px]" style={{ color: "#9AA0AE" }}>{target?.department}</div>
                    </div>
                  </div>
                  <button onClick={() => setTargetId("")} className="sans text-[12px] font-medium" style={{ color: NAVY }}>Change</button>
                </div>
              )}
            </div>

            <div className="mt-4">
              <Label>Note (optional)</Label>
              <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Strong background in ML, would be a great fit for your lab."
                className="w-full mt-1 sans text-[13.5px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
            </div>

            <button onClick={submit} disabled={!targetId || saving} className="w-full mt-4 sans text-[14px] font-semibold text-white rounded-lg py-2.5 disabled:opacity-50 flex items-center justify-center gap-2" style={{ background: NAVY }}>
              {saving && <Loader2 size={14} className="animate-spin" />} Send Recommendation
            </button>
          </>
        )}
      </div>
    </div>
  );
}
