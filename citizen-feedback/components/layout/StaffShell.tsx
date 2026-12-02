"use client";

import {
  Bell,
  Building2,
  ClipboardList,
  FileText,
  Home,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquarePlus,
  Search,
  Settings,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Brand } from "@/components/layout/Brand";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { unreadNotificationCount } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import { ROLE_LABELS } from "@/lib/report-status";
import type { UserRole } from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  match?: (pathname: string) => boolean;
}

const NAV_BY_ROLE: Record<UserRole, NavItem[]> = {
  citizen: [
    {
      href: "/home",
      label: "Trang chủ",
      icon: Home,
      match: (pathname) => pathname === "/home",
    },
    {
      href: "/feedback",
      label: "Gửi phản ánh",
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
    { href: "/notifications", label: "Thông báo", icon: Bell },
    { href: "/account", label: "Tài khoản", icon: UserRound },
  ],
  intake: [
    { href: "/intake", label: "Tổng quan", icon: LayoutDashboard },
    {
      href: "/intake/reports",
      label: "Hàng đợi tiếp nhận",
      icon: Inbox,
      match: (pathname) => pathname.startsWith("/intake/reports"),
    },
    { href: "/notifications", label: "Thông báo", icon: Bell },
    { href: "/account", label: "Tài khoản", icon: UserRound },
  ],
  processing: [
    { href: "/processing", label: "Tổng quan", icon: LayoutDashboard },
    {
      href: "/processing/reports",
      label: "Việc của tôi",
      icon: ClipboardList,
      match: (pathname) => pathname.startsWith("/processing/reports"),
    },
    { href: "/notifications", label: "Thông báo", icon: Bell },
    { href: "/account", label: "Tài khoản", icon: UserRound },
  ],
  supervisor: [
    { href: "/supervisor", label: "Tổng quan", icon: LayoutDashboard },
    {
      href: "/supervisor/reports",
      label: "Tất cả báo cáo",
      icon: ClipboardList,
      match: (pathname) => pathname.startsWith("/supervisor/reports"),
    },
    { href: "/notifications", label: "Thông báo", icon: Bell },
    { href: "/account", label: "Tài khoản", icon: UserRound },
  ],
  admin: [
    { href: "/admin", label: "Tổng quan", icon: LayoutDashboard },
    {
      href: "/admin/users",
      label: "Người dùng",
      icon: Users,
      match: (pathname) => pathname.startsWith("/admin/users"),
    },
    {
      href: "/admin/units",
      label: "Đơn vị",
      icon: Building2,
      match: (pathname) => pathname.startsWith("/admin/units"),
    },
    {
      href: "/admin/config",
      label: "Cấu hình",
      icon: Settings,
      match: (pathname) => pathname.startsWith("/admin/config"),
    },
    {
      href: "/admin/audit",
      label: "Nhật ký",
      icon: FileText,
      match: (pathname) => pathname.startsWith("/admin/audit"),
    },
    { href: "/notifications", label: "Thông báo", icon: Bell },
    { href: "/account", label: "Tài khoản", icon: UserRound },
  ],
};

function isActive(item: NavItem, pathname: string): boolean {
  if (item.match) return item.match(pathname);
  if (
    item.href === "/home" ||
    item.href === "/intake" ||
    item.href === "/processing" ||
    item.href === "/supervisor" ||
    item.href === "/admin"
  ) {
    return pathname === item.href;
  }
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function currentSection(nav: NavItem[], pathname: string): string {
  return nav.find((item) => isActive(item, pathname))?.label ?? "Không gian làm việc";
}

interface SidebarContentProps {
  onNavigate?: () => void;
}

function SidebarContent({ onNavigate }: SidebarContentProps) {
  const pathname = usePathname();
  const { user, signOut } = useSession();
  const { store } = useAppStore();
  const nav = NAV_BY_ROLE[user.role] ?? [];
  const unread = store ? unreadNotificationCount(store, user.id) : 0;
  const unit = store?.units.find((item) => item.id === user.unitId);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-outline/15 px-5 py-4">
        <Brand />
      </div>

      <div className="border-b border-outline/15 bg-primary-container/45 px-5 py-4">
        <p className="text-caption font-semibold uppercase tracking-[0.12em] text-primary">
          {ROLE_LABELS[user.role]}
        </p>
        <p className="mt-1 truncate text-body font-semibold text-on-surface">
          {user.fullName}
        </p>
        <p className="mt-0.5 truncate text-caption text-on-surface/55">
          {unit?.name ?? user.title}
        </p>
      </div>

      <nav aria-label="Điều hướng nghiệp vụ" className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = isActive(item, pathname);
            const showUnread = item.href === "/notifications" && unread > 0;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-control px-3 py-2.5 text-body transition-colors",
                    active
                      ? "bg-primary-container font-semibold text-primary"
                      : "text-on-surface/70 hover:bg-surface-variant hover:text-on-surface",
                  )}
                >
                  <Icon
                    aria-hidden
                    strokeWidth={active ? 2 : 1.6}
                    className="size-[1.1rem] shrink-0"
                  />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {showUnread && (
                    <span className="grid min-w-5 place-items-center rounded-full bg-error px-1 text-[0.625rem] font-semibold leading-5 text-on-error">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-outline/15 p-3">
        <div className="flex items-center gap-3 rounded-control px-2 py-2">
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-label font-semibold text-on-primary"
          >
            {user.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-label font-semibold text-on-surface">
              {user.fullName}
            </p>
            <p className="truncate text-caption text-on-surface/55">
              {user.username}
            </p>
          </div>
          <button
            type="button"
            onClick={signOut}
            aria-label="Đăng xuất"
            className="grid size-9 shrink-0 place-items-center rounded-full text-on-surface/55 transition-colors hover:bg-surface-variant hover:text-on-surface"
          >
            <LogOut aria-hidden strokeWidth={1.6} className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function StaffShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user } = useSession();
  const { store } = useAppStore();
  const [open, setOpen] = useState(false);
  const nav = NAV_BY_ROLE[user.role] ?? [];
  const unread = store ? unreadNotificationCount(store, user.id) : 0;
  const unit = store?.units.find((item) => item.id === user.unitId);
  const section = currentSection(nav, pathname);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="min-h-dvh bg-surface-variant">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-outline/20 bg-surface lg:block">
        <SidebarContent />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-on-surface/45"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[86vw] flex-col border-r border-outline/20 bg-surface shadow-[0_24px_60px_-24px_rgba(0,0,0,0.45)]">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng menu"
              className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full text-on-surface/55 hover:bg-surface-variant"
            >
              <X aria-hidden strokeWidth={1.6} className="size-4" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-outline/20 bg-surface lg:pl-[264px]">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Mở menu"
            className="grid size-10 shrink-0 place-items-center rounded-control text-on-surface/70 transition-colors hover:bg-surface-variant lg:hidden"
          >
            <Menu aria-hidden strokeWidth={1.6} className="size-5" />
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-caption text-on-surface/50">
              {ROLE_LABELS[user.role]} · {unit?.shortName ?? user.title}
            </p>
            <p className="truncate text-body font-semibold text-on-surface">
              {section}
            </p>
          </div>

          <Link
            href="/notifications"
            aria-label={unread > 0 ? `Thông báo, ${unread} chưa đọc` : "Thông báo"}
            className="relative grid size-10 shrink-0 place-items-center rounded-full text-on-surface/65 transition-colors hover:bg-surface-variant hover:text-on-surface"
          >
            <Bell aria-hidden strokeWidth={1.6} className="size-5" />
            {unread > 0 && (
              <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-error px-1 text-[0.625rem] font-semibold leading-4 text-on-error">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>

          <Link
            href="/account"
            className="flex shrink-0 items-center gap-2 rounded-full border border-outline/25 py-1 pl-1 pr-2 transition-colors hover:bg-surface-variant"
          >
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-full bg-primary text-caption font-semibold text-on-primary"
            >
              {user.initials}
            </span>
            <span className="hidden max-w-[9rem] truncate text-label font-medium text-on-surface sm:block">
              {user.fullName}
            </span>
            <RoleBadge role={user.role} className="hidden xl:inline-flex" />
          </Link>
        </div>
      </header>

      <main id="main-content" className="lg:pl-[264px]">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
