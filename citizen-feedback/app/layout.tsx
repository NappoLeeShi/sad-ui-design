import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam-pro",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "SAD — Cổng Góp ý & Phản ánh",
    template: "%s · SAD",
  },
  description:
    "Bản mô phỏng hệ thống tiếp nhận, phân công, xử lý và giám sát góp ý, phản ánh của người dân.",
  applicationName: "SAD",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full`}>
      <body className="min-h-dvh bg-surface-variant font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
