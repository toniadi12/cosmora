import {
  Nav,
  Hero,
  LogoStrip,
  Features,
  Showcase,
  HowItWorks,
  Stats,
  CtaFooter,
  ScrollReveal,
} from "@/components/landing";

export default function LandingPage() {
  return (
    <main className="bg-forest-dark">
      <ScrollReveal />
      <Nav />
      <Hero />
      <LogoStrip />
      <Features />
      <Showcase />
      <HowItWorks />
      <Stats />
      <CtaFooter />
    </main>
  );
}
