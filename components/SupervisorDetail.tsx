"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronRight, Briefcase, Check, Mail, Phone, MapPin, Globe, MessageSquare, Bookmark, Loader2 } from "lucide-react";
import { Card, Badge, Avatar, Label, StarPicker, StarRow, RatingSummary } from "@/components/ui";
import { api } from "@/lib/api";
import { INK, GRAY, BORDER, NAVY, GOLD, fmtDay } from "@/lib/theme";

function ReviewsSection({ supervisorId, me, canReview }: { supervisorId: string; me: any; canReview: boolean }) {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const arr = await api.getReviews(supervisorId);
    setReviews(arr);
    setLoading(false);
    const mine = me ? arr.find((r: any) => r.studentId === me.id) : null;
    if (mine) { setRating(mine.rating); setText(mine.text || ""); }
  }, [supervisorId, me]);

  useEffect(() => { load(); }, [load]);

  const myReview = reviews.find((r) => r.studentId === me?.id);
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  const submit = async () => {
    if (!rating) return;
    setSaving(true);
    await api.submitReview(supervisorId, rating, text);
    await load();
    setSaving(false);
    setEditing(false);
  };

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between pb-3 border-b flex-wrap gap-2" style={{ borderColor: BORDER }}>
        <div className="serif font-bold text-[17px]" style={{ color: INK }}>Student Reviews</div>
        {reviews.length > 0 && <RatingSummary stat={{ avg, count: reviews.length }} size={14} />}
      </div>

      {canReview && (
        <div className="mt-4 pb-4 border-b" style={{ borderColor: BORDER }}>
          {!editing && myReview ? (
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StarRow value={myReview.rating} size={15} />
                  <span className="sans text-[12px]" style={{ color: GRAY }}>Your review</span>
                </div>
                <button onClick={() => setEditing(true)} className="sans text-[12.5px] font-semibold" style={{ color: NAVY }}>Edit</button>
              </div>
              {myReview.text && <p className="sans text-[13.5px] mt-2" style={{ color: "#4B5163" }}>{myReview.text}</p>}
            </div>
          ) : (
            <div>
              <Label>{myReview ? "Update your review" : "Leave a review"}</Label>
              <StarPicker value={rating} onChange={setRating} />
              <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="Share your experience working with this supervisor…"
                className="w-full mt-2 sans text-[13.5px] border rounded-lg outline-none p-3 resize-none" style={{ borderColor: BORDER, color: INK }} />
              <div className="flex gap-2 mt-2">
                <button onClick={submit} disabled={!rating || saving} className="sans text-[13px] font-semibold text-white px-4 py-2 rounded-lg disabled:opacity-50 flex items-center gap-1.5" style={{ background: NAVY }}>
                  {saving && <Loader2 size={13} className="animate-spin" />} {myReview ? "Update review" : "Submit review"}
                </button>
                {myReview && (
                  <button onClick={() => { setEditing(false); setRating(myReview.rating); setText(myReview.text || ""); }} className="sans text-[13px] font-medium px-3 py-2" style={{ color: GRAY }}>Cancel</button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 space-y-4">
        {loading ? (
          <div className="sans text-[13px]" style={{ color: "#9AA0AE" }}>Loading reviews…</div>
        ) : reviews.length === 0 ? (
          <p className="sans text-[13px]" style={{ color: "#9AA0AE" }}>No reviews yet{canReview ? " — be the first to leave one." : "."}</p>
        ) : (
          reviews.map((r, i) => (
            <div key={i} className="pb-4 border-b last:border-0 last:pb-0" style={{ borderColor: BORDER }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar name={r.studentName} size={26} gradient />
                  <span className="sans text-[13px] font-semibold" style={{ color: INK }}>{r.studentName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StarRow value={r.rating} size={13} />
                  <span className="sans text-[11px]" style={{ color: "#B0B4C0" }}>{fmtDay(r.ts)}</span>
                </div>
              </div>
              {r.text && <p className="sans text-[13.5px] mt-2" style={{ color: "#4B5163" }}>{r.text}</p>}
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

export function SupervisorDetail({ sup, saved, onToggleSave, onMessage, onBack, allowSave, me, canReview }: {
  sup: any; saved: boolean; onToggleSave: (id: string) => void; onMessage: (s: any) => void; onBack: () => void;
  allowSave: boolean; me: any; canReview: boolean;
}) {
  const areas = (sup.researchAreas || "").split(",").map((a: string) => a.trim()).filter(Boolean);
  const pubs = (sup.publications || "").split("\n").map((p: string) => p.trim()).filter(Boolean);

  return (
    <div className="px-8 py-8 max-w-[900px] mx-auto">
      <button onClick={onBack} className="sans text-[13px] font-medium flex items-center gap-1 mb-4" style={{ color: GRAY }}>
        <ChevronRight size={13} className="rotate-180" /> Back
      </button>
      <Card className="p-7 flex items-start justify-between flex-wrap gap-4">
        <div className="flex items-center gap-5">
          <Avatar name={sup.name} size={76} gradient />
          <div>
            <div className="serif font-bold text-[24px]" style={{ color: INK }}>{sup.name}</div>
            <div className="sans text-[14px] flex items-center gap-1.5 mt-1" style={{ color: "#4B5163" }}><Briefcase size={13} /> {sup.designation}</div>
            {sup.acceptingStudents && <div className="mt-2"><Badge tone="green" icon={Check}>Actively accepting students for research projects</Badge></div>}
          </div>
        </div>
        {allowSave && (
          <div className="flex flex-col gap-2 shrink-0">
            <button onClick={() => onMessage(sup)} className="sans text-[13.5px] font-semibold text-white px-4 py-2.5 rounded-lg flex items-center gap-2 justify-center" style={{ background: NAVY }}>
              <MessageSquare size={14} /> Message Supervisor
            </button>
            <button onClick={() => onToggleSave(sup.id)} className="sans text-[13.5px] font-semibold px-4 py-2.5 rounded-lg border flex items-center gap-2 justify-center" style={{ borderColor: BORDER, color: INK }}>
              <Bookmark size={14} fill={saved ? GOLD : "none"} color={saved ? GOLD : INK} /> {saved ? "Saved" : "Save Profile"}
            </button>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_280px] gap-5 mt-5">
        <div className="space-y-5">
          <Card className="p-6">
            <div className="serif font-bold text-[17px] pb-3 border-b" style={{ color: INK, borderColor: BORDER }}>About</div>
            <p className="sans text-[14px] mt-3 leading-relaxed" style={{ color: "#4B5163" }}>{sup.bio || "No bio provided."}</p>
          </Card>
          <Card className="p-6">
            <div className="serif font-bold text-[17px] pb-3 border-b" style={{ color: INK, borderColor: BORDER }}>Research Focus</div>
            <div className="flex flex-wrap gap-2 mt-3">
              {areas.length ? areas.map((a: string) => <Badge key={a} tone="peach">{a}</Badge>) : <span className="sans text-[13px]" style={{ color: "#9AA0AE" }}>No specific research areas listed.</span>}
            </div>
          </Card>
          {pubs.length > 0 && (
            <Card className="p-6">
              <div className="serif font-bold text-[17px] pb-3 border-b" style={{ color: INK, borderColor: BORDER }}>Selected Publications</div>
              <ul className="mt-3 space-y-2">{pubs.map((p: string, i: number) => <li key={i} className="sans text-[13.5px]" style={{ color: "#4B5163" }}>{p}</li>)}</ul>
            </Card>
          )}
          <ReviewsSection supervisorId={sup.id} me={me} canReview={canReview} />
        </div>
        <Card className="p-6 h-fit">
          <div className="serif font-bold text-[16px]" style={{ color: INK }}>Contact & Details</div>
          {!sup.phone && !sup.email && !sup.roomNo && !sup.website ? (
            <p className="sans text-[13px] mt-3 italic" style={{ color: "#9AA0AE" }}>No contact details provided.</p>
          ) : (
            <div className="mt-3 space-y-2.5">
              {sup.email && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Mail size={13} color={GOLD} /> {sup.email}</div>}
              {sup.phone && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><Phone size={13} color={GOLD} /> {sup.phone}</div>}
              {sup.roomNo && <div className="flex items-center gap-2 sans text-[13px]" style={{ color: "#4B5163" }}><MapPin size={13} color={GOLD} /> {sup.roomNo}</div>}
              {sup.website && <a href={sup.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 sans text-[13px] underline" style={{ color: NAVY }}><Globe size={13} /> Website / Lab page</a>}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
