import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ReactQueryProvider from "@/providers/ReactQueryProvider";
import AppInitializer from "@/components/AppInitializer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "AgriLens AI - AI-Powered Agricultural Intelligence Platform",
  description: "Leverage advanced Gemini Vision diagnostics, autonomous LangGraph workflows, and real-time mapping to optimize crop management and link farms directly to biomass buyers.",
  keywords: ["agriculture AI", "crop disease detection", "biomass marketplace", "stubble burning", "farm intelligence", "India farming"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 selection:bg-green-200 selection:text-green-800">
        <ReactQueryProvider>
          <AppInitializer>
            {children}
          </AppInitializer>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
