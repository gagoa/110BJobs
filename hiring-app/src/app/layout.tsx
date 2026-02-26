import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hirecor — Smart Hiring Platform",
  description: "AI-powered candidate search and team building",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
