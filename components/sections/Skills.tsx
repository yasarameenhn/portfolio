"use client";

import SectionHeading from "@/components/ui/SectionHeading";
import ScrollReveal from "@/components/ui/ScrollReveal";
import SectionBackdrop from "@/components/ui/SectionBackdrop";
import { skills, skillsContent } from "@/lib/data";

export default function Skills() {
  return (
    <section id="skills" className="relative overflow-hidden py-24 sm:py-28">
      <SectionBackdrop variant="skills" />
      <div className="relative z-10 mx-auto max-w-6xl px-6">
        <SectionHeading
          label={skillsContent.label}
          heading={skillsContent.heading}
          subtitle={skillsContent.subtitle}
        />

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((group, i) => (
            <ScrollReveal key={group.category} delay={i * 0.06}>
              <div className="glass-panel h-full rounded-2xl p-6">
                <h3 className="mb-4 font-mono text-[11px] uppercase tracking-widest text-accent-cyan">
                  {group.category}
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <li
                      key={skill}
                      className="glass-chip rounded-lg px-3 py-1.5 text-sm text-text-primary"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
