"use client";

import { Inbox, Bookmark, Users, Check, ShieldCheck, Star, Pencil } from "lucide-react";
import { Card, Badge, Avatar, StarRow } from "@/components/ui";
import { INK, GRAY, GREEN_BG, GREEN_TX, NAVY, BORDER } from "@/lib/theme";

function StatCard({ label, value, caption, icon: Icon, iconBg, iconFg }: any) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: iconBg }}><Icon size={15} color={iconFg} /></div>
      </div>
      <div className="serif font-bold text-[26px] mt-2" style={{ color: INK }}>{value}</div>
      {caption && <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>{caption}</div>}
    </Card>
  );
}

function ActionCard({ title, desc, cta, icon: Icon, onClick }: any) {
  return (
    <Card className="p-8 flex flex-col items-center text-center">
      <div className="serif font-semibold text-[16px] self-start" style={{ color: INK }}>{title}</div>
      <p className="sans text-[13px] mt-1 self-start" style={{ color: GRAY }}>{desc}</p>
      <div className="w-20 h-20 rounded-full flex items-center justify-center my-6" style={{ background: "#F1F2F6" }}><Icon size={28} color="#9AA0AE" /></div>
      <button onClick={onClick} className="self-start sans text-[13.5px] font-semibold flex items-center gap-1" style={{ color: NAVY }}>{cta} →</button>
    </Card>
  );
}

export function Dashboard({ user, stats, setTab, myRating, myReviews }: {
  user: any; stats: { unread: number; saved: number; total: number };
  setTab: (t: string) => void; myRating?: { avg: number; count: number } | null; myReviews?: any[];
}) {
  const isStudent = user.role === "STUDENT";
  const incomplete = isStudent ? !user.university : !user.designation;

  return (
    <div className="px-8 py-8 max-w-[1080px] mx-auto">
      <div className="flex items-start justify-between mb-7">
        <div>
          <h1 className="serif font-bold text-[26px]" style={{ color: INK }}>Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="sans text-[14px] mt-1" style={{ color: GRAY }}>Here's an overview of your activity on ResearchHub.</p>
        </div>
        {incomplete && <Badge tone="red">Complete your profile</Badge>}
      </div>

      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isStudent ? "lg:grid-cols-3" : "lg:grid-cols-4"} gap-4`}>
        {isStudent ? (
          <>
            <StatCard label="Unread Messages" value={stats.unread} caption={stats.unread > 0 ? "Waiting for a reply" : "You're all caught up"} icon={Inbox} iconBg="#FCE9E6" iconFg="#D8664C" />
            <StatCard label="Bookmarked Supervisors" value={stats.saved} caption="Saved for later review" icon={Bookmark} iconBg="#FBF1DA" iconFg="#C99A2E" />
            <StatCard label="Total Supervisors" value={stats.total} caption="Currently accepting students" icon={Users} iconBg="#EAE7FB" iconFg="#6B5FD6" />
          </>
        ) : (
          <>
            <StatCard label="Unread Messages" value={stats.unread} caption={stats.unread > 0 ? "Waiting for a reply" : "You're all caught up"} icon={Inbox} iconBg="#FCE9E6" iconFg="#D8664C" />
            <Card className="p-5">
              <div className="flex items-start justify-between">
                <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>Status</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: GREEN_BG }}><Check size={15} color={GREEN_TX} /></div>
              </div>
              <div className="serif font-bold text-[19px] mt-2" style={{ color: INK }}>{user.acceptingStudents ? "Accepting Students" : "Not Accepting"}</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>You can change this in Profile settings</div>
            </Card>
            <Card className="p-5">
              <div className="flex items-start justify-between">
                <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>Profile Visibility</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: NAVY }}><ShieldCheck size={15} color="white" /></div>
              </div>
              <div className="serif font-bold text-[19px] mt-2" style={{ color: INK }}>Active</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>Students can see your details</div>
            </Card>
            <Card className="p-5">
              <div className="flex items-start justify-between">
                <span className="sans text-[13px] font-medium" style={{ color: GRAY }}>Average Rating</span>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: "#FBF1DA" }}><Star size={15} color="#C99A2E" fill="#C99A2E" /></div>
              </div>
              <div className="serif font-bold text-[19px] mt-2" style={{ color: INK }}>{myRating?.count ? myRating.avg.toFixed(1) : "—"}</div>
              <div className="sans text-[12px] mt-0.5" style={{ color: "#9AA0AE" }}>{myRating?.count ? `From ${myRating.count} student review${myRating.count > 1 ? "s" : ""}` : "No reviews yet"}</div>
            </Card>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
        <ActionCard title="Inbox & Messages" desc={stats.unread > 0 ? `You have ${stats.unread} unread message${stats.unread > 1 ? "s" : ""}.` : "You're all caught up! No unread messages."} icon={Inbox} cta="Go to inbox" onClick={() => setTab("messages")} />
        {isStudent ? (
          <ActionCard title="Find a Supervisor" desc="Browse faculty profiles and filter by your research interests." icon={Users} cta="Browse supervisors" onClick={() => setTab("directory")} />
        ) : (
          <ActionCard title="Profile Management" desc="Keep your research areas and publications up to date to attract the right candidates." icon={Pencil} cta="Edit profile" onClick={() => setTab("profile")} />
        )}
      </div>

      {!isStudent && myReviews && myReviews.length > 0 && (
        <Card className="p-6 mt-4">
          <div className="serif font-bold text-[16px] mb-3" style={{ color: INK }}>Recent Reviews</div>
          <div className="space-y-3">
            {myReviews.slice(0, 3).map((r, i) => (
              <div key={i} className="flex items-start gap-3 pb-3 border-b last:border-0 last:pb-0" style={{ borderColor: BORDER }}>
                <Avatar name={r.studentName} size={30} gradient />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="sans text-[13px] font-semibold" style={{ color: INK }}>{r.studentName}</span>
                    <StarRow value={r.rating} size={12} />
                  </div>
                  {r.text && <p className="sans text-[13px] mt-1 truncate" style={{ color: "#6B7280" }}>{r.text}</p>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
