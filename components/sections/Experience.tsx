"use client";

import SectionHeading from "@/components/ui/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionBackdrop from "@/components/ui/SectionBackdrop";
import { experience, experienceContent } from "@/lib/data";

export default function Experience() {
  return (
    <section id="experience" className="relative overflow-hidden py-24 sm:py-28">
      <SectionBackdrop variant="experience" />
      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <SectionHeading
          label={experienceContent.label}
          heading={experienceContent.heading}
          subtitle={experienceContent.subtitle}
        />

        <div className="mt-12 max-w-3xl">
          {experience.map((job, i) => (
            <ScrollReveal key={`${job.company}-${job.period}`} delay={i * 0.08}>
              <div
                className={`glass-panel relative mb-6 rounded-2xl p-6 pl-8 last:mb-0 ${
                  job.current ? "border-accent-cyan/30" : ""
                }`}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="text-lg font-semibold text-text-primary sm:text-xl">
                    {job.role}
                  </h3>
                  <span className="font-mono text-xs text-text-secondary">
                    {job.period}
                  </span>
                </div>

                <p className="mt-1 font-mono text-sm text-accent-cyan">
                  {job.company}
                </p>

                {job.current && (
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-accent-cyan">
                    Current
                  </span>
                )}

                {job.summary && (
                  <p className="mt-4 text-sm leading-relaxed text-text-secondary">
                    {job.summary}
                  </p>
                )}

                {job.highlights.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {job.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex gap-3 text-sm leading-relaxed text-text-secondary"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent-cyan/60" />
                        {h}
                      </li>
                    ))}
                  </ul>
                )}

                {job.technologies.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.technologies.map((technology) => (
                      <span
                        key={technology}
                        className="glass-chip tech-chip rounded-md px-3 py-1.5 font-mono text-xs"
                      >
                        {technology}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
