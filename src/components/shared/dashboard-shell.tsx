"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ChevronRight,
  Menu,
  X,
  Plus,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/shared/brand-logo";
import { useAuth } from "@/features/auth/auth-provider";
import { signOut } from "@/lib/appwrite/auth";
import { cn, getAvatarColor, getInitials } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/personal", label: "Personal", icon: Wallet },
  { href: "/groups", label: "Groups", icon: Users },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, profile, emailVerified } = useAuth();
  const { reset } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
    } else if (!isLoading && isAuthenticated && !emailVerified) {
      router.push("/verify-email");
    }
  }, [emailVerified, isAuthenticated, isLoading, router]);

  async function handleLogout() {
    try {
      await signOut();
      reset();
      router.push("/login");
      toast.success("Signed out successfully");
    } catch {
      toast.error("Failed to sign out");
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-3">
          <BrandLogo showWordmark={false} markClassName="h-12 w-12" />
          <p className="text-sm text-zinc-400">Loading sxpense...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !emailVerified) return null;

  const avatarColor = profile ? getAvatarColor(profile.user_id) : "bg-zinc-500";
  const initials = profile ? getInitials(profile.name) : "?";

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/5 bg-zinc-900 transition-transform duration-300 dark:bg-zinc-950",
          "lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between border-b border-white/5 p-5">
          <Link href="/dashboard" className="inline-flex items-center">
            <BrandLogo textClassName="text-white" />
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1 text-zinc-400 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-4">
          <Link
            href="/personal/new"
            className="flex w-full items-center gap-2 rounded-xl bg-emerald-500/10 px-3 py-2.5 text-sm font-medium text-emerald-400 transition-colors hover:bg-emerald-500/20"
          >
            <Plus size={15} />
            Add Expense
          </Link>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                )}
              >
                <item.icon size={17} />
                {item.label}
                {active ? <ChevronRight size={13} className="ml-auto opacity-50" /> : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/5 p-4">
          <div className="flex items-center gap-3 px-2 py-2">
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white",
                avatarColor
              )}
            >
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {profile?.name ?? "User"}
              </p>
              <p className="truncate text-xs text-zinc-400">{profile?.email ?? ""}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-400 transition-all hover:bg-white/5 hover:text-zinc-200"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-zinc-100 bg-white/80 px-5 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/80 lg:hidden">
          <button onClick={() => setSidebarOpen(true)} className="text-zinc-600 dark:text-zinc-400">
            <Menu size={20} />
          </button>
          <Link href="/dashboard" className="inline-flex items-center">
            <BrandLogo textClassName="text-sm" markClassName="h-7 w-7 rounded-xl" />
          </Link>
        </header>

        <main className="page-enter flex-1 p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
