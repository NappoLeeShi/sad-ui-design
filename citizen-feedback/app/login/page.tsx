import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/LoginForm";
import { seedUsers } from "@/lib/mock/seed";

export const metadata: Metadata = {
  title: "Đăng nhập",
};

/** `searchParams` carries the post-login target, so this page blocks by design. */
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const nextPath =
    typeof params.next === "string" ? params.next : undefined;
  const accounts = seedUsers().filter((user) => user.active);

  return <LoginForm accounts={accounts} nextPath={nextPath} />;
}
