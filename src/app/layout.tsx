import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { BackgroundSystem } from "@/components/layout/BackgroundSystem";
import { Navbar } from "@/components/layout/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "S.U.S.T.A.I.N. — Apparel Impact Intelligence",
    template: "%s · S.U.S.T.A.I.N.",
  },
  description:
    "Sustainable Unified System for Tracking Apparel Impact & Nature. A cinematic operating surface for teams who need proof, not posters.",
  keywords: [
    "sustainability",
    "apparel",
    "supply chain",
    "impact",
    "traceability",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full scroll-smooth antialiased`}
    >
      <body className="relative min-h-full overflow-x-hidden bg-background text-foreground transition-[background-color,color] duration-300">
        <Script id="sustain-theme-boot" strategy="beforeInteractive">
          {`(function(){try{var d=document.documentElement;if(localStorage.getItem("sustain-theme")==="light")d.classList.add("light");else d.classList.remove("light");}catch(e){}})();`}
        </Script>
        <BackgroundSystem />
        <div className="relative z-10 flex min-h-full flex-col">
          <Navbar />
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
