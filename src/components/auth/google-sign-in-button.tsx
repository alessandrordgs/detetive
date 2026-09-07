"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

function GoogleMark() {
  return (
    <svg viewBox="0 0 18 18" width="17" height="17" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91a8.78 8.78 0 0 0 2.69-6.62Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.91-2.26c-.81.54-1.84.86-3.05.86a5.36 5.36 0 0 1-5.03-3.71H1.06v2.33A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.97 10.71a5.4 5.4 0 0 1 0-3.42V4.96H1.06a9 9 0 0 0 0 8.08l2.91-2.33Z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A8.99 8.99 0 0 0 1.06 4.96l2.91 2.33A5.36 5.36 0 0 1 9 3.58Z" />
    </svg>
  );
}

export function GoogleSignInButton() {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  async function signIn() {
    setState("loading");
    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/" });
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <button className="btn btn--primary btn--block google-access" disabled={state === "loading"} onClick={signIn}>
        <GoogleMark />
        {state === "loading" ? "Abrindo Google..." : "Entrar com Google"}
      </button>
      {state === "error" && <p className="field__error" role="status">O acesso não respondeu. Tente novamente.</p>}
    </>
  );
}
