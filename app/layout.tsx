import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Plan Our Date",
  description: "Một website nhỏ để chọn kế hoạch đi date.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
