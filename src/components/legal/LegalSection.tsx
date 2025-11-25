import React from "react";

interface LegalSectionProps {
  id: string;
  title: string;
  children: React.ReactNode;
}

export const LegalSection = ({ id, title, children }: LegalSectionProps) => (
  <section id={id} className="scroll-mt-24 mb-12">
    <h2 className="text-2xl font-bold mb-4 text-foreground">{title}</h2>
    <div className="prose prose-neutral dark:prose-invert max-w-none text-muted-foreground">
      {children}
    </div>
  </section>
);
