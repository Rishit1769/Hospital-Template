import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) void navigate({ to: "/admin", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/staff/login", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(result?.error ?? "Sign-in did not complete. Please try again.");
        setBusy(false);
        return;
      }
      window.location.assign("/admin");
    } catch {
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
            Use the email address and password your administrator has set up for you.
          </p>
          <form onSubmit={(e) => void signIn(e)} className="mt-8 grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="staff-email">Email address</Label>
              <Input
                id="staff-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="staff-password">Password</Label>
              <Input
                id="staff-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={busy} className="mt-2 w-full">
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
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
