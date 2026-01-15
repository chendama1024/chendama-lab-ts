import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "陈大码 AI 编程",
  description: "陈大码 AI 编程 - 学习 AI 辅助编程的最佳平台",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
