import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "我的天才女友",
  description:
    "一个梦幻的互动冒险——探索宇宙，与Tai向导对话，发现地球上每个角落的魔力。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <head>
        <link
          href="https://fontsapi.zeoseven.com/256/main/result.css"
          rel="stylesheet"
          crossOrigin="anonymous"
        />
        <noscript>
          <link
            rel="stylesheet"
            href="https://fontsapi.zeoseven.com/256/main/result.css"
          />
        </noscript>
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
