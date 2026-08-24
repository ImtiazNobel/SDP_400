"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import { Card, Avatar } from "@/components/ui";
import { INK, GRAY, BORDER, NAVY, fmtDay } from "@/lib/theme";

export function Recommendations({ received, sent, onViewProfile, onMessage }: {
  received: any[]; sent: any[]; onViewProfile: (id: string) => void; onMessage: (r: any) => void;
}) {
  const [tab, setTab] = useState<"received" | "sent">("received");
  const list = tab === "received" ? received : sent;

  return (
    <div className="px-8 py-8 max-w-[720px] mx-auto">
      <h1 className="serif font-bold text-[24px]" style={{ color: INK }}>Recommendations</h1>
      <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>Students recommended between supervisors.</p>

      <div className="flex gap-1 mt-5 border-b" style={{ borderColor: BORDER }}>
        {(["received", "sent"] as const).map((k) => (
          <button key={k} onClick={() => setTab(k)} className="sans text-[13.5px] px-4 py-2 -mb-px border-b-2 transition-colors capitalize"
            style={{ borderColor: tab === k ? NAVY : "transparent", color: tab === k ? INK : GRAY, fontWeight: tab === k ? 600 : 500 }}>
            {k} {k === "received" && received.length > 0 && `(${received.length})`}
          </button>
        ))}
      </div>

      <div className="space-y-3 mt-5">
        {list.length === 0 && (
          <p className="sans text-[13.5px]" style={{ color: "#9AA0AE" }}>
            {tab === "received" ? "No recommendations yet — colleagues can recommend students to you from a chat." : "You haven't recommended any students yet."}
          </p>
        )}
        {list.map((r, i) => (
          <Card key={i} className="p-4 flex items-start gap-4">
            <Avatar name={r.studentName} size={44} gradient />
            <div className="flex-1 min-w-0">
              <div className="sans text-[14px] font-semibold" style={{ color: INK }}>{r.studentName}</div>
              <div className="sans text-[12.5px]" style={{ color: "#9AA0AE" }}>
                {tab === "received" ? `Recommended by ${r.fromName}` : `Recommended to ${r.toName}`} · {fmtDay(r.ts)}
              </div>
              {r.note && <p className="sans text-[13px] mt-1.5" style={{ color: "#4B5163" }}>{r.note}</p>}
              <div className="flex gap-4 mt-2">
                <button onClick={() => onViewProfile(r.studentId)} className="sans text-[12.5px] font-semibold" style={{ color: NAVY }}>View Profile</button>
                {tab === "received" && (
                  <button onClick={() => onMessage(r)} className="sans text-[12.5px] font-semibold flex items-center gap-1" style={{ color: NAVY }}>
                    <MessageSquare size={12} /> Message Student
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
