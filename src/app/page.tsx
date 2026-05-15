import { Hero } from "@/components/home/Hero";
import { FeaturePreviews } from "@/components/home/FeaturePreviews";
import { HomeHowItWorks } from "@/components/home/HomeHowItWorks";
import { HomeLiveMetrics } from "@/components/home/HomeLiveMetrics";
import { HomeFeatureGrid } from "@/components/home/HomeFeatureGrid";
import { HomeQuote } from "@/components/home/HomeQuote";
import { HomeFinalCta } from "@/components/home/HomeFinalCta";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageTransition } from "@/components/layout/PageTransition";
import { SectionRule } from "@/components/layout/SectionRule";

export default function Home() {
  return (
    <PageTransition>
      <div className="flex flex-col">
        <Hero />
        <HomeHowItWorks />
        <HomeLiveMetrics />
        <FeaturePreviews />
        <HomeFeatureGrid />
        <HomeQuote />
        <SectionRule dense className="py-1 sm:py-2" />
        <HomeFinalCta />
        <SiteFooter />
      </div>
    </PageTransition>
  );
}
