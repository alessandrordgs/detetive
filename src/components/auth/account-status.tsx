"use client";

import Link from "next/link";
import { LogOut, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function AccountStatus() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) return <span className="account-status">Verificando sessão...</span>;

  if (!session) {
    return <Link className="account-status" href="/login"><UserRound size={16} aria-hidden="true" /> Entrar</Link>;
  }

  return (
    <div className="account-status">
      <span><UserRound size={16} aria-hidden="true" /> {session.user.name}</span>
      <button aria-label="Sair" onClick={() => authClient.signOut()}><LogOut size={16} aria-hidden="true" /></button>
    </div>
  );
}
