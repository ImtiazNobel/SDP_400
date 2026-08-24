"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { TopNav } from "@/components/TopNav";
import { Dashboard } from "@/components/Dashboard";
import { Directory } from "@/components/Directory";
import { SupervisorDetail } from "@/components/SupervisorDetail";
import { Bookmarks } from "@/components/Bookmarks";
import { Recommendations } from "@/components/Recommendations";
import { Messages } from "@/components/Messages";
import { MyProfile } from "@/components/MyProfile";
import { ProfileModal } from "@/components/ProfileModal";
import { RecommendModal } from "@/components/RecommendModal";
import { api } from "@/lib/api";
import { BG } from "@/lib/theme";

export function AppShell() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState("dashboard");

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeContact, setActiveContact] = useState<any>(null);

  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [allSupervisorCount, setAllSupervisorCount] = useState({ total: 0 });
  const [openSup, setOpenSup] = useState<any>(null);

  const [recsReceived, setRecsReceived] = useState<any[]>([]);
  const [recsSent, setRecsSent] = useState<any[]>([]);
  const [recUnread, setRecUnread] = useState(0);
  const [recommendTarget, setRecommendTarget] = useState<any>(null);

  const [viewProfileId, setViewProfileId] = useState<string | null>(null);
  const [myRating, setMyRating] = useState<{ avg: number; count: number } | null>(null);
  const [myReviews, setMyReviews] = useState<any[]>([]);

  // --- auth guard ---
  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && !session?.user?.role) router.push("/onboarding");
  }, [status, session, router]);

  // --- load current user profile ---
  const loadMe = useCallback(async () => {
    const me = await api.me();
    setUser(me);
  }, []);
  useEffect(() => { if (status === "authenticated" && session?.user?.role) loadMe(); }, [status, session, loadMe]);

  // --- conversations (polled for near-live unread counts) ---
  const loadConversations = useCallback(async () => {
    const list = await api.getConversations();
    setConversations(list);
  }, []);
  useEffect(() => {
    if (!user) return;
    loadConversations();
    const id = setInterval(loadConversations, 6000);
    return () => clearInterval(id);
  }, [user, loadConversations]);

  // --- bookmarks (students) ---
  const loadBookmarks = useCallback(async () => {
    if (user?.role !== "STUDENT") return;
    const list = await api.getBookmarks();
    setBookmarks(list);
  }, [user]);
  useEffect(() => { loadBookmarks(); }, [loadBookmarks]);

  // rough count of accepting supervisors, for the student dashboard stat
  useEffect(() => {
    if (user?.role === "STUDENT") {
      api.searchSupervisors({ accepting: true }).then((list: any[]) => setAllSupervisorCount({ total: list.length }));
    }
  }, [user]);

  // --- recommendations (supervisors) ---
  const loadRecommendations = useCallback(async () => {
    if (user?.role !== "SUPERVISOR") return;
    const [received, sent, unread] = await Promise.all([
      api.getRecommendations("received"),
      api.getRecommendations("sent"),
      api.getRecommendationUnread(),
    ]);
    setRecsReceived(received);
    setRecsSent(sent);
    setRecUnread(unread.unreadCount);
  }, [user]);
  useEffect(() => { loadRecommendations(); }, [loadRecommendations]);

  // --- own rating + recent reviews (supervisors) ---
  useEffect(() => {
    if (user?.role !== "SUPERVISOR") return;
    api.getReviews(user.id).then((reviews: any[]) => {
      setMyReviews(reviews);
      setMyRating(reviews.length ? { avg: reviews.reduce((s, r) => s + r.rating, 0) / reviews.length, count: reviews.length } : null);
    });
  }, [user]);

  const toggleSave = async (supervisorId: string) => {
    await api.toggleBookmark(supervisorId);
    loadBookmarks();
  };

  const openThreadWith = (contact: any) => {
    setActiveContact(contact);
    setTab("messages");
    loadConversations();
  };

  const savedIds = bookmarks.map((b) => b.id);

  if (status === "loading" || !user) {
    return <div className="min-h-screen flex items-center justify-center" style={{ background: BG }}><Loader2 size={22} className="animate-spin" color="#9AA0AE" /></div>;
  }

  const stats = {
    unread: conversations.reduce((s, c) => s + c.unreadCount, 0),
    saved: bookmarks.length,
    total: allSupervisorCount.total,
  };

  return (
    <div style={{ background: BG, minHeight: "100vh" }}>
      <TopNav
        userName={user.name} userId={user.id} role={user.role} tab={tab}
        setTab={(t) => { setOpenSup(null); setTab(t); if (t === "recommendations") { api.markRecommendationsRead(); setRecUnread(0); } }}
        conversations={conversations} onOpenConversation={openThreadWith} recCount={recUnread}
      />

      {tab === "dashboard" && <Dashboard user={user} stats={stats} setTab={setTab} myRating={myRating} myReviews={myReviews} />}

      {tab === "directory" && !openSup && (
        <Directory savedIds={savedIds} onToggleSave={toggleSave} onOpen={setOpenSup} allowSave={user.role === "STUDENT"}
          title={user.role === "STUDENT" ? "Faculty Directory" : "Directory"} subtitle="Find the right supervisor for your research journey." />
      )}
      {tab === "directory" && openSup && (
        <SupervisorDetail sup={openSup} saved={savedIds.includes(openSup.id)} onToggleSave={toggleSave}
          onMessage={(s) => { setOpenSup(null); openThreadWith({ id: s.id, name: s.name, role: "SUPERVISOR" }); }}
          onBack={() => setOpenSup(null)} allowSave={user.role === "STUDENT"} me={user} canReview={user.role === "STUDENT"} />
      )}

      {tab === "bookmarks" && !openSup && (
        <Bookmarks items={bookmarks} onRemove={toggleSave} onOpen={(s) => { setOpenSup(s); setTab("directory"); }} />
      )}

      {tab === "recommendations" && user.role === "SUPERVISOR" && (
        <Recommendations received={recsReceived} sent={recsSent}
          onViewProfile={(id) => setViewProfileId(id)}
          onMessage={(r) => openThreadWith({ id: r.studentId, name: r.studentName, role: "STUDENT" })} />
      )}

      {tab === "messages" && (
        <Messages me={user} contacts={conversations} activeContact={activeContact}
          onSelect={(c) => { setActiveContact(c); loadConversations(); }}
          onOpenProfile={(c) => setViewProfileId(c.id)} />
      )}

      {tab === "profile" && <MyProfile user={user} onSaved={setUser} />}

      {viewProfileId && (
        <ProfileModal userId={viewProfileId} onClose={() => setViewProfileId(null)} viewer={user}
          onRecommend={(profile) => { setViewProfileId(null); setRecommendTarget(profile); }} />
      )}

      {recommendTarget && (
        <RecommendModal student={recommendTarget} onClose={() => setRecommendTarget(null)} onSent={loadRecommendations} />
      )}
    </div>
  );
}
