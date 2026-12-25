import React from "react";

interface DocsPageHeaderProps {
  title: string;
  description: string;
}

export const DocsPageHeader: React.FC<DocsPageHeaderProps> = ({ title, description }) => {
  return (
    <header className="mb-8 max-w-2xl">
      <h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>
      <p className="mt-3 text-base text-text-secondary sm:text-lg">{description}</p>
    </header>
  );
};
