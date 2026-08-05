import React, { Fragment } from "react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "風来のシレン6 識別帳",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div style={{ height: "100%", margin: 8 }}>
      {children}
    </div>
  );
}
