"use client";

import { LogOut, Sparkles } from "lucide-react";
import { signOut } from "next-auth/react";

export default function Header() {
  return (
    <header className="lg:hidden h-14 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-5 sticky top-0 z-30">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/30">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
        <span className="font-bold text-foreground text-sm tracking-tight">
          AliWallet
        </span>
      </div>

      <button
        onClick={() => signOut()}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </header>
  );
}
