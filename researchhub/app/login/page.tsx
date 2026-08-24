"use client";

import { Suspense, useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, ArrowRight, Loader2 } from "lucide-react";
import { Logo, Card, TextInput, Label } from "@/components/ui";
import { INK, GRAY, NAVY, BORDER, RED_TX } from "@/lib/theme";

// Maps NextAuth's `?error=` query param (set when a Google/OAuth sign-in
// callback fails) to a readable message. Without this, a failed Google
// sign-in silently bounces back to /login with nothing shown to the user.
function authErrorMessage(code: string | null): string {
  switch (code) {
    case "OAuthAccountNotLinked":
      return "That email already has an account signed up with a password. Log in with your password first, then you can link Google from your profile.";
    case "AccessDenied":
      return "Google sign-in was cancelled or denied.";
    case "OAuthSignin":
    case "OAuthCallback":
    case "OAuthCreateAccount":
      return "Something went wrong talking to Google. Please try again.";
    default:
      return code ? "Sign-in failed. Please try again." : "";
  }
}

function GoogleButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full flex items-center justify-center gap-2.5 border rounded-lg py-2.5 sans text-[14px] font-medium hover:bg-[#FAFAFB] transition-colors" style={{ borderColor: BORDER, color: INK }}>
      <svg width="17" height="17" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.6 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.2-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.8 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3c-7.6 0-14.1 4.3-17.7 10.7z" />
        <path fill="#4CAF50" d="M24 45c5.4 0 10.3-1.9 14.1-5.2l-6.5-5.5C29.5 36.2 26.9 37 24 37c-5.3 0-9.8-3.4-11.4-8.1l-6.6 5.1C9.8 40.5 16.4 45 24 45z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.1-3.6 5.6-6.7 6.9l6.5 5.5C38.9 38 42 32.5 42 24c0-1.2-.1-2.4-.4-3.5z" />
      </svg>
      Continue with Google
    </button>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Surface a failed Google/OAuth callback (NextAuth redirects here with ?error=...)
  useEffect(() => {
    const msg = authErrorMessage(searchParams.get("error"));
    if (msg) setError(msg);
  }, [searchParams]);

  const submit = async () => {
    setLoading(true);
    setError("");
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) {
      setError("Incorrect email or password.");
      return;
    }
    router.push("/app");
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16" style={{ background: "#F7F8FB" }}>
      <div className="w-full max-w-[400px]">
        <div className="flex justify-center mb-6"><Logo size={44} /></div>
        <Card className="p-8">
          <h1 className="serif font-bold text-[22px] text-center" style={{ color: INK }}>Welcome back</h1>
          <p className="sans text-[13.5px] text-center mt-1" style={{ color: GRAY }}>Sign in to access ResearchHub</p>

          <div className="mt-6"><GoogleButton onClick={() => signIn("google", { callbackUrl: "/app" })} /></div>

          <div className="flex items-center gap-3 my-5">
            <div className="h-px flex-1" style={{ background: BORDER }} />
            <span className="sans text-[12px]" style={{ color: "#B0B4C0" }}>or</span>
            <div className="h-px flex-1" style={{ background: BORDER }} />
          </div>

          <div className="space-y-4">
            <div><Label>Email address</Label><TextInput value={email} onChange={(e: any) => setEmail(e.target.value)} placeholder="you@university.edu" icon={Mail} /></div>
            <div><Label>Password</Label><TextInput type="password" value={password} onChange={(e: any) => setPassword(e.target.value)} placeholder="••••••••" /></div>
          </div>

          {error && <p className="sans text-[12.5px] mt-2" style={{ color: RED_TX }}>{error}</p>}

          <button onClick={submit} disabled={!email || !password || loading}
            className="w-full mt-4 flex items-center justify-center gap-2 sans font-semibold text-[14.5px] text-white rounded-lg py-2.5 disabled:opacity-40" style={{ background: NAVY }}>
            {loading && <Loader2 size={15} className="animate-spin" />} Continue <ArrowRight size={15} />
          </button>

          <p className="text-center sans text-[13px] mt-4" style={{ color: GRAY }}>
            Don't have an account? <a href="/signup" className="font-semibold" style={{ color: NAVY }}>Sign up</a>
          </p>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
