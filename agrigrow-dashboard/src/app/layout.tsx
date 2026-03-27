import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import Sidebar from "@/components/sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AgriGrow | AI-Powered Agricultural Intelligence",
  description:
    "AI-powered agricultural intelligence system for crop health monitoring, disease detection, yield forecasting, and smart crop recommendations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-screen bg-ag-bg text-ag-text">
        <ThemeProvider>
          <Sidebar />
          <main className="ml-[260px] min-h-screen transition-all duration-300 p-6 lg:p-8">
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
