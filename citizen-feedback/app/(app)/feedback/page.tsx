import type { Metadata } from "next";

import { CitizenCategorySelection } from "@/components/citizen/CitizenCategorySelection";

export const metadata: Metadata = {
  title: "Chọn nội dung phản ánh",
};

export default function FeedbackSelectionPage() {
  return <CitizenCategorySelection />;
}
