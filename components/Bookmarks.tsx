"use client";

import { Trash2, Check } from "lucide-react";
import { Card, Badge, Avatar } from "@/components/ui";
import { INK, GRAY, NAVY } from "@/lib/theme";

export function Bookmarks({ items, onRemove, onOpen }: { items: any[]; onRemove: (id: string) => void; onOpen: (s: any) => void }) {
  return (
    <div className="px-8 py-8 max-w-[720px] mx-auto">
      <h1 className="serif font-bold text-[24px]" style={{ color: INK }}>Saved Supervisors</h1>
      <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>Your personal shortlist of potential faculty advisors.</p>
      <div className="space-y-3 mt-6">
        {items.length === 0 && <p className="sans text-[13.5px]" style={{ color: "#9AA0AE" }}>Nothing saved yet — browse the directory to bookmark a supervisor.</p>}
        {items.map((s) => (
          <Card key={s.id} className="p-4 flex items-center gap-4">
            <Avatar name={s.name} size={46} gradient />
            <div className="flex-1 min-w-0">
              <div className="sans text-[14.5px] font-semibold" style={{ color: INK }}>{s.name}</div>
              <div className="sans text-[12.5px]" style={{ color: "#9AA0AE" }}>{s.designation}</div>
              {s.acceptingStudents && <div className="mt-1"><Badge tone="green" icon={Check}>Accepting Students</Badge></div>}
              <button onClick={() => onOpen(s)} className="sans text-[12.5px] font-semibold mt-1.5" style={{ color: NAVY }}>View profile →</button>
            </div>
            <button onClick={() => onRemove(s.id)}><Trash2 size={16} color="#C6CAD6" /></button>
          </Card>
        ))}
      </div>
    </div>
  );
}
