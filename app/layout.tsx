import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "App Review Rescue",
  description: "Turn an App Review rejection into an evidence-backed resubmission plan.",
  robots: { index: false, follow: false }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
