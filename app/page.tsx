"use client";

import { useRouter } from "next/navigation";
import { Search, MessageSquare, ShieldCheck, ArrowRight } from "lucide-react";
import { Logo, Card } from "@/components/ui";
import { NAVY, NAVY_DEEP, GOLD, BG, INK, GRAY, BORDER } from "@/lib/theme";

export default function Home() {
  const router = useRouter();
  const features = [
    { icon: Search, bg: "#FCE9E6", fg: "#D8664C", title: "Discover Opportunities", desc: "Students can browse faculty profiles, filter by department and research area, and find professors actively seeking students." },
    { icon: MessageSquare, bg: "#EAE7FB", fg: "#6B5FD6", title: "Direct Messaging", desc: "Initiate conversations, share resumes or research proposals, and discuss potential projects in a dedicated academic inbox." },
    { icon: ShieldCheck, bg: "#FBF1DA", fg: "#C99A2E", title: "Manage Capacity", desc: "Supervisors can easily toggle their \"Accepting Students\" status, review student profiles, and manage their research pipeline." },
  ];

  return (
    <div style={{ background: BG, minHeight: "100vh" }}>
      <div className="flex items-center justify-between px-8 py-4 bg-white border-b" style={{ borderColor: BORDER }}>
        <div className="flex items-center gap-2.5"><Logo /><span className="serif font-bold text-[19px]" style={{ color: INK }}>ResearchHub</span></div>
        <div className="flex items-center gap-5">
          <button onClick={() => router.push("/login")} className="sans text-[14px]" style={{ color: "#4B5163" }}>Log in</button>
          <button onClick={() => router.push("/signup")} className="sans text-[14px] font-semibold text-white px-4 py-2 rounded-lg" style={{ background: NAVY }}>Sign up</button>
        </div>
      </div>

      <div className="px-8 py-24 text-center" style={{ background: `linear-gradient(180deg, ${NAVY} 0%, ${NAVY_DEEP} 100%)` }}>
        <span className="inline-block sans text-[12.5px] font-medium px-3.5 py-1.5 rounded-full mb-6" style={{ background: "rgba(255,255,255,0.1)", color: "#C7CDEF" }}>
          🎓 The academic network for students and supervisors
        </span>
        <h1 className="serif font-bold text-[46px] leading-[1.15] text-white max-w-[720px] mx-auto">
          Connect with faculty.<br /><span style={{ color: GOLD }}>Accelerate your research.</span>
        </h1>
        <p className="sans text-[16px] mt-5 max-w-[520px] mx-auto" style={{ color: "#B9BFDE" }}>
          ResearchHub bridges the gap between ambitious students seeking projects and faculty members looking for talented researchers.
        </p>
        <div className="flex items-center justify-center gap-3 mt-8">
          <button onClick={() => router.push("/signup")} className="sans font-semibold text-[15px] px-6 py-3 rounded-full flex items-center gap-2" style={{ background: GOLD, color: NAVY_DEEP }}>
            Get started <ArrowRight size={16} />
          </button>
          <button onClick={() => router.push("/login")} className="sans font-semibold text-[15px] px-6 py-3 rounded-full border text-white" style={{ borderColor: "rgba(255,255,255,0.3)" }}>
            Log in
          </button>
        </div>
        <p className="sans text-[12.5px] mt-4" style={{ color: "#8C93BE" }}>You'll choose whether you're a student or supervisor right after signing up.</p>
      </div>

      <div className="px-8 py-20 text-center">
        <h2 className="serif font-bold text-[30px]" style={{ color: INK }}>How ResearchHub Works</h2>
        <p className="sans text-[15px] mt-2 max-w-[520px] mx-auto" style={{ color: GRAY }}>A streamlined platform designed specifically for academic collaboration and discovery.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 max-w-[1000px] mx-auto">
          {features.map((f) => (
            <Card key={f.title} className="p-8 text-left">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5" style={{ background: f.bg }}><f.icon size={22} color={f.fg} /></div>
              <div className="serif font-semibold text-[19px]" style={{ color: INK }}>{f.title}</div>
              <p className="sans text-[14px] mt-2 leading-relaxed" style={{ color: GRAY }}>{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between px-8 py-7 border-t" style={{ borderColor: BORDER }}>
        <div className="flex items-center gap-2"><Logo size={26} /><span className="serif font-semibold text-[15px]" style={{ color: INK }}>ResearchHub</span></div>
        <span className="sans text-[13px]" style={{ color: "#9AA0AE" }}>© 2026 ResearchHub. All rights reserved.</span>
      </div>
    </div>
  );
}
