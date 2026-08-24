"use client";

import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { Card, TextInput, Label, Select, TagPicker, Toggle } from "@/components/ui";
import { api } from "@/lib/api";
import { INK, GRAY, BORDER, NAVY, MUTE_BG, PEACH_TX, TITLES, DEPARTMENTS, RESEARCH_AREAS } from "@/lib/theme";

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="p-6">
      <div className="serif font-bold text-[16px] mb-5" style={{ color: INK }}>{title}</div>
      {children}
    </Card>
  );
}

function PublicationAdder({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState("");
  const items = (value || "").split("\n").map((p) => p.trim()).filter(Boolean);
  const add = () => { if (!text.trim()) return; onChange([...items, text.trim()].join("\n")); setText(""); };
  return (
    <div>
      <div className="space-y-1.5 mb-2">
        {items.map((p, i) => (
          <div key={i} className="flex items-center justify-between sans text-[13px] px-3 py-2 rounded-lg" style={{ background: MUTE_BG, color: "#4B5163" }}>
            {p} <button onClick={() => onChange(items.filter((_, x) => x !== i).join("\n"))}><X size={12} /></button>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder="Title (Year) — Journal" className="flex-1 sans text-[13.5px] border rounded-lg px-3 py-2 outline-none" style={{ borderColor: BORDER }} />
        <button onClick={add} className="sans text-[13px] font-semibold text-white px-4 rounded-lg" style={{ background: PEACH_TX }}>Add</button>
      </div>
    </div>
  );
}

export function MyProfile({ user, onSaved }: { user: any; onSaved: (u: any) => void }) {
  const [f, setF] = useState<any>(user);
  const [saving, setSaving] = useState(false);
  const set = (k: string) => (v: any) => setF((s: any) => ({ ...s, [k]: v }));
  const setE = (k: string) => (e: any) => set(k)(e.target.value);
  const isStudent = user.role === "STUDENT";

  const save = async () => {
    setSaving(true);
    const updated = await api.updateMe(f);
    onSaved(updated);
    setSaving(false);
  };

  return (
    <div className="px-8 py-8 max-w-[720px] mx-auto space-y-5">
      <h1 className="serif font-bold text-[24px]" style={{ color: INK }}>My Profile</h1>

      <SectionCard title="Basic Information">
        <div className="space-y-4">
          <div><Label>Full Name</Label><TextInput value={f.name} onChange={setE("name")} placeholder="e.g. Ayesha Rahman" /></div>
          <div><Label>University</Label><TextInput value={f.university || ""} onChange={setE("university")} placeholder="e.g. University of Dhaka" /></div>
          {!isStudent && (
            <>
              <div><Label>Department</Label><Select value={f.department} onChange={set("department")} options={DEPARTMENTS} placeholder="Select department" /></div>
              <div><Label>Academic Title</Label><Select value={f.designation} onChange={set("designation")} options={TITLES} placeholder="Select title" /></div>
            </>
          )}
          {isStudent && <div><Label>Field of Interest</Label><TextInput value={f.fieldOfInterest || ""} onChange={setE("fieldOfInterest")} placeholder="e.g. Machine Learning" /></div>}
          <div>
            <Label>Biography</Label>
            <textarea rows={3} value={f.bio || ""} onChange={setE("bio")} placeholder="e.g. I'm a final-year CS student interested in applied ML and healthcare data."
              className="w-full sans text-[14px] border rounded-lg outline-none p-3 resize-none focus:shadow-[0_0_0_3px_rgba(20,36,106,0.12)]" style={{ borderColor: BORDER, color: INK }} />
          </div>
        </div>
      </SectionCard>

      {!isStudent ? (
        <SectionCard title="Academic Details">
          <div className="space-y-4">
            <div><Label>Research Areas</Label><TagPicker value={f.researchAreas} onChange={set("researchAreas")} options={RESEARCH_AREAS} /></div>
            <div>
              <Label>Selected Publications</Label>
              <p className="sans text-[12px] -mt-1 mb-2" style={{ color: "#9AA0AE" }}>e.g. "Attention Is All You Need (2017) — NeurIPS"</p>
              <PublicationAdder value={f.publications} onChange={set("publications")} />
            </div>
          </div>
        </SectionCard>
      ) : (
        <SectionCard title="Academic Details">
          <div className="space-y-4">
            <div><Label>Research Interests</Label><TagPicker value={f.researchAreas} onChange={set("researchAreas")} options={RESEARCH_AREAS} tone="navy" /></div>
            <div><Label>Technical Skills</Label><TagPicker value={f.skills} onChange={set("skills")} options={["Python", "R", "C++", "Data Analysis", "MATLAB", "SQL", "PyTorch"]} tone="navy" /></div>
            <div>
              <Label>Project Ideas / Interests</Label>
              <textarea rows={2} value={f.projectIdeas || ""} onChange={setE("projectIdeas")} placeholder="e.g. deep learning for medical imaging, federated learning"
                className="w-full sans text-[14px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
            </div>
          </div>
        </SectionCard>
      )}

      <SectionCard title="Contact & Status">
        <div className="space-y-4">
          {!isStudent && (
            <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: BORDER }}>
              <div>
                <div className="sans text-[14px] font-medium" style={{ color: INK }}>Accepting Students</div>
                <div className="sans text-[12.5px]" style={{ color: "#9AA0AE" }}>Toggle this to show up when students filter for available supervisors.</div>
              </div>
              <Toggle checked={!!f.acceptingStudents} onChange={set("acceptingStudents")} />
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Phone</Label><TextInput value={f.phone || ""} onChange={setE("phone")} placeholder="e.g. 01712345678" /></div>
            <div><Label>Public Contact Email</Label><TextInput value={f.email || ""} onChange={setE("email")} placeholder="public@university.edu" disabled /></div>
          </div>
          {!isStudent && <div><Label>Office Location</Label><TextInput value={f.roomNo || ""} onChange={setE("roomNo")} placeholder="e.g. Room 412, CSE Building" /></div>}
          <div><Label>Personal Website / Lab Page</Label><TextInput value={f.website || ""} onChange={setE("website")} placeholder="https://…" /></div>
        </div>
      </SectionCard>

      <div className="flex justify-end">
        <button onClick={save} disabled={saving} className="sans text-[14px] font-semibold text-white px-5 py-2.5 rounded-lg flex items-center gap-2 disabled:opacity-50" style={{ background: NAVY }}>
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />} Save Changes
        </button>
      </div>
    </div>
  );
}
