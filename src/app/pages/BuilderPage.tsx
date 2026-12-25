import React from "react";
import { StackBuilderPreview } from "@/features/stack-builder/components/StackBuilderPreview";

export const BuilderPage: React.FC = () => {
  return (
    <div className="w-full">
      <StackBuilderPreview heading="h1" />
    </div>
  );
};
