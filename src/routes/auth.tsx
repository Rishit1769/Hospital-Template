import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { SITE_NAME } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: `Staff sign-in | ${SITE_NAME}` },
      { name: "description", content: "Sign-in for authorised hospital staff." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) void navigate({ to: "/admin", replace: true });
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) void navigate({ to: "/admin", replace: true });
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [navigate]);

  async function signIn() {
    setBusy(true);
    setError("");
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if ("error" in result && result.error) {
      setError("Sign-in did not complete. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy p-12 text-navy-foreground lg:flex">
        <p className="eyebrow text-navy-foreground/60">{SITE_NAME}</p>
        <p className="display-lg max-w-md">Staff dashboard.</p>
        <p className="max-w-sm text-sm leading-relaxed text-navy-foreground/65">
          For authorised hospital staff only. Patient information in this area is confidential.
        </p>
      </div>
      <main className="flex flex-col justify-center px-6 py-16 sm:px-16">
        <div className="mx-auto w-full max-w-sm">
          <p className="eyebrow text-teal-deep">Staff sign-in</p>
          <h1 className="display-md mt-4 text-navy">Sign in to manage the website.</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            Use the Google account your administrator has invited.
          </p>
          <button
            type="button"
            onClick={() => void signIn()}
            disabled={busy}
            className="mt-10 inline-flex h-11 w-full items-center justify-center rounded-sm border border-[#747775] bg-[#FFFFFF] pr-3 pl-3 text-sm font-medium text-[#1F1F1F] transition-colors hover:bg-[#F7F8F5] disabled:opacity-60"
          >
            <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="mr-2.5 size-[18px]">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
              <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
            </svg>
            Sign in with Google
          </button>
          <p role="alert" className="mt-4 min-h-5 text-sm text-destructive">
            {error}
          </p>
          <Link to="/" className="link-line mt-8 inline-block text-sm text-muted-foreground">
            Back to the website
          </Link>
        </div>
      </main>
    </div>
  );
}
