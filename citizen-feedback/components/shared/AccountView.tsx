"use client";

import {
  ArrowRightLeft,
  Building2,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { signIn } from "@/lib/mock/auth-service";
import { DEMO_PASSWORD } from "@/lib/mock/seed";
import { useAppStore } from "@/lib/mock/use-app-store";
import { ROLE_HOME, ROLE_LABELS } from "@/lib/report-status";
import { cn } from "@/lib/utils/cn";

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof UserRound;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 px-4 py-3">
      <Icon
        aria-hidden
        strokeWidth={1.5}
        className="mt-0.5 size-4 shrink-0 text-on-surface/45"
      />
      <div className="min-w-0">
        <p className="text-caption text-on-surface/50">{label}</p>
        <p className="mt-0.5 break-words text-body font-medium text-on-surface">
          {value}
        </p>
      </div>
    </div>
  );
}

export function AccountView() {
  const router = useRouter();
  const { user, signOut } = useSession();
  const { store } = useAppStore();
  const [switchingTo, setSwitchingTo] = useState<string>();
  const [switchError, setSwitchError] = useState<string>();
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  const unit = store?.units.find((item) => item.id === user.unitId);
  const others = (store?.users ?? []).filter(
    (account) => account.active && account.id !== user.id,
  );

  function switchAccount(accountId: string) {
    const account = store?.users.find((item) => item.id === accountId);
    if (!account) return;

    setSwitchingTo(account.id);
    setSwitchError(undefined);
    const result = signIn(account.username, DEMO_PASSWORD);
    setSwitchingTo(undefined);

    if (!result.ok || !result.user) {
      setSwitchError(result.error ?? "Không thể chuyển tài khoản.");
      return;
    }

    router.replace(ROLE_HOME[result.user.role]);
    router.refresh();
  }

  return (
    <div
      className={cn(
        "space-y-5",
        user.role === "citizen" && "px-5 py-6",
      )}
    >
      <PageHeading
        eyebrow="Tài khoản"
        title="Hồ sơ & phiên đăng nhập"
        description="Thông tin tài khoản demo và công cụ chuyển nhanh giữa các vai trò."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setConfirmSignOut(true)}
          >
            <LogOut aria-hidden strokeWidth={1.6} className="size-4" />
            Đăng xuất
          </Button>
        }
      />

      <section className="overflow-hidden rounded-card border border-outline/25 bg-surface">
        <div className="flex items-center gap-3 border-b border-outline/15 bg-primary-container/35 px-4 py-4">
          <span
            aria-hidden
            className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-section font-semibold text-on-primary"
          >
            {user.initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-section font-semibold text-on-surface">
              {user.fullName}
            </p>
            <p className="mt-0.5 truncate text-caption text-on-surface/55">
              @{user.username} · {user.title}
            </p>
          </div>
          <RoleBadge role={user.role} />
        </div>

        <div className="divide-y divide-outline/12">
          <InfoRow icon={UserRound} label="Vai trò" value={ROLE_LABELS[user.role]} />
          <InfoRow
            icon={Building2}
            label="Đơn vị"
            value={unit?.name ?? user.title}
          />
          <InfoRow icon={Mail} label="Email" value={user.email} />
          <InfoRow icon={Phone} label="Điện thoại" value={user.phone} />
          {user.citizenProfile && (
            <>
              <InfoRow
                icon={ShieldCheck}
                label="Số định danh"
                value={user.citizenProfile.citizenId}
              />
              <InfoRow
                icon={ShieldCheck}
                label="Nơi thường trú"
                value={user.citizenProfile.permanentAddress}
              />
              <InfoRow
                icon={ShieldCheck}
                label="Mức định danh"
                value={user.citizenProfile.accountLevel}
              />
            </>
          )}
        </div>
      </section>

      <Notice tone="warning" title="Đây là đăng nhập mô phỏng">
        Mật khẩu demo được lưu dạng văn bản trong trình duyệt và không có máy chủ
        xác thực. Không dùng cơ chế này cho hệ thống thật.
      </Notice>

      <section aria-labelledby="switch-account" className="space-y-2">
        <div className="flex items-center gap-2">
          <ArrowRightLeft
            aria-hidden
            strokeWidth={1.5}
            className="size-4 text-on-surface/45"
          />
          <h2
            id="switch-account"
            className="text-section font-semibold text-on-surface"
          >
            Chuyển tài khoản demo
          </h2>
        </div>
        <p className="text-caption leading-5 text-on-surface/55">
          Chuyển ngay sang vai trò khác để kiểm tra luồng nghiệp vụ. Hệ thống sẽ
          đưa bạn về trang tổng quan của vai trò đó.
        </p>

        {switchError && (
          <Notice tone="error" title="Không thể chuyển tài khoản">
            {switchError}
          </Notice>
        )}

        <ul className="space-y-2">
          {others.map((account) => (
            <li key={account.id}>
              <button
                type="button"
                onClick={() => switchAccount(account.id)}
                disabled={Boolean(switchingTo)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-card border border-outline/25 bg-surface p-3.5 text-left transition-colors hover:border-primary/35 hover:bg-primary/3 disabled:cursor-not-allowed disabled:opacity-60",
                )}
              >
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-variant text-caption font-semibold text-on-surface/65"
                >
                  {account.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-label font-semibold text-on-surface">
                      {account.fullName}
                    </span>
                    <RoleBadge role={account.role} />
                  </span>
                  <span className="mt-0.5 block truncate text-caption text-on-surface/55">
                    @{account.username} · {account.title}
                  </span>
                </span>
                <span className="shrink-0 text-caption font-medium text-primary">
                  {switchingTo === account.id ? "Đang chuyển…" : "Chuyển"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <ConfirmDialog
        open={confirmSignOut}
        title="Đăng xuất khỏi phiên mô phỏng?"
        description="Bạn sẽ quay lại màn hình đăng nhập. Dữ liệu mô phỏng vẫn được giữ trên trình duyệt."
        confirmLabel="Đăng xuất"
        tone="danger"
        onConfirm={() => {
          setConfirmSignOut(false);
          signOut();
        }}
        onClose={() => setConfirmSignOut(false)}
      />
    </div>
  );
}
