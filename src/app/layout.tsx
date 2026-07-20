import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/toaster";
import Providers from "./providers"; // We'll create this to wrap React Query since it needs 'use client'
import FloatingSocialButtons from "@/components/layout/FloatingSocialButtons";

const inter = Inter({ subsets: ["latin"], variable: "--app-font-sans" });
const poppins = Poppins({ weight: ["600", "700", "800"], subsets: ["latin"], variable: "--font-heading" });

export const metadata: Metadata = {
  title: "Mahakali Education and Charitable Trust",
  description: "Empowering students with digital skills since 2025",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${poppins.variable} font-sans`}>
        <Providers>
          <AuthProvider>
            {children}
            <FloatingSocialButtons />
            <Toaster />
          </AuthProvider>
        </Providers>
      </body>
    </html>
  );
}
