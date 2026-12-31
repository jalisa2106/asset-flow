"use client";

import Link from "next/link";
import { Search, Bell, Menu, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useUiStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { resetDemoDb } from "@/lib/mock/store";

export function Topbar() {
  const { toggleMobileSidebar } = useUiStore();
  const profile = useAuthStore((s) => s.profile);

  const handleResetDemo = () => {
    resetDemoDb();
    toast.success("Demo data reset to defaults", {
      description: "Reloading view with fresh synthetic records...",
    });
    setTimeout(() => window.location.reload(), 400);
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-border bg-background px-4 md:px-6">
      <div className="flex items-center flex-1 gap-4">
        <button 
          onClick={toggleMobileSidebar}
          className="p-2 -ml-2 text-muted-foreground hover:text-foreground lg:hidden rounded-md hover:bg-muted transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search assets, users..." 
            className="w-full rounded-full border border-input bg-muted/50 py-2 pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all"
          />
        </div>
      </div>
      <div className="flex items-center gap-2 md:gap-3">
        <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[11px] font-semibold text-primary">
          <Sparkles className="h-3 w-3" />
          Demo Mode
        </span>
        <button
          type="button"
          onClick={handleResetDemo}
          title="Reset synthetic demo data"
          className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>
        <span className="hidden lg:inline-block text-sm font-medium text-muted-foreground">
          {profile ? `${profile.full_name} · ${profile.role}` : ''}
        </span>
        <button className="relative p-2 text-muted-foreground hover:text-foreground transition-colors sm:hidden">
          <Search className="h-5 w-5" />
        </button>
        <Link href="/notifications" className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500"></span>
        </Link>
      </div>
    </header>
  );
}