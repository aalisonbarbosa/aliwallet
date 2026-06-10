"use client";

import { useSession } from "next-auth/react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Mail } from "lucide-react";

export default function Profile() {
  const { data: session } = useSession();
  const user = session?.user;

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Perfil</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Suas informações de conta
        </p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 flex items-center gap-5">
        <Avatar className="w-16 h-16 shrink-0">
          <AvatarFallback className="bg-linear-to-br from-indigo-500 to-violet-600 text-white text-xl font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="font-bold text-xl text-foreground">
            {user?.name || "Usuário"}
          </p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center shrink-0">
            <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Nome</p>
            <p className="text-sm font-semibold mt-0.5">{user?.name || "—"}</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center shrink-0">
            <Mail className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email</p>
            <p className="text-sm font-semibold mt-0.5">{user?.email || "—"}</p>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center pb-4">
        Informações gerenciadas pela plataforma. Para alterar, entre em contato
        com o suporte.
      </p>
    </div>
  );
}
