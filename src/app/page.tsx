import type { Metadata } from "next";
import { getSettings, listProjects, listServices } from "@/lib/data";
import { CLIENT_REVIEWS, PORTFOLIO_ITEMS } from "@/lib/data/seed";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/ServicesSection";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { BeforeAfterShowcase } from "@/components/BeforeAfterShowcase";
import { WhyUsSection } from "@/components/WhyUsSection";
import { ReviewsSection } from "@/components/ReviewsSection";
import { QuoteForm } from "@/components/QuoteForm";
import { Footer } from "@/components/Footer";
import { MobileStickyBar } from "@/components/MobileStickyBar";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return {
    title: `${settings.businessName} | سباكة، تشطيبات، ترميمات، بلاط، بوية`,
    description: settings.tagline,
  };
}

export default async function HomePage() {
  const [settings, services, projects] = await Promise.all([
    getSettings(),
    listServices({ onlyActive: true }),
    listProjects(),
  ]);

  return (
    <div className="min-h-[100dvh] flex flex-col bg-off-white text-ink-primary">
      <Header settings={settings} />
      <main className="flex-1">
        <Hero settings={settings} />
        <ServicesSection services={services} settings={settings} />
        <PortfolioGallery items={PORTFOLIO_ITEMS} settings={settings} />
        <BeforeAfterShowcase projects={projects} settings={settings} />
        <WhyUsSection />
        <ReviewsSection reviews={CLIENT_REVIEWS} />
        <QuoteForm services={services} settings={settings} />
      </main>
      <Footer settings={settings} />
      <MobileStickyBar settings={settings} />
    </div>
  );
}
