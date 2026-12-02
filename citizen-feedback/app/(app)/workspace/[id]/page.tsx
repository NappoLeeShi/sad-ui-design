import type { Metadata } from "next";

import { ReportWorkspace } from "@/components/staff/ReportWorkspace";

export const metadata: Metadata = {
  title: "Hồ sơ báo cáo",
};

// The workspace reads the report id from the URL and hydrates from the client
// store, so the route renders fully instead of streaming a URL-independent shell.
export const instant = false;

export default async function WorkspacePage({
  params,
}: PageProps<"/workspace/[id]">) {
  const { id } = await params;

  return <ReportWorkspace reportId={id} />;
}
