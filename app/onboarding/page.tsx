"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, GraduationCap, Briefcase, ArrowRight, ChevronRight } from "lucide-react";
import { Logo, Card, TextInput, Label, Select, TagPicker } from "@/components/ui";
import { api } from "@/lib/api";
import { INK, GRAY, NAVY, BORDER, PEACH_TX, TITLES, DEPARTMENTS, RESEARCH_AREAS } from "@/lib/theme";

type Role = "STUDENT" | "SUPERVISOR";

export default function OnboardingPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && session?.user?.role) router.push("/app");
  }, [status, session, router]);

  if (status === "loading" || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center"><Loader2 size={22} className="animate-spin" color="#9AA0AE" /></div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16" style={{ background: "#F7F8FB" }}>
      <div className="w-full max-w-[420px]">
        <div className="flex justify-center mb-6"><Logo size={44} /></div>
        <Card className="p-8">
          {!role ? (
            <RolePicker onPick={setRole} />
          ) : (
            <ProfileSetup role={role} saving={saving} onBack={() => setRole(null)}
              onSave={async (fields) => {
                setSaving(true);
                await api.updateMe({ role, ...fields });
                await update(); // refresh the session JWT so it picks up the new role
                setSaving(false);
                router.push("/app");
              }} />
          )}
        </Card>
      </div>
    </div>
  );
}

function RolePicker({ onPick }: { onPick: (r: Role) => void }) {
  return (
    <>
      <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>How should we file you?</h1>
      <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>This can't be changed later in this preview</p>
      <div className="grid grid-cols-2 gap-3 mt-6">
        {[
          { role: "STUDENT" as Role, icon: GraduationCap, tone: NAVY, title: "Student" },
          { role: "SUPERVISOR" as Role, icon: Briefcase, tone: PEACH_TX, title: "Supervisor" },
        ].map(({ role, icon: Icon, tone, title }) => (
          <button key={role} onClick={() => onPick(role)} className="border rounded-xl p-5 text-center hover:shadow-md transition-all" style={{ borderColor: BORDER }}>
            <Icon size={22} color={tone} className="mx-auto" />
            <div className="serif font-semibold text-[15px] mt-2" style={{ color: INK }}>{title}</div>
            <div className="flex items-center justify-center gap-1 mt-2 sans text-[11px] uppercase" style={{ color: tone }}>Choose <ChevronRight size={11} /></div>
          </button>
        ))}
      </div>
    </>
  );
}

function ProfileSetup({ role, onSave, onBack, saving }: { role: Role; onSave: (f: any) => void; onBack: () => void; saving: boolean }) {
  const isStudent = role === "STUDENT";
  const [f, setF] = useState<any>(isStudent
    ? { university: "", fieldOfInterest: "", bio: "" }
    : { designation: "", department: "", researchAreas: "", bio: "" });
  const set = (k: string) => (v: any) => setF((s: any) => ({ ...s, [k]: v }));
  const setE = (k: string) => (e: any) => set(k)(e.target.value);

  return (
    <>
      <h1 className="serif font-bold text-[20px] text-center mb-5" style={{ color: INK }}>Set up your {isStudent ? "student" : "supervisor"} profile</h1>
      <div className="space-y-4">
        {isStudent ? (
          <>
            <div><Label>University</Label><TextInput value={f.university} onChange={setE("university")} placeholder="e.g. University of Dhaka" /></div>
            <div><Label>Field of Interest</Label><TextInput value={f.fieldOfInterest} onChange={setE("fieldOfInterest")} placeholder="e.g. Machine Learning" /></div>
          </>
        ) : (
          <>
            <div><Label>Academic Title</Label><Select value={f.designation} onChange={set("designation")} options={TITLES} placeholder="Select title" /></div>
            <div><Label>Department</Label><Select value={f.department} onChange={set("department")} options={DEPARTMENTS} placeholder="Select department" /></div>
            <div><Label>Research Areas</Label><TagPicker value={f.researchAreas} onChange={set("researchAreas")} options={RESEARCH_AREAS} /></div>
          </>
        )}
        <div>
          <Label>Short bio</Label>
          <textarea rows={3} value={f.bio} onChange={setE("bio")} placeholder="e.g. I lead a lab exploring how machines reason under uncertainty."
            className="w-full sans text-[14px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
        </div>
        <div className="flex gap-2">
          <button onClick={onBack} className="flex-1 border rounded-lg py-2.5 sans text-[14px] font-medium" style={{ borderColor: BORDER, color: INK }}>Back</button>
          <button onClick={() => onSave(f)} disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 sans font-semibold text-[14.5px] text-white rounded-lg py-2.5 disabled:opacity-50" style={{ background: NAVY }}>
            {saving && <Loader2 size={14} className="animate-spin" />} Finish setup <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </>
  );
}
