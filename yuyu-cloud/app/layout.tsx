import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "鱼游 · 一起画一缸自由",
  description: "画一条小鱼，放进我们共同的水下世界。一个可以一起画画、喂鱼、发呆的共享鱼缸。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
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
