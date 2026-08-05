import React from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "nikeeshi のホームページ",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja-JP">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
