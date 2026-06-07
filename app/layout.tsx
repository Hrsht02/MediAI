import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MediAI – Medicine Identifier",
  description: "Upload a medicine photo and get instant information powered by Gemini AI.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50">
        {children}
      </body>
    </html>
  );
}
