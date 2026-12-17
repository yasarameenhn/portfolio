"use client";

import SectionHeading from "@/components/ui/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionBackdrop from "@/components/ui/SectionBackdrop";
import { education, educationContent } from "@/lib/data";

export default function Education() {
  return (
    <section id="education" className="relative overflow-hidden py-24 sm:py-28">
      <SectionBackdrop variant="about" />
      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <SectionHeading
          label={educationContent.label}
          heading={educationContent.heading}
          subtitle={educationContent.subtitle}
        />

        <div className="mt-12 grid max-w-3xl gap-4 sm:grid-cols-2">
          {education.map((entry, i) => (
            <ScrollReveal key={entry.degree} delay={i * 0.08}>
              <div className="glass-panel h-full rounded-2xl p-6">
                <p className="font-mono text-xs text-text-secondary">
                  {entry.period}
                </p>
                <h3 className="mt-2 text-base font-semibold text-text-primary">
                  {entry.degree}
                </h3>
                <p className="mt-1 text-sm text-text-secondary">
                  {entry.institution}
                </p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
