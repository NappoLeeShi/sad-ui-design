"use client";

import {
  Building2,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useMemo, useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { Pagination } from "@/components/ui/Pagination";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { SearchInput } from "@/components/ui/SearchInput";
import { SelectField } from "@/components/ui/SelectField";
import { Switch } from "@/components/ui/Switch";
import { setUserActive, setUserUnit } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import { ROLE_LABELS } from "@/lib/report-status";
import type { Unit, UserAccount } from "@/lib/types/domain";
import type { UserRole as Role } from "@/lib/types/report";
import { cn } from "@/lib/utils/cn";

const ROLE_ORDER: Role[] = [
  "citizen",
  "intake",
  "processing",
  "supervisor",
  "admin",
];

type StatusFilter = "all" | "active" | "locked";

export function AdminUsers() {
  const { user: actor } = useSession();
  const { store, loading } = useAppStore();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<Role | "all">("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [toggleTarget, setToggleTarget] = useState<UserAccount | null>(null);
  const [unitTarget, setUnitTarget] = useState<UserAccount | null>(null);
  const [unitId, setUnitId] = useState("");
  const [flash, setFlash] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const pageSize = 8;

  const filtered = useMemo(() => {
    if (!store) return [];
    const needle = query.trim().toLowerCase();

    return [...store.users]
      .filter((item) => role === "all" || item.role === role)
      .filter((item) =>
        status === "all"
          ? true
          : status === "active"
            ? item.active
            : !item.active,
      )
      .filter(
        (item) =>
          !needle ||
          item.fullName.toLowerCase().includes(needle) ||
          item.username.toLowerCase().includes(needle) ||
          item.email.toLowerCase().includes(needle) ||
          item.title.toLowerCase().includes(needle),
      )
      .sort(
        (a, b) =>
          ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role) ||
          a.fullName.localeCompare(b.fullName, "vi"),
      );
  }, [store, query, role, status]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function applyQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function applyRole(value: Role | "all") {
    setRole(value);
    setPage(1);
  }

  function applyStatus(value: StatusFilter) {
    setStatus(value);
    setPage(1);
  }

  if (loading || !store) {
    return <LoadingState label="Đang tải danh sách tài khoản" />;
  }

  function handleToggle() {
    if (!toggleTarget) return;
    setBusy(true);
    const result = setUserActive(
      toggleTarget.id,
      !toggleTarget.active,
      actor.id,
    );
    setBusy(false);
    setToggleTarget(null);
    setFlash(
      result.ok
        ? {
            tone: "success",
            message: result.persisted
              ? "Đã cập nhật trạng thái tài khoản."
              : "Đã cập nhật trong phiên này nhưng chưa lưu được lâu dài.",
          }
        : { tone: "error", message: result.error ?? "Không thể cập nhật." },
    );
  }

  function handleUnitSave() {
    if (!unitTarget) return;
    setBusy(true);
    const result = setUserUnit(unitTarget.id, unitId, actor.id);
    setBusy(false);
    if (!result.ok) {
      setFlash({ tone: "error", message: result.error ?? "Không thể đổi đơn vị." });
      return;
    }
    setUnitTarget(null);
    setFlash({
      tone: "success",
      message: result.persisted
        ? "Đã cập nhật đơn vị cho tài khoản."
        : "Đã cập nhật trong phiên này nhưng chưa lưu được lâu dài.",
    });
  }

  const activeUnits = store.units.filter((unit) => unit.active);

  function unitLabel(unit: Unit | undefined): string {
    return unit?.name ?? "Không thuộc đơn vị";
  }

  const filteredActive = filtered.filter((item) => item.active).length;

  return (
    <div className="space-y-5">
      <PageHeading
        eyebrow="Quản trị"
        title="Người dùng"
        description="Khóa/mở tài khoản và điều chuyển đơn vị. Vai trò được cố định theo tài khoản demo để tránh phá vỡ luồng nghiệp vụ."
        actions={
          <div className="flex items-center gap-2 rounded-control border border-outline/25 bg-surface px-3 py-2 text-caption text-on-surface/60">
            <ShieldCheck
              aria-hidden
              strokeWidth={1.5}
              className="size-4 text-primary"
            />
            {filteredActive}/{filtered.length} đang hoạt động
          </div>
        }
      />

      {flash && (
        <Notice
          tone={flash.tone}
          title={flash.tone === "success" ? "Đã cập nhật" : "Không thể thực hiện"}
        >
          {flash.message}
        </Notice>
      )}

      <div className="rounded-card border border-outline/20 bg-surface p-3.5">
        <SearchInput
          value={query}
          onChange={applyQuery}
          placeholder="Tìm theo họ tên, tên đăng nhập, email hoặc chức danh"
          label="Tìm tài khoản"
        />

        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-caption text-on-surface/50">
              Vai trò
            </span>
            <select
              value={role}
              onChange={(event) =>
                applyRole(event.target.value as Role | "all")
              }
              className="h-10 w-full rounded-control border border-outline/35 bg-surface px-2.5 text-label text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="all">Tất cả vai trò</option>
              {ROLE_ORDER.map((item) => (
                <option key={item} value={item}>
                  {ROLE_LABELS[item]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-caption text-on-surface/50">
              Trạng thái
            </span>
            <select
              value={status}
              onChange={(event) =>
                applyStatus(event.target.value as StatusFilter)
              }
              className="h-10 w-full rounded-control border border-outline/35 bg-surface px-2.5 text-label text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="locked">Đã khóa</option>
            </select>
          </label>
        </div>

        <p className="mt-2.5 border-t border-outline/12 pt-2.5 text-caption text-on-surface/50">
          {filtered.length} tài khoản
        </p>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Không có tài khoản phù hợp"
          description="Thử xóa từ khóa hoặc chọn vai trò/trạng thái khác."
        />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-card border border-outline/20 bg-surface lg:block">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-outline/20 bg-surface-variant/60 text-caption uppercase tracking-[0.08em] text-on-surface/50">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Tài khoản
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Vai trò
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Đơn vị
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Hoạt động
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline/12">
                {visible.map((account) => {
                  const unit = store.units.find(
                    (item) => item.id === account.unitId,
                  );
                  const isSelf = account.id === actor.id;

                  return (
                    <tr key={account.id} className="align-middle">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden
                            className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-variant text-caption font-semibold text-on-surface/65"
                          >
                            {account.initials}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-label font-semibold text-on-surface">
                              {account.fullName}
                              {isSelf && (
                                <span className="ml-1.5 text-caption font-normal text-primary">
                                  (bạn)
                                </span>
                              )}
                            </p>
                            <p className="truncate text-caption text-on-surface/50">
                              @{account.username} · {account.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <RoleBadge role={account.role} />
                        <p className="mt-1 text-caption text-on-surface/45">
                          {account.title}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-label text-on-surface/70">
                        {account.role === "citizen" ? "—" : unitLabel(unit)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={account.active}
                            label={`${account.active ? "Khóa" : "Mở khóa"} ${account.fullName}`}
                            disabled={isSelf}
                            onChange={() => {
                              setFlash(null);
                              setToggleTarget(account);
                            }}
                          />
                          <span
                            className={cn(
                              "text-caption",
                              account.active
                                ? "text-on-surface/60"
                                : "text-error",
                            )}
                          >
                            {account.active ? "Đang hoạt động" : "Đã khóa"}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={account.role === "citizen"}
                          onClick={() => {
                            setUnitId(account.unitId ?? activeUnits[0]?.id ?? "");
                            setUnitTarget(account);
                          }}
                        >
                          <Building2
                            aria-hidden
                            strokeWidth={1.6}
                            className="size-4"
                          />
                          Đổi đơn vị
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="space-y-2.5 lg:hidden">
            {visible.map((account) => {
              const unit = store.units.find(
                (item) => item.id === account.unitId,
              );
              const isSelf = account.id === actor.id;

              return (
                <li
                  key={account.id}
                  className="rounded-card border border-outline/20 bg-surface p-4"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden
                      className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-variant text-label font-semibold text-on-surface/65"
                    >
                      {account.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body font-semibold text-on-surface">
                        {account.fullName}
                        {isSelf && (
                          <span className="ml-1.5 text-caption font-normal text-primary">
                            (bạn)
                          </span>
                        )}
                      </p>
                      <p className="truncate text-caption text-on-surface/50">
                        @{account.username}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <RoleBadge role={account.role} />
                        <span className="text-caption text-on-surface/55">
                          {account.role === "citizen" ? "—" : unitLabel(unit)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-outline/12 pt-3">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={account.active}
                        label={`${account.active ? "Khóa" : "Mở khóa"} ${account.fullName}`}
                        disabled={isSelf}
                        onChange={() => {
                          setFlash(null);
                          setToggleTarget(account);
                        }}
                      />
                      <span
                        className={cn(
                          "text-caption",
                          account.active ? "text-on-surface/60" : "text-error",
                        )}
                      >
                        {account.active ? "Đang hoạt động" : "Đã khóa"}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={account.role === "citizen"}
                      onClick={() => {
                        setUnitId(account.unitId ?? activeUnits[0]?.id ?? "");
                        setUnitTarget(account);
                      }}
                    >
                      Đổi đơn vị
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>

          <Pagination
            page={safePage}
            pageCount={pageCount}
            total={filtered.length}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </>
      )}

      <Notice tone="info" title="Phạm vi quản trị mô phỏng">
        Vai trò không thể thay đổi để giữ nguyên luồng nghiệp vụ demo. Tài khoản
        đang đăng nhập không thể tự khóa, và hệ thống luôn giữ ít nhất một quản
        trị viên hoạt động.
      </Notice>

      <ConfirmDialog
        open={toggleTarget !== null}
        title={
          toggleTarget?.active ? "Khóa tài khoản?" : "Mở khóa tài khoản?"
        }
        description={
          toggleTarget?.active
            ? `${toggleTarget.fullName} sẽ không thể đăng nhập hoặc thực hiện hành động cho tới khi được mở khóa.`
            : `${toggleTarget?.fullName ?? ""} sẽ có thể đăng nhập lại và tiếp tục công việc.`
        }
        confirmLabel={toggleTarget?.active ? "Khóa tài khoản" : "Mở khóa"}
        tone={toggleTarget?.active ? "danger" : "primary"}
        loading={busy}
        onConfirm={handleToggle}
        onClose={() => setToggleTarget(null)}
      />

      <Dialog
        open={unitTarget !== null}
        onClose={() => setUnitTarget(null)}
        title="Điều chuyển đơn vị"
        description={`Chọn đơn vị xử lý cho ${unitTarget?.fullName ?? ""}. Thay đổi được ghi vào nhật ký hệ thống.`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setUnitTarget(null)}
              disabled={busy}
            >
              Hủy
            </Button>
            <Button onClick={handleUnitSave} loading={busy}>
              Lưu thay đổi
            </Button>
          </>
        }
      >
        <SelectField
          id="user-unit"
          label="Đơn vị"
          required
          value={unitId}
          onChange={(event) => setUnitId(event.target.value)}
          options={activeUnits.map((unit) => ({
            value: unit.id,
            label: unit.name,
          }))}
          placeholder="Chọn đơn vị"
          hint="Chỉ hiển thị đơn vị đang hoạt động."
        />
        <div className="mt-3 flex items-start gap-2 rounded-control border border-outline/20 bg-surface-variant/50 px-3 py-2.5 text-caption leading-5 text-on-surface/60">
          <UserRound
            aria-hidden
            strokeWidth={1.5}
            className="mt-0.5 size-4 shrink-0 text-on-surface/45"
          />
          Báo cáo đã phân công cho cán bộ này không tự động chuyển đơn vị. Cần
          phân công lại nếu cần thiết.
        </div>
      </Dialog>
    </div>
  );
}
