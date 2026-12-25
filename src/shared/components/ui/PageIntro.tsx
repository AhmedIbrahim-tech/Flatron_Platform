import type { ReactNode } from "react";

interface PageIntroProps {
  title: string;
  children: ReactNode;
  heading?: "h1" | "h2";
  aside?: ReactNode;
}

export function PageIntro({
  title,
  children,
  heading: Heading = "h1",
  aside,
}: PageIntroProps) {
  return (
    <div className="mb-8 flex flex-col gap-x-8 gap-y-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <Heading className="text-2xl leading-tight sm:text-3xl">{title}</Heading>
        <p className="mt-2 text-sm text-text-secondary sm:text-base">{children}</p>
      </div>
      {aside && <div className="shrink-0 text-sm">{aside}</div>}
    </div>
  );
}
