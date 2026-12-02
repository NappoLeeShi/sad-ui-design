import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ReportCategoryLanding } from "@/components/citizen/ReportCategoryLanding";
import {
  getReportCategory,
  REPORT_CATEGORIES,
  REPORT_CATEGORY_META,
} from "@/lib/report-catalog";

export const instant = false;

export function generateStaticParams() {
  return REPORT_CATEGORIES.map((category) => ({ category }));
}

export async function generateMetadata({
  params,
}: PageProps<"/reports/[category]">): Promise<Metadata> {
  const { category } = await params;
  const categoryKey = getReportCategory(category);

  return {
    title: categoryKey ? REPORT_CATEGORY_META[categoryKey].label : "Không tìm thấy",
  };
}

export default async function ReportLandingPage({
  params,
}: PageProps<"/reports/[category]">) {
  const { category } = await params;
  const categoryKey = getReportCategory(category);

  if (!categoryKey) notFound();

  return <ReportCategoryLanding category={categoryKey} />;
}
