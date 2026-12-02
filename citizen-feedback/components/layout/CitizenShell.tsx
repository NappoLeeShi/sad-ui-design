"use client";

import {
  Bell,
  Home,
  MessageSquarePlus,
  Search,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { useAppStore } from "@/lib/mock/use-app-store";
import { unreadNotificationCount } from "@/lib/mock/store";
import { useSession } from "@/components/providers/SessionProvider";
import { cn } from "@/lib/utils/cn";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match?: (pathname: string) => boolean;
}

const items: NavItem[] = [
  {
    href: "/home",
    label: "Trang chủ",
    icon: Home,
    match: (pathname) => pathname === "/home",
  },
  {
    href: "/feedback",
    label: "Phản ánh",
    icon: MessageSquarePlus,
    match: (pathname) =>
      pathname.startsWith("/feedback") || pathname.startsWith("/reports"),
  },
  {
    href: "/lookup",
    label: "Tra cứu",
    icon: Search,
    match: (pathname) => pathname.startsWith("/lookup"),
  },
  {
    href: "/notifications",
    label: "Thông báo",
    icon: Bell,
    match: (pathname) => pathname.startsWith("/notifications"),
  },
  {
    href: "/account",
    label: "Tài khoản",
    icon: UserRound,
    match: (pathname) => pathname.startsWith("/account"),
  },
];

export function CitizenShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useSession();
  const { store } = useAppStore();
  const unread = store ? unreadNotificationCount(store, user.id) : 0;

  return (
    <>
      <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col border-x border-outline/15 bg-surface shadow-[0_0_60px_-32px_rgba(0,0,0,0.28)]">
        <div aria-hidden className="h-1 shrink-0 bg-primary" />
        <div className="flex flex-1 flex-col pb-[calc(4.75rem+env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>

      <nav
        aria-label="Điều hướng chính"
        className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-outline/20 bg-surface px-1 pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="grid grid-cols-5">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.match
              ? item.match(pathname)
              : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-16 flex-col items-center justify-center gap-1 rounded-control px-1 text-caption transition-colors",
                    active
                      ? "font-semibold text-primary"
                      : "text-on-surface/55 hover:text-on-surface",
                  )}
                >
                  <span className="relative">
                    <Icon
                      aria-hidden
                      strokeWidth={active ? 2 : 1.6}
                      className="size-5"
                    />
                    {item.href === "/notifications" && unread > 0 && (
                      <span className="absolute -right-2.5 -top-2 grid min-w-4 place-items-center rounded-full bg-error px-1 text-[0.625rem] font-semibold leading-4 text-on-error">
                        {unread > 9 ? "9+" : unread}
                      </span>
                    )}
                  </span>
                  <span className="truncate">{item.label}</span>
                  {active && (
                    <span
                      aria-hidden
                      className="absolute -top-px h-0.5 w-7 rounded-full bg-primary"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
