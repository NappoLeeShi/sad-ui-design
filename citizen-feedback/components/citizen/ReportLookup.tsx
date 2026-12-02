"use client";

import { ChevronRight, FileSearch, Search } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";

import { useSession } from "@/components/providers/SessionProvider";
import { buttonClasses } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TextInput } from "@/components/ui/TextInput";
import { reportsForUser } from "@/lib/mock/store";
import { useAppStore } from "@/lib/mock/use-app-store";
import type { ReportRecord } from "@/lib/types/report";
import { formatDateTime } from "@/lib/utils/format";

export function ReportLookup() {
  const { user } = useSession();
  const { store } = useAppStore();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [searched, setSearched] = useState(false);
  const [report, setReport] = useState<ReportRecord | null>(null);

  const recent = store
    ? [...reportsForUser(store, user)]
        .sort(
          (a, b) =>
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime(),
        )
        .slice(0, 3)
    : [];

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const needle = code.trim().toLowerCase();

    if (!needle) {
      setError("Vui lòng nhập mã báo cáo.");
      setReport(null);
      setSearched(false);
      return;
    }

    const found =
      store &&
      reportsForUser(store, user).find(
        (item) =>
          item.code.toLowerCase() === needle ||
          item.id.toLowerCase() === needle,
      );

    setError(undefined);
    setSearched(true);
    setReport(found ?? null);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <Field
          id="lookup-code"
          label="Mã báo cáo"
          required
          error={error}
          hint="Mã có dạng BC-2026-0001 hoặc HT-2026-0021."
        >
          <TextInput
            id="lookup-code"
            value={code}
            onChange={(event) => {
              setCode(event.target.value);
              if (error) setError(undefined);
            }}
            placeholder="Nhập mã báo cáo"
            autoComplete="off"
            invalid={Boolean(error)}
            className="font-mono uppercase"
          />
        </Field>
        <button type="submit" className={buttonClasses({ fullWidth: true })}>
          <Search aria-hidden strokeWidth={1.6} className="size-4" />
          Tra cứu báo cáo
        </button>
      </form>

      {searched && !report && (
        <Notice tone="warning" title="Không tìm thấy báo cáo">
          Không có báo cáo nào khớp với mã {code.trim()} trong tài khoản của bạn.
          Kiểm tra lại mã hoặc chọn từ danh sách gần đây.
        </Notice>
      )}

      {report && (
        <section aria-label="Kết quả tra cứu" className="space-y-2">
          <p className="text-caption font-semibold uppercase tracking-[0.12em] text-on-surface/45">
            Kết quả tra cứu
          </p>
          <Link
            href={`/reports/${report.category}/history/${report.id}`}
            className="block rounded-card border border-primary/30 bg-surface p-4 transition-colors hover:bg-primary/3"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-caption tabular-nums text-on-surface/55">
                {report.code}
              </span>
              <StatusBadge status={report.status} />
            </div>
            <p className="mt-2 text-body font-semibold leading-5 text-on-surface">
              {report.title}
            </p>
            <p className="mt-1 text-caption text-on-surface/55">
              Cập nhật {formatDateTime(report.statusUpdatedAt)}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-label font-medium text-primary">
              Mở chi tiết
              <ChevronRight
                aria-hidden
                strokeWidth={1.6}
                className="size-4"
              />
            </span>
          </Link>
        </section>
      )}

      <section aria-label="Báo cáo gần đây">
        <div className="flex items-center gap-2">
          <FileSearch
            aria-hidden
            strokeWidth={1.5}
            className="size-4 text-on-surface/45"
          />
          <h2 className="text-label font-semibold text-on-surface">
            Báo cáo gần đây
          </h2>
        </div>
        {recent.length === 0 ? (
          <p className="mt-2 text-caption text-on-surface/55">
            Bạn chưa gửi báo cáo nào.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {recent.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    setCode(item.code);
                    setReport(item);
                    setSearched(true);
                    setError(undefined);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-control border border-outline/25 bg-surface px-3.5 py-2.5 text-left transition-colors hover:border-primary/35"
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-caption text-on-surface/55">
                      {item.code}
                    </span>
                    <span className="mt-0.5 block truncate text-label font-medium text-on-surface">
                      {item.title}
                    </span>
                  </span>
                  <StatusBadge status={item.status} showDot={false} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Notice tone="info" title="Bảo vệ thông tin">
        Kết quả tra cứu chỉ hiển thị báo cáo do chính tài khoản đang đăng nhập gửi
        lên. Bản mô phỏng không kết nối cơ sở dữ liệu thật.
      </Notice>
    </div>
  );
}
