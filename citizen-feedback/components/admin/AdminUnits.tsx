"use client";

import {
  Building2,
  CirclePlus,
  Mail,
  Phone,
  UserRound,
  Users,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { Field } from "@/components/ui/Field";
import { LoadingState } from "@/components/ui/LoadingState";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { TextInput } from "@/components/ui/TextInput";
import { TextareaField } from "@/components/ui/TextareaField";
import { addUnit, setUnitActive } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import type { Unit } from "@/lib/types/domain";
import { cn } from "@/lib/utils/cn";

const INITIAL_FORM = {
  name: "",
  shortName: "",
  description: "",
  phone: "",
  email: "",
};

export function AdminUnits() {
  const { user: actor } = useSession();
  const { store, loading } = useAppStore();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<Unit | null>(null);
  const [flash, setFlash] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  if (loading || !store) {
    return <LoadingState label="Đang tải danh sách đơn vị" />;
  }

  function setField(key: keyof typeof INITIAL_FORM, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError(undefined);
  }

  function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim() || !form.shortName.trim()) {
      setError("Tên đơn vị và tên viết tắt là bắt buộc.");
      return;
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Email đơn vị không đúng định dạng.");
      return;
    }

    setBusy(true);
    const result = addUnit(form, actor.id);
    setBusy(false);

    if (!result.ok) {
      setError(result.error ?? "Không thể thêm đơn vị.");
      return;
    }

    setOpen(false);
    setForm(INITIAL_FORM);
    setError(undefined);
    setFlash({
      tone: "success",
      message: result.persisted
        ? "Đã thêm đơn vị mới và ghi nhật ký."
        : "Đã thêm trong phiên này nhưng chưa lưu được lâu dài.",
    });
  }

  function handleToggle() {
    if (!toggleTarget) return;
    setBusy(true);
    const result = setUnitActive(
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
              ? "Đã cập nhật trạng thái đơn vị."
              : "Đã cập nhật trong phiên này nhưng chưa lưu được lâu dài.",
          }
        : { tone: "error", message: result.error ?? "Không thể cập nhật." },
    );
  }

  return (
    <div className="space-y-5">
      <PageHeading
        eyebrow="Quản trị"
        title="Đơn vị xử lý"
        description="Quản lý các đơn vị có thể được phân công xử lý báo cáo. Ngưng đơn vị không ảnh hưởng tới hồ sơ đã giao."
        actions={
          <Button onClick={() => setOpen(true)}>
            <CirclePlus aria-hidden strokeWidth={1.7} className="size-4" />
            Thêm đơn vị
          </Button>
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

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {store.units.map((unit) => {
          const members = store.users.filter(
            (user) => user.unitId === unit.id,
          );
          const activeMembers = members.filter((user) => user.active).length;
          const assigned = store.reports.filter(
            (report) => report.assignedUnitId === unit.id,
          ).length;
          const openAssigned = store.reports.filter(
            (report) =>
              report.assignedUnitId === unit.id &&
              report.status !== "completed" &&
              report.status !== "rejected",
          ).length;

          return (
            <section
              key={unit.id}
              className="flex flex-col rounded-card border border-outline/20 bg-surface p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-full",
                    unit.active
                      ? "bg-primary-container text-primary"
                      : "bg-surface-variant text-on-surface/40",
                  )}
                >
                  <Building2 strokeWidth={1.6} className="size-5" />
                </span>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-caption font-medium",
                    unit.active
                      ? "border-primary/20 bg-primary-container text-primary"
                      : "border-outline/30 bg-surface-variant text-on-surface/55",
                  )}
                >
                  {unit.active ? "Đang hoạt động" : "Đã ngưng"}
                </span>
              </div>

              <h2 className="mt-3 text-section font-semibold leading-5 text-on-surface">
                {unit.name}
              </h2>
              <p className="mt-0.5 text-caption font-medium text-primary">
                {unit.shortName}
              </p>
              <p className="mt-2 line-clamp-3 flex-1 text-caption leading-5 text-on-surface/60">
                {unit.description || "Chưa có mô tả."}
              </p>

              <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-outline/12 pt-3 text-caption text-on-surface/55">
                <div className="flex items-center gap-1.5">
                  <Users
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-3.5"
                  />
                  {activeMembers}/{members.length} tài khoản
                </div>
                <div className="flex items-center gap-1.5">
                  <UserRound
                    aria-hidden
                    strokeWidth={1.5}
                    className="size-3.5"
                  />
                  {openAssigned} hồ sơ mở
                </div>
                <div>{assigned} tổng hồ sơ</div>
              </dl>

              <div className="mt-2 space-y-1 text-caption text-on-surface/50">
                {unit.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone
                      aria-hidden
                      strokeWidth={1.5}
                      className="size-3.5"
                    />
                    {unit.phone}
                  </p>
                )}
                {unit.email && (
                  <p className="flex items-center gap-1.5">
                    <Mail
                      aria-hidden
                      strokeWidth={1.5}
                      className="size-3.5"
                    />
                    {unit.email}
                  </p>
                )}
              </div>

              <div className="mt-3 border-t border-outline/12 pt-3">
                <Button
                  variant={unit.active ? "secondary" : "primary"}
                  size="sm"
                  fullWidth
                  onClick={() => {
                    setFlash(null);
                    setToggleTarget(unit);
                  }}
                >
                  {unit.active ? "Ngưng hoạt động" : "Kích hoạt lại"}
                </Button>
              </div>
            </section>
          );
        })}
      </div>

      <Notice tone="info" title="Ràng buộc nghiệp vụ">
        Không thể ngưng một đơn vị khi vẫn còn tài khoản đang hoạt động thuộc
        đơn vị đó. Hãy điều chuyển hoặc khóa tài khoản trước.
      </Notice>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setError(undefined);
        }}
        title="Thêm đơn vị xử lý"
        description="Đơn vị mới sẽ xuất hiện trong danh sách phân công của cán bộ tiếp nhận."
        panelClassName="max-w-lg"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setOpen(false);
                setError(undefined);
              }}
              disabled={busy}
            >
              Hủy
            </Button>
            <Button type="submit" form="unit-form" loading={busy}>
              Thêm đơn vị
            </Button>
          </>
        }
      >
        <form id="unit-form" onSubmit={handleCreate} noValidate className="space-y-4">
          <Field id="unit-name" label="Tên đơn vị" required>
            <TextInput
              id="unit-name"
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              placeholder="Phòng/Đội xử lý…"
              invalid={Boolean(error && !form.name.trim())}
              maxLength={120}
            />
          </Field>

          <Field
            id="unit-short"
            label="Tên viết tắt"
            required
            hint="Dùng trong bảng và bộ lọc, tối đa 40 ký tự."
          >
            <TextInput
              id="unit-short"
              value={form.shortName}
              onChange={(event) => setField("shortName", event.target.value)}
              placeholder="Ví dụ: Đô thị"
              invalid={Boolean(error && !form.shortName.trim())}
              maxLength={40}
            />
          </Field>

          <TextareaField
            id="unit-description"
            label="Mô tả chức năng"
            optional
            value={form.description}
            onChange={(event) => setField("description", event.target.value)}
            rows={3}
            maxLength={400}
            hint={`${form.description.length}/400`}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="unit-phone" label="Điện thoại" optional>
              <TextInput
                id="unit-phone"
                value={form.phone}
                onChange={(event) => setField("phone", event.target.value)}
                placeholder="028 …"
                maxLength={24}
              />
            </Field>
            <Field id="unit-email" label="Email" optional>
              <TextInput
                id="unit-email"
                type="email"
                value={form.email}
                onChange={(event) => setField("email", event.target.value)}
                placeholder="donvi@sad.gov.vn"
                maxLength={120}
              />
            </Field>
          </div>

          {error && (
            <Notice tone="error" title="Chưa thể thêm đơn vị">
              {error}
            </Notice>
          )}
        </form>
      </Dialog>

      <ConfirmDialog
        open={toggleTarget !== null}
        title={
          toggleTarget?.active ? "Ngưng đơn vị?" : "Kích hoạt đơn vị?"
        }
        description={
          toggleTarget?.active
            ? `${toggleTarget.name} sẽ không thể được chọn khi phân công mới. Hồ sơ đã giao vẫn giữ nguyên.`
            : `${toggleTarget?.name ?? ""} sẽ có thể nhận phân công xử lý trở lại.`
        }
        confirmLabel={toggleTarget?.active ? "Ngưng đơn vị" : "Kích hoạt"}
        tone={toggleTarget?.active ? "danger" : "primary"}
        loading={busy}
        onConfirm={handleToggle}
        onClose={() => setToggleTarget(null)}
      />
    </div>
  );
}
