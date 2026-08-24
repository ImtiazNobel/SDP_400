"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, Paperclip, Smile, CheckCheck } from "lucide-react";
import { Card, Avatar } from "@/components/ui";
import { api } from "@/lib/api";
import { INK, BORDER, NAVY, MUTE_BG, RED_TX, fmtDay, fmtTime } from "@/lib/theme";

type Conversation = { id: string; name: string; role: string; lastMsg: string; lastAt: string | null; unreadCount: number };

export function Messages({ me, contacts, activeContact, onSelect, onOpenProfile }: {
  me: any; contacts: Conversation[]; activeContact: Conversation | null;
  onSelect: (c: Conversation) => void; onOpenProfile: (c: Conversation) => void;
}) {
  const [thread, setThread] = useState<any[]>([]);
  const [draft, setDraft] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeContact) { setThread([]); return; }
    api.getThread(activeContact.id).then(setThread);
  }, [activeContact]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ block: "end" }); }, [thread]);

  const send = async () => {
    if (!draft.trim() || !activeContact) return;
    const text = draft.trim();
    setDraft("");
    const msg = await api.sendMessage(activeContact.id, text);
    setThread((t) => [...t, msg]);
  };

  const rows: any[] = [];
  let lastDay: string | null = null;
  thread.forEach((m, i) => {
    const day = fmtDay(m.createdAt);
    if (day !== lastDay) { rows.push({ type: "day", day, key: `day-${i}` }); lastDay = day; }
    const prev = thread[i - 1];
    const next = thread[i + 1];
    rows.push({ type: "msg", m, i, groupStart: !prev || prev.fromId !== m.fromId, groupEnd: !next || next.fromId !== m.fromId });
  });

  return (
    <div className="px-8 py-8 max-w-[1080px] mx-auto">
      <Card className="overflow-hidden" style={{ height: 600 }}>
        <div className="grid grid-cols-[300px_1fr] h-full">
          <div className="border-r overflow-y-auto" style={{ borderColor: BORDER }}>
            <div className="serif font-bold text-[18px] px-5 py-4 border-b" style={{ color: INK, borderColor: BORDER }}>Messages</div>
            {contacts.length === 0 && <div className="px-5 py-4 sans text-[13px]" style={{ color: "#9AA0AE" }}>No conversations yet.</div>}
            {contacts.map((c) => (
              <button key={c.id} onClick={() => onSelect(c)} className="w-full flex items-center gap-3 text-left px-5 py-3 border-b hover:bg-[#FAFAFB]"
                style={{ borderColor: BORDER, background: activeContact?.id === c.id ? "#F5F6FB" : "transparent" }}>
                <Avatar name={c.name} size={40} gradient />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="sans text-[13.5px] truncate" style={{ color: INK, fontWeight: c.unreadCount > 0 ? 700 : 600 }}>{c.name}</span>
                    <span className="sans text-[11px]" style={{ color: "#B0B4C0" }}>{c.lastAt ? fmtDay(c.lastAt) : ""}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="sans text-[12px] truncate" style={{ color: c.unreadCount > 0 ? INK : "#9AA0AE", fontWeight: c.unreadCount > 0 ? 600 : 400 }}>{c.lastMsg || "Say hello 👋"}</span>
                    {c.unreadCount > 0 && (
                      <span className="min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center sans text-[10px] font-bold text-white shrink-0" style={{ background: RED_TX }}>{c.unreadCount}</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-col min-h-0">
            {activeContact ? (
              <>
                <div className="px-5 py-3.5 border-b flex items-center gap-3 bg-white z-10" style={{ borderColor: BORDER }}>
                  <button onClick={() => onOpenProfile(activeContact)} className="flex items-center gap-3 text-left hover:opacity-80 transition-opacity">
                    <Avatar name={activeContact.name} size={36} gradient />
                    <div>
                      <div className="sans text-[14px] font-semibold" style={{ color: INK }}>{activeContact.name}</div>
                      <div className="sans text-[11.5px] capitalize flex items-center gap-1" style={{ color: "#8FCB9F" }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#4CC26E" }} /> {activeContact.role?.toLowerCase()}
                      </div>
                    </div>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-4" style={{ background: "#ECE5DD", backgroundImage: "radial-gradient(rgba(20,36,106,0.035) 1px, transparent 1px)", backgroundSize: "16px 16px" }}>
                  {rows.length === 0 && (
                    <div className="h-full flex items-center justify-center">
                      <span className="sans text-[13px] px-4 py-2 rounded-full bg-white" style={{ color: "#9AA0AE" }}>Say hello — start the conversation 👋</span>
                    </div>
                  )}
                  {rows.map((row) => {
                    if (row.type === "day") {
                      return (
                        <div key={row.key} className="flex justify-center my-3">
                          <span className="sans text-[11.5px] font-medium px-3 py-1 rounded-full bg-white" style={{ color: "#8A8F9E" }}>{row.day}</span>
                        </div>
                      );
                    }
                    const { m, i, groupStart, groupEnd } = row;
                    const mine = m.fromId === me.id;
                    return (
                      <div key={i} className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`} style={{ marginTop: groupStart ? 10 : 2 }}>
                        {!mine && <div style={{ width: 26 }}>{groupEnd && <Avatar name={activeContact.name} size={26} gradient />}</div>}
                        <div className="max-w-[68%] px-3.5 py-2 sans text-[13.5px] shadow-sm relative" style={{
                          background: mine ? "#DCF3D5" : "white", color: INK, borderRadius: 16,
                          borderBottomRightRadius: mine && groupEnd ? 4 : 16, borderBottomLeftRadius: !mine && groupEnd ? 4 : 16,
                        }}>
                          <span>{m.text}</span>
                          <span className="inline-flex items-center gap-0.5 float-right ml-2 mt-1 translate-y-1 select-none" style={{ color: "#9AA0AE" }}>
                            <span className="sans text-[10px]">{fmtTime(m.createdAt)}</span>
                            {mine && <CheckCheck size={13} color="#53BDEB" />}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                <div className="px-4 py-3 border-t bg-white flex items-center gap-2" style={{ borderColor: BORDER }}>
                  <button className="shrink-0"><Smile size={20} color="#9AA0AE" /></button>
                  <button className="shrink-0"><Paperclip size={19} color="#9AA0AE" /></button>
                  <div className="flex-1 rounded-full px-4 py-2" style={{ background: MUTE_BG }}>
                    <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Enter" && draft.trim() && send()}
                      placeholder="Type a message" className="w-full bg-transparent sans text-[13.5px] outline-none" />
                  </div>
                  <button onClick={send} disabled={!draft.trim()} className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white disabled:opacity-40 transition-transform active:scale-95" style={{ background: NAVY }}>
                    <Send size={15} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ background: MUTE_BG }}><MessageSquare size={26} color="#B0B4C0" /></div>
                <div className="serif font-bold text-[18px]" style={{ color: INK }}>Your Inbox</div>
                <p className="sans text-[13px] mt-1 text-center max-w-[280px]" style={{ color: "#9AA0AE" }}>Select a conversation from the sidebar to view messages or continue the discussion.</p>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
