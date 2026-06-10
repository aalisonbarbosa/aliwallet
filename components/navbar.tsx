"use client";

import { cn } from "@/lib/utils";
import { ArrowLeftRight, LayoutDashboard, Tags, User } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/transactions", label: "Transações", icon: ArrowLeftRight },
  { path: "/categories", label: "Categorias", icon: Tags },
  { path: "/profile", label: "Perfil", icon: User },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-sidebar/95 backdrop-blur-xl border-t border-sidebar-border">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.path;

          return (
            <Link
              key={item.path}
              href={item.path}
              className={cn(
                "flex flex-col items-center gap-1 px-4 py-2 rounded-2xl transition-all duration-200 min-w-[64px]",
                isActive
                  ? "text-sidebar-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <div
                className={cn(
                  "w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200",
                  isActive
                    ? "bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/40 text-white"
                    : "text-inherit",
                )}
              >
                <item.icon className="w-5 h-5" />
              </div>

              <span
                className={cn(
                  "text-[10px] font-medium",
                  isActive
                    ? "text-sidebar-foreground"
                    : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
