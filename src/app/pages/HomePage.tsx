import { Hero } from "@/features/landing/components/Hero";
import { ExtendYourProjectSection } from "@/features/extend/components/ExtendYourProjectSection";
import { ManualSetupComparison } from "@/features/landing/components/ManualSetupComparison";

export function HomePage() {
  return (
    <>
      <Hero />
      <ExtendYourProjectSection />
      <ManualSetupComparison />
    </>
  );
}
