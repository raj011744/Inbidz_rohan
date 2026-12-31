import type { Metadata, Viewport } from "next";
import { Castoro, Castoro_Titling, Hanken_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-body" });
const display = Castoro({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display" });
const titling = Castoro_Titling({ subsets: ["latin"], weight: "400", variable: "--font-titling" });

export const metadata: Metadata = {
  title: { default: "Rohan Sharma | Art Beyond Dimensions", template: "%s | Rohan Sharma" },
  description:
    "Rohan Sharma is a contemporary artist in Delhi, working across India on large canvases, murals, 3D relief, sculpture and custom installations.",
};
export const viewport: Viewport = { themeColor: "#0b0a09" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${titling.variable}`}>
      <body>
        <a href="#main" className="btn btn-solid fixed left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
