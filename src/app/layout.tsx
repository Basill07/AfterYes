import type { Metadata } from "next";
import { Inter, Inter_Tight, Mrs_Saint_Delafield } from "next/font/google";
import { StoreProvider } from "@/lib/store";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const sign = Mrs_Saint_Delafield({ variable: "--font-sign", subsets: ["latin"], weight: "400" });
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "AfterYes", template: "%s · AfterYes" },
  description: "The client account that starts after the yes: e-signed contracts, invoices, progress reports, one chat per client, and requests that turn into quotes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${interTight.variable} ${sign.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-[15px] leading-relaxed">
        <StoreProvider>
          <ToastProvider>{children}</ToastProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
