"use client";

import { cn } from "@/lib/utils";
import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Sparkles,
  Tags,
  User,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/transactions", label: "Transações", icon: ArrowLeftRight },
  { path: "/categories", label: "Categorias", icon: Tags },
  { path: "/profile", label: "Perfil", icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-[hsl(var(--sidebar-background))] border-r border-white/8 sticky top-0 h-screen shrink-0">
      <div className="flex items-center gap-3 px-5 h-16">
        <div className="w-8 h-8 rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-[hsl(var(--sidebar-foreground))] text-base tracking-tight">
          AliWallet
        </span>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-0.5">
        <p className="text-[10px] font-semibold text-white/25 uppercase tracking-widest px-3 pt-3 pb-2">
          Menu
        </p>
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
                isActive
                  ? "bg-linear-to-r from-indigo-500/20 to-violet-500/10 text-white border border-white/10"
                  : "text-white/45 hover:text-white/80 hover:bg-white/5",
              )}
            >
              <item.icon
                className={cn(
                  "w-4 h-4",
                  isActive
                    ? "text-indigo-400"
                    : "text-white/35 group-hover:text-white/60",
                )}
              />
              {item.label}
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-5 space-y-1">
        <button
          onClick={() => signOut  ()}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/35 hover:text-red-400 hover:bg-red-500/10 transition-all w-full group"
        >
          <LogOut className="w-4 h-4 group-hover:text-red-400" />
          Sair da conta
        </button>
      </div>
    </aside>
  );
}
