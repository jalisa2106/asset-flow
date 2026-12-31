import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";
import { AuthGuard } from "@/components/layout/AuthGuard";

export const metadata: Metadata = {
  title: "AssetFlow — Interactive Demo",
  description: "Enterprise Asset & Resource Management System (frontend-only portfolio showcase).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col font-sans">
        <AuthGuard>
          {children}
        </AuthGuard>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
