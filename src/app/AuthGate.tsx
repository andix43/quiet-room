import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Label, TextInput } from "@/components/ui/Field";
import { isCloudMode, supabase } from "@/lib/supabase";
import { setCachedUserId } from "@/lib/db/supabase";

/**
 * In local mode there is no sign-in at all — the app just runs.
 * With Supabase configured, this asks for an email and sends a magic link.
 */
export function AuthGate({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(!isCloudMode);
  const [signedIn, setSignedIn] = useState(!isCloudMode);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setCachedUserId(data.session.user.id);
        setSignedIn(true);
      }
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setCachedUserId(session?.user.id ?? "");
      setSignedIn(Boolean(session));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!ready) return <div className="p-8 text-slate">Loading…</div>;
  if (signedIn) return <>{children}</>;

  const send = async () => {
    setError(null);
    const { error: err } = await supabase!.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (err) setError(err.message);
    else setSent(true);
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
      <h1 className="font-display text-4xl leading-tight">Quiet Room</h1>
      <p className="mt-2 text-slate">
        A focus companion you assemble yourself. Sign in with a link — no password to remember.
      </p>

      {sent ? (
        <p className="mt-8 rounded-xl bg-paper/70 p-4">
          Link sent to {email}. Open it on this device.
        </p>
      ) : (
        <div className="mt-8">
          <Label htmlFor="email">Email</Label>
          <TextInput
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Button className="mt-3 w-full" onClick={() => void send()} disabled={!email.includes("@")}>
            Send me a link
          </Button>
          {error && <p className="mt-3 text-sm text-slate">Couldn't send it: {error}</p>}
        </div>
      )}
    </div>
  );
}
