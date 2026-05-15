import type { Metadata } from "next";
import { PageTransition } from "@/components/layout/PageTransition";
import { ScanPageClient } from "@/components/scan/ScanPageClient";

export const metadata: Metadata = {
  title: "Scan & Analyze",
  description:
    "Capture garment metadata and run S.U.S.T.A.I.N. impact analysis in one flow.",
};

export default function ScanPage() {
  return (
    <PageTransition>
      <ScanPageClient />
    </PageTransition>
  );
}
