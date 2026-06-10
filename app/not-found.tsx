"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, MoveLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center space-y-6 max-w-sm">
        <div className="relative mx-auto w-fit">
          <p className="text-[120px] font-black leading-none text-foreground/5 select-none">
            404
          </p>
          <p className="absolute inset-0 flex items-center justify-center text-5xl font-black text-foreground">
            404
          </p>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-foreground">
            Página não encontrada
          </h1>
          <p className="text-sm text-muted-foreground">
            A página que você está procurando não existe ou foi movida.
          </p>
        </div>

       
          
          <Button className="rounded-xl">
            <Link href="/" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              Ir para início
            </Link>
          </Button>
       
      </div>
    </div>
  );
}
