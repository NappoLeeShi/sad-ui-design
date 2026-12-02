"use client";

import {
  BellRing,
  Database,
  RotateCcw,
  Save,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LoadingState } from "@/components/ui/LoadingState";
import { Notice } from "@/components/ui/Notice";
import { PageHeading } from "@/components/ui/PageHeading";
import { SelectField } from "@/components/ui/SelectField";
import { Switch } from "@/components/ui/Switch";
import { TextInput } from "@/components/ui/TextInput";
import {
  resetStore,
  setCategoryEnabled,
  updateSettings,
} from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import {
  REPORT_CATEGORIES,
  REPORT_CATEGORY_META,
} from "@/lib/report-catalog";
import {
  REPORT_PRIORITIES,
  REPORT_PRIORITY_META,
} from "@/lib/report-status";
import type { ReportCategory, ReportPriority } from "@/lib/types/report";

export function AdminConfig() {
  const { user: actor } = useSession();
  const { store, loading } = useAppStore();
  const [pageSizeDraft, setPageSizeDraft] = useState<string | null>(null);
  const [priorityDraft, setPriorityDraft] = useState<ReportPriority | null>(
    null,
  );
  const [flash, setFlash] = useState<{
    tone: "success" | "error" | "warning";
    message: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);

  const enabledKey = store?.settings.enabledCategories.join(",");

  if (loading || !store) {
    return <LoadingState label="Đang tải cấu hình" />;
  }

  const pageSize = pageSizeDraft ?? String(store.settings.pageSize);
  const priority = priorityDraft ?? store.settings.defaultPriority;

  function handleCategory(category: ReportCategory, enabled: boolean) {
    const result = setCategoryEnabled(category, enabled, actor.id);
    setFlash(
      result.ok
        ? {
            tone: "success",
            message: `${enabled ? "Đã bật" : "Đã tắt"} danh mục ${REPORT_CATEGORY_META[category].label.toLowerCase()}.`,
          }
        : { tone: "error", message: result.error ?? "Không thể thay đổi." },
    );
  }

  function handleSave() {
    const parsed = Number(pageSize);
    if (!Number.isInteger(parsed) || parsed < 4 || parsed > 20) {
      setFlash({
        tone: "error",
        message: "Số dòng mỗi trang phải là số nguyên từ 4 đến 20.",
      });
      return;
    }

    setBusy(true);
    const result = updateSettings(
      { pageSize: parsed, defaultPriority: priority },
      actor.id,
    );
    setBusy(false);

    if (result.ok) {
      setPageSizeDraft(null);
      setPriorityDraft(null);
    }

    setFlash(
      result.ok
        ? {
            tone: "success",
            message: result.persisted
              ? "Đã lưu cấu hình chung."
              : "Đã lưu trong phiên này nhưng chưa ghi được lâu dài.",
          }
        : { tone: "error", message: result.error ?? "Không thể lưu cấu hình." },
    );
  }

  function handleReset() {
    setBusy(true);
    const result = resetStore(actor.id);
    setBusy(false);
    setConfirmReset(false);
    if (result.ok) {
      setPageSizeDraft(null);
      setPriorityDraft(null);
    }
    setFlash(
      result.ok
        ? {
            tone: "warning",
            message:
              "Đã khôi phục toàn bộ dữ liệu mẫu. Các thay đổi mô phỏng trước đó đã bị xóa.",
          }
        : { tone: "error", message: result.error ?? "Không thể khôi phục." },
    );
  }

  return (
    <div className="space-y-5">
      <PageHeading
        eyebrow="Quản trị"
        title="Cấu hình hệ thống"
        description="Điều chỉnh danh mục tiếp nhận, mức ưu tiên mặc định và số dòng hiển thị trong bản mô phỏng."
      />

      {flash && (
        <Notice
          tone={flash.tone}
          title={
            flash.tone === "success"
              ? "Đã cập nhật"
              : flash.tone === "warning"
                ? "Dữ liệu đã được khôi phục"
                : "Không thể thực hiện"
          }
        >
          {flash.message}
        </Notice>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-card border border-outline/20 bg-surface p-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              aria-hidden
              strokeWidth={1.6}
              className="size-4 text-primary"
            />
            <h2 className="text-section font-semibold text-on-surface">
              Danh mục tiếp nhận
            </h2>
          </div>
          <p className="mt-1.5 text-caption leading-5 text-on-surface/55">
            Danh mục bị tắt sẽ không hiển thị cho người dân khi gửi báo cáo. Phải
            giữ ít nhất một danh mục hoạt động.
          </p>

          <ul className="mt-4 space-y-2" key={enabledKey}>
            {REPORT_CATEGORIES.map((category) => {
              const meta = REPORT_CATEGORY_META[category];
              const enabled = store.settings.enabledCategories.includes(category);

              return (
                <li
                  key={category}
                  className="flex items-center justify-between gap-3 rounded-control border border-outline/20 bg-surface-variant/40 px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-label font-semibold text-on-surface">
                      {meta.label}
                    </p>
                    <p className="mt-0.5 text-caption leading-5 text-on-surface/55">
                      {meta.description}
                    </p>
                  </div>
                  <Switch
                    checked={enabled}
                    label={`${enabled ? "Tắt" : "Bật"} ${meta.label}`}
                    onChange={(next) => handleCategory(category, next)}
                  />
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-card border border-outline/20 bg-surface p-5">
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              aria-hidden
              strokeWidth={1.6}
              className="size-4 text-primary"
            />
            <h2 className="text-section font-semibold text-on-surface">
              Cấu hình chung
            </h2>
          </div>
          <p className="mt-1.5 text-caption leading-5 text-on-surface/55">
            Các giá trị này được dùng ở bảng danh sách và khi phân công báo cáo.
          </p>

          <div className="mt-4 space-y-4">
            <label className="block">
              <span className="text-label font-medium text-on-surface">
                Số dòng mỗi trang
              </span>
              <TextInput
                type="number"
                min={4}
                max={20}
                value={pageSize}
                onChange={(event) => setPageSizeDraft(event.target.value)}
                className="mt-1.5"
                aria-describedby="page-size-hint"
              />
              <span
                id="page-size-hint"
                className="mt-1 block text-caption text-on-surface/50"
              >
                Từ 4 đến 20 dòng. Hiện tại: {store.settings.pageSize}.
              </span>
            </label>

            <SelectField
              id="default-priority"
              label="Mức ưu tiên mặc định"
              value={priority}
              onChange={(event) =>
                setPriorityDraft(event.target.value as ReportPriority)
              }
              options={REPORT_PRIORITIES.map((item) => ({
                value: item,
                label: `${REPORT_PRIORITY_META[item].label} · SLA ${REPORT_PRIORITY_META[item].slaDays} ngày`,
              }))}
              hint="Chỉ dùng làm giá trị gợi ý; ưu tiên báo cáo mới vẫn được suy ra từ loại sự việc."
            />

            <Button onClick={handleSave} loading={busy}>
              <Save aria-hidden strokeWidth={1.6} className="size-4" />
              Lưu cấu hình
            </Button>
          </div>
        </section>

        <section className="rounded-card border border-outline/20 bg-surface p-5">
          <div className="flex items-center gap-2">
            <BellRing
              aria-hidden
              strokeWidth={1.6}
              className="size-4 text-primary"
            />
            <h2 className="text-section font-semibold text-on-surface">
              Thông báo
            </h2>
          </div>
          <p className="mt-2 text-caption leading-5 text-on-surface/60">
            Hệ thống tự động tạo thông báo trong ứng dụng khi báo cáo đổi trạng
            thái hoặc được phân công. Bản mô phỏng không gửi email, SMS hoặc
            thông báo đẩy ra ngoài trình duyệt.
          </p>
          <ul className="mt-3 space-y-1.5 text-caption leading-5 text-on-surface/55">
            <li>· Người dân nhận thông báo khi tiếp nhận, phân công, yêu cầu bổ sung, hoàn thành hoặc bị từ chối.</li>
            <li>· Cán bộ xử lý nhận thông báo khi được phân công hoặc khi người dân bổ sung thông tin.</li>
            <li>· Giám sát nhận thông báo khi có kết quả chờ phê duyệt.</li>
          </ul>
        </section>

        <section className="rounded-card border border-error/25 bg-surface p-5">
          <div className="flex items-center gap-2">
            <Database
              aria-hidden
              strokeWidth={1.6}
              className="size-4 text-error"
            />
            <h2 className="text-section font-semibold text-on-surface">
              Dữ liệu mô phỏng
            </h2>
          </div>
          <p className="mt-1.5 text-caption leading-5 text-on-surface/60">
            Khôi phục toàn bộ tài khoản, đơn vị, báo cáo, thông báo và nhật ký về
            bộ dữ liệu mẫu ban đầu. Hành động này xóa mọi thay đổi bạn đã thực
            hiện trong trình duyệt.
          </p>
          <div className="mt-3 flex items-center justify-between gap-3 rounded-control border border-outline/20 bg-surface-variant/40 px-3.5 py-2.5">
            <div>
              <p className="text-caption text-on-surface/50">Khởi tạo lúc</p>
              <p className="text-label font-medium tabular-nums text-on-surface">
                {new Intl.DateTimeFormat("vi-VN", {
                  dateStyle: "short",
                  timeStyle: "short",
                }).format(new Date(store.seededAt))}
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw aria-hidden strokeWidth={1.6} className="size-4" />
              Khôi phục
            </Button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Khôi phục dữ liệu mẫu?"
        description="Toàn bộ báo cáo, thông báo và thay đổi tài khoản/đơn vị sẽ bị xóa và tạo lại từ bộ dữ liệu gốc. Hành động không thể hoàn tác."
        confirmLabel="Khôi phục dữ liệu"
        tone="danger"
        loading={busy}
        onConfirm={handleReset}
        onClose={() => setConfirmReset(false)}
      />
    </div>
  );
}
