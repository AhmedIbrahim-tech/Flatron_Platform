import React from "react";
import { ManualSetupComparison } from "@/features/landing/components/ManualSetupComparison";
import { ExtendYourProjectSection } from "@/features/extend/components/ExtendYourProjectSection";

export const WhyFlatronPage: React.FC = () => {
  return (
    <>
      <ManualSetupComparison heading="h1" />
      <ExtendYourProjectSection />
    </>
  );
};
