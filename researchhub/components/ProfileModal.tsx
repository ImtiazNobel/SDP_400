"use client";

import { useEffect, useState } from "react";
import { X, Check, Mail, Phone, MapPin, Globe, GraduationCap, Loader2, UserPlus } from "lucide-react";
import { Avatar, Badge, RatingSummary } from "@/components/ui";
import { api } from "@/lib/api";
import { INK, GOLD, BORDER, NAVY } from "@/lib/theme";

export function ProfileModal({ userId, onClose, viewer, onRecommend }: {
  userId: string; onClose: () => void; viewer: any; onRecommend: (profile: any) => void;
}) {
  const [profile, setProfile] = useState<any>(null);
  const [rating, setRating] = useState<{ avg: number; count: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    setLoading(true);
    api.getUser(userId).then((u) => {
      if (!alive) return;
      setProfile(u);
      setLoading(false);
      if (u.role === "SUPERVISOR") {
        api.getReviews(userId).then((reviews: any[]) => {
          if (!alive) return;
          setRating(reviews.length ? { avg: reviews.reduce((s, r) => s + r.rating, 0) / reviews.length, count: reviews.length } : { avg: 0, count: 0 });
        });
      }
    });
    return () => { alive = false; };
  }, [userId]);

  if (!userId) return null;
  const areas = (profile?.researchAreas || "").split(",").map((a: string) => a.trim()).filter(Boolean);
  const skills = (profile?.skills || "").split(",").map((a: string) => a.trim()).filter(Boolean);
  const isSupervisor = profile?.role === "SUPERVISOR";
  const canRecommend = profile && viewer && viewer.role === "SUPERVISOR" && profile.role === "STUDENT" && viewer.id !== profile.id;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-6" style={{ background: "rgba(20,36,106,0.35)" }} onClick={onClose}>
      <div className="w-full max-w-[460px] bg-white rounded-2xl border max-h-[85vh] overflow-y-auto" style={{ borderColor: BORDER }} onClick={(e) => e.stopPropagation()}>
        {loading || !profile ? (
          <div className="p-10 flex items-center justify-center"><Loader2 size={20} className="animate-spin" color="#9AA0AE" /></div>
        ) : (
          <div className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <Avatar name={profile.name} size={58} gradient />
                <div>
                  <div className="serif font-bold text-[19px]" style={{ color: INK }}>{profile.name}</div>
                  <div className="sans text-[13px] capitalize" style={{ color: "#6B7280" }}>
                    {isSupervisor ? profile.designation : "Student"}{isSupervisor && profile.department ? ` · ${profile.department}` : ""}
                  </div>
                  {isSupervisor && <div className="mt-1"><RatingSummary stat={rating} size={14} /></div>}
                </div>
              </div>
              <button onClick={onClose}><X size={18} color="#9AA0AE" /></button>
            </div>

            {isSupervisor && profile.acceptingStudents && <div className="mt-3"><Badge tone="green" icon={Check}>Actively accepting students</Badge></div>}

            {profile.bio && (
              <div className="mt-4 pt-4 border-t" style={{ borderColor: BORDER }}>
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>About</div>
                <p className="sans text-[13.5px] mt-1.5 leading-relaxed" style={{ color: "#4B5163" }}>{profile.bio}</p>
              </div>
            )}

            {!isSupervisor && profile.university && (
              <div className="mt-3 flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><GraduationCap size={14} color={GOLD} /> {profile.university}</div>
            )}

            {areas.length > 0 && (
              <div className="mt-4">
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>{isSupervisor ? "Research Focus" : "Research Interests"}</div>
                <div className="flex flex-wrap gap-1.5 mt-2">{areas.map((a: string) => <Badge key={a} tone="peach">{a}</Badge>)}</div>
              </div>
            )}

            {!isSupervisor && skills.length > 0 && (
              <div className="mt-4">
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>Technical Skills</div>
                <div className="flex flex-wrap gap-1.5 mt-2">{skills.map((a: string) => <Badge key={a} tone="mute">{a}</Badge>)}</div>
              </div>
            )}

            {!isSupervisor && profile.projectIdeas && (
              <div className="mt-4">
                <div className="sans text-[12px] font-semibold uppercase tracking-wide" style={{ color: "#9AA0AE" }}>Project Ideas / Interests</div>
                <p className="sans text-[13.5px] mt-1.5" style={{ color: "#4B5163" }}>{profile.projectIdeas}</p>
              </div>
            )}

            {(profile.email || profile.phone || profile.roomNo || profile.website) && (
              <div className="mt-4 pt-4 border-t space-y-2" style={{ borderColor: BORDER }}>
                <div className="sans text-[12px] font-semibold uppercase tracking-wide mb-1.5" style={{ color: "#9AA0AE" }}>Contact</div>
                {profile.email && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Mail size={13} color={GOLD} /> {profile.email}</div>}
                {profile.phone && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Phone size={13} color={GOLD} /> {profile.phone}</div>}
                {isSupervisor && profile.roomNo && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><MapPin size={13} color={GOLD} /> {profile.roomNo}</div>}
                {profile.website && <a href={profile.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 sans text-[13px] underline" style={{ color: NAVY }}><Globe size={13} /> Website / Lab page</a>}
              </div>
            )}

            {canRecommend && (
              <button onClick={() => onRecommend(profile)} className="w-full mt-5 sans text-[13.5px] font-semibold rounded-lg py-2.5 border flex items-center justify-center gap-2" style={{ borderColor: BORDER, color: NAVY }}>
                <UserPlus size={14} /> Recommend to another supervisor
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
