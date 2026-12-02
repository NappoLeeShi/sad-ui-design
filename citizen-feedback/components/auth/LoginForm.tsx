"use client";

import {
  ArrowRight,
  CircleCheck,
  Clock,
  Eye,
  EyeOff,
  FileText,
  LogIn,
  ShieldCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { Brand, BrandMark } from "@/components/layout/Brand";
import { RoleBadge } from "@/components/ui/RoleBadge";
import { Button } from "@/components/ui/Button";
import { Field, fieldDescribedBy } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { TextInput } from "@/components/ui/TextInput";
import { safeNextPath } from "@/lib/auth/routes";
import { getSession, signIn } from "@/lib/mock/auth-service";
import { DEMO_PASSWORD } from "@/lib/mock/seed";
import { useAppStore } from "@/lib/mock/use-app-store";
import { ROLE_LABELS } from "@/lib/report-status";
import type { UserAccount } from "@/lib/types/domain";

export interface LoginFormProps {
  accounts: UserAccount[];
  nextPath?: string;
}

const steps = [
  "Gửi phản ánh kèm vị trí, hình ảnh.",
  "Theo dõi tiến độ theo mã báo cáo.",
  "Nhận kết quả đã được phê duyệt.",
] as const;

export function LoginForm({ accounts, nextPath }: LoginFormProps) {
  const router = useRouter();
  const { store } = useAppStore();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedId, setSelectedId] = useState<string>();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const activeAccounts = (store?.users ?? accounts).filter(
    (account) => account.active,
  );

  useEffect(() => {
    const session = getSession();
    if (session) {
      router.replace(safeNextPath(session.role, nextPath));
    }
  }, [router, nextPath]);

  function chooseAccount(account: UserAccount) {
    setUsername(account.username);
    setPassword(DEMO_PASSWORD);
    setSelectedId(account.id);
    setError(undefined);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError(undefined);
    setSubmitting(true);
    const result = signIn(username, password);

    if (!result.ok || !result.user) {
      setSubmitting(false);
      setError(result.error ?? "Không thể đăng nhập. Vui lòng thử lại.");
      return;
    }

    router.replace(safeNextPath(result.user.role, nextPath));
    router.refresh();
    setSubmitting(false);
  }

  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[1.06fr_0.94fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-primary px-10 py-12 text-on-primary lg:flex xl:px-14">
        <div aria-hidden className="absolute -right-24 -top-24 size-72 rounded-full border border-on-primary/15" />
        <div aria-hidden className="absolute -bottom-20 -left-16 size-64 rounded-full border border-on-primary/10" />

        <Brand inverse />

        <div className="relative max-w-[34rem] py-12">
          <p className="text-caption font-semibold uppercase tracking-[0.2em] text-on-primary/70">
            Một cửa vào chung
          </p>
          <h1 className="mt-4 text-[2.35rem] font-semibold leading-[1.12] tracking-tight">
            Góp ý, phản ánh
            <br />
            <span className="text-on-primary/75">đi đúng người, đúng việc.</span>
          </h1>
          <p className="mt-4 max-w-[30rem] text-body leading-6 text-on-primary/75">
            Người dân gửi thông tin. Cán bộ tiếp nhận, phân công và xử lý trên
            cùng một dòng trạng thái. Cấp giám sát phê duyệt kết quả trước khi
            công bố.
          </p>

          <ol className="mt-8 space-y-4">
            {steps.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-on-primary/15 text-caption font-semibold tabular-nums"
                >
                  {index + 1}
                </span>
                <span className="text-body leading-6 text-on-primary/85">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="relative max-w-[26rem] rotate-[-1.2deg] rounded-card bg-surface p-4 text-on-surface shadow-[0_24px_60px_-30px_color-mix(in_srgb,var(--md-on-surface)_35%,transparent)]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-caption tabular-nums text-on-surface/55">
              HT-2026-0131
            </span>
            <StatusBadge status="processing" />
          </div>
          <p className="mt-3 text-body font-semibold leading-5">
            Nắp cống mất nắp trên đường Nguyễn Thị Minh Khai
          </p>
          <div className="mt-4 space-y-2.5">
            {[
              { label: "Tiếp nhận", done: true },
              { label: "Phân công Đội Đô thị & Hạ tầng", done: true },
              { label: "Đang xác minh hiện trường", done: false },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2.5">
                <span
                  aria-hidden
                  className={
                    item.done
                      ? "grid size-4 place-items-center rounded-full bg-primary text-on-primary"
                      : "grid size-4 place-items-center rounded-full border border-outline/40 bg-surface"
                  }
                >
                  {item.done ? (
                    <CircleCheck strokeWidth={2} className="size-3" />
                  ) : (
                    <Clock strokeWidth={1.5} className="size-2.5 text-on-surface/40" />
                  )}
                </span>
                <span className="text-caption text-on-surface/65">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="flex flex-col px-5 py-8 sm:px-8 lg:px-10 lg:py-10 xl:px-14">
        <div className="mb-8 lg:hidden">
          <Brand />
        </div>

        <div className="mx-auto flex w-full max-w-[30rem] flex-1 flex-col justify-center">
          <div className="flex items-center gap-2 text-caption font-medium text-primary">
            <ShieldCheck aria-hidden strokeWidth={1.6} className="size-4" />
            Không gian làm việc mô phỏng
          </div>
          <h2 className="mt-3 text-[1.75rem] font-semibold leading-9 tracking-tight text-on-surface">
            Đăng nhập
          </h2>
          <p className="mt-2 text-body leading-6 text-on-surface/60">
            Dùng một trong các tài khoản demo bên dưới để trải nghiệm đủ năm vai
            trò. Mật khẩu chung là{" "}
            <span className="font-mono font-medium text-on-surface">
              {DEMO_PASSWORD}
            </span>
            .
          </p>

          <div className="mt-6">
            <p className="text-caption font-semibold uppercase tracking-[0.12em] text-on-surface/45">
              Tài khoản demo
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {activeAccounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => chooseAccount(account)}
                  className={
                    selectedId === account.id
                      ? "rounded-control border border-primary bg-primary/4 p-3 text-left transition-colors"
                      : "rounded-control border border-outline/30 bg-surface p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/3"
                  }
                >
                  <div className="flex items-start justify-between gap-2">
                    <RoleBadge role={account.role} />
                    <span className="font-mono text-[0.6875rem] text-on-surface/45">
                      {account.username}
                    </span>
                  </div>
                  <p className="mt-2 truncate text-label font-semibold text-on-surface">
                    {account.fullName}
                  </p>
                  <p className="mt-0.5 truncate text-caption text-on-surface/55">
                    {ROLE_LABELS[account.role]} · {account.title}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
            <Field id="login-username" label="Tên đăng nhập" required>
              <TextInput
                id="login-username"
                name="username"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setSelectedId(undefined);
                  if (error) setError(undefined);
                }}
                placeholder="Chọn tài khoản demo hoặc nhập tên"
                autoComplete="username"
                required
              />
            </Field>

            <Field
              id="login-password"
              label="Mật khẩu"
              required
              hint="Bản mô phỏng dùng chung mật khẩu demo123."
              error={error}
            >
              <div className="relative">
                <TextInput
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (error) setError(undefined);
                  }}
                  placeholder="Nhập mật khẩu"
                  autoComplete="current-password"
                  invalid={Boolean(error)}
                  aria-describedby={fieldDescribedBy("login-password", {
                    hint: "Bản mô phỏng dùng chung mật khẩu demo123.",
                    error,
                  })}
                  required
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  aria-pressed={showPassword}
                  className="absolute right-1 top-1 grid size-10 place-items-center rounded-full text-on-surface/55 transition-colors hover:bg-on-surface/6 hover:text-on-surface"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden strokeWidth={1.5} className="size-5" />
                  ) : (
                    <Eye aria-hidden strokeWidth={1.5} className="size-5" />
                  )}
                </button>
              </div>
            </Field>

            <Button type="submit" size="lg" fullWidth loading={submitting}>
              <LogIn aria-hidden strokeWidth={1.6} className="size-4" />
              Đăng nhập
              <ArrowRight aria-hidden strokeWidth={1.6} className="size-4" />
            </Button>
          </form>

          <Notice tone="info" className="mt-5" title="Giới hạn của bản mô phỏng">
            Phiên đăng nhập và mật khẩu chỉ được kiểm tra trong trình duyệt.
            Không có máy chủ xác thực, không có dữ liệu thật và không nên dùng
            cách đăng nhập này cho hệ thống thật.
          </Notice>

          <footer className="mt-8 flex items-center justify-between gap-4 border-t border-outline/15 pt-5 text-caption text-on-surface/50">
            <span className="inline-flex items-center gap-2">
              <FileText aria-hidden strokeWidth={1.5} className="size-4" />
              SAD · Đồ án Phân tích &amp; Thiết kế
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BrandMark className="size-4 rounded-[0.3rem] [&_svg]:size-2.5" />
              v2.0
            </span>
          </footer>
        </div>
      </section>
    </div>
  );
}
