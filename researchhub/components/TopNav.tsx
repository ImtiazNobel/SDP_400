"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";
import { Bell, LogOut } from "lucide-react";
import { Logo, Avatar } from "@/components/ui";
import { INK, GRAY, MUTE_BG, BORDER, RED_TX, gradientFor, initials, fmtDay } from "@/lib/theme";

type Conversation = { id: string; name: string; role: string; lastMsg: string; lastAt: string | null; unreadCount: number };

function NotificationBell({ conversations, onOpenConversation }: { conversations: Conversation[]; onOpenConversation: (c: Conversation) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const unread = conversations.filter((c) => c.unreadCount > 0).sort((a, b) => (b.lastAt ? +new Date(b.lastAt) : 0) - (a.lastAt ? +new Date(a.lastAt) : 0));
  const totalUnread = unread.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="relative">
        <Bell size={18} color={totalUnread > 0 ? INK : "#9AA0AE"} />
        {totalUnread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center sans text-[10px] font-bold text-white" style={{ background: RED_TX }}>
            {totalUnread > 9 ? "9+" : totalUnread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 w-80 bg-white border rounded-xl shadow-lg py-1.5 z-30 max-h-96 overflow-y-auto" style={{ borderColor: BORDER }}>
          <div className="px-3.5 py-2 border-b sans text-[13px] font-semibold" style={{ color: INK, borderColor: BORDER }}>Notifications</div>
          {unread.length === 0 ? (
            <div className="px-3.5 py-6 text-center">
              <div className="sans text-[13px] font-medium" style={{ color: INK }}>You're all caught up</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>No new messages right now.</div>
            </div>
          ) : (
            unread.map((c) => (
              <button key={c.id} onClick={() => { onOpenConversation(c); setOpen(false); }} className="w-full flex items-start gap-3 text-left px-3.5 py-2.5 hover:bg-[#FAFAFB]">
                <Avatar name={c.name} size={34} gradient />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="sans text-[13px] font-semibold truncate" style={{ color: INK }}>{c.name}</span>
                    <span className="sans text-[10.5px] shrink-0" style={{ color: "#B0B4C0" }}>{fmtDay(c.lastAt)}</span>
                  </div>
                  <div className="sans text-[12px] truncate" style={{ color: "#6B7280" }}>{c.lastMsg}</div>
                </div>
                <span className="w-2 h-2 rounded-full shrink-0 mt-1.5" style={{ background: RED_TX }} />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function TopNav({ userName, userId, role, tab, setTab, conversations, onOpenConversation, recCount }: {
  userName: string; userId: string; role: "STUDENT" | "SUPERVISOR"; tab: string; setTab: (t: string) => void;
  conversations: Conversation[]; onOpenConversation: (c: Conversation) => void; recCount: number;
}) {
  const [menu, setMenu] = useState(false);
  const items = role === "STUDENT"
    ? [["dashboard", "Dashboard"], ["directory", "Find Supervisors"], ["bookmarks", "Bookmarks"], ["messages", "Messages"], ["profile", "My Profile"]]
    : [["dashboard", "Dashboard"], ["directory", "Directory"], ["recommendations", "Recommendations"], ["messages", "Messages"], ["profile", "My Profile"]];

  return (
    <div className="flex items-center justify-between px-8 py-3.5 bg-white border-b sticky top-0 z-10" style={{ borderColor: BORDER }}>
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2.5"><Logo size={30} /><span className="serif font-bold text-[17px]" style={{ color: INK }}>ResearchHub</span></div>
        <div className="flex items-center gap-1">
          {items.map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} className="relative sans text-[13.5px] px-3 py-1.5 rounded-lg transition-colors"
              style={{ background: tab === key ? MUTE_BG : "transparent", color: tab === key ? INK : "#6B7280", fontWeight: tab === key ? 600 : 500 }}>
              {label}
              {key === "recommendations" && recCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center sans text-[9px] font-bold text-white" style={{ background: RED_TX }}>
                  {recCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4 relative">
        <NotificationBell conversations={conversations} onOpenConversation={onOpenConversation} />
        <button onClick={() => setMenu((m) => !m)}>
          <div className="rounded-full flex items-center justify-center text-white sans text-[13px] font-semibold" style={{ width: 32, height: 32, background: gradientFor(userId) }}>
            {initials(userName)[0] || "?"}
          </div>
        </button>
        {menu && (
          <div className="absolute right-0 top-11 w-44 bg-white border rounded-xl shadow-lg py-1.5 z-30" style={{ borderColor: BORDER }}>
            <div className="px-3.5 py-2 border-b" style={{ borderColor: BORDER }}>
              <div className="sans text-[13px] font-semibold" style={{ color: INK }}>{userName}</div>
              <div className="sans text-[12px] capitalize" style={{ color: GRAY }}>{role.toLowerCase()}</div>
            </div>
            <button onClick={() => { setTab("profile"); setMenu(false); }} className="w-full text-left px-3.5 py-2 sans text-[13px]" style={{ color: INK }}>My Profile</button>
            <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full text-left px-3.5 py-2 sans text-[13px] flex items-center gap-1.5" style={{ color: RED_TX }}>
              <LogOut size={13} /> Sign out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
