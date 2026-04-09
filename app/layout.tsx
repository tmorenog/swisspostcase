import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Swiss Post: Reinventing Logistics — Case Simulator",
  description:
    "Interactive teaching tool for MBA case discussion exploring Swiss Post's 10-year outlook for letter sorting operations.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
