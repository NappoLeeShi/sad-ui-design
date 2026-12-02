import type { Metadata } from "next";

import { CitizenHome } from "@/components/citizen/CitizenHome";

export const metadata: Metadata = {
  title: "Trang chủ",
};

export default function HomePage() {
  return <CitizenHome />;
}
