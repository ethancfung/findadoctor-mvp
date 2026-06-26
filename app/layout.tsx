import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FindADoctor.ca",
  description: "Find Ontario family medicine clinics accepting new patients."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
