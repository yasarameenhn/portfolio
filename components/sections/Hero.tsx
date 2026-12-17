"use client";

import dynamic from "next/dynamic";
import Button from "@/components/ui/Button";
import { heroContent, siteConfig } from "@/lib/data";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-16 w-16 animate-spin rounded-full border-2 border-white/10 border-t-accent-cyan" />
    </div>
  ),
});

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden pt-28 pb-16"
    >
      {/* 3D scene, pushed right and dimmed so the text column stays readable */}
      <div className="absolute inset-y-0 right-0 z-0 w-full opacity-45 lg:w-[58%] lg:opacity-80">
        <HeroScene />
      </div>

      {/* Gradient overlays for text legibility */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-bg-base via-bg-base/85 to-bg-base/20" />
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-bg-base/70 via-transparent to-bg-base" />

      {/* Content */}
      <div className="relative z-20 mx-auto w-full max-w-6xl px-6">
        <div className="max-w-2xl">
          <span className="glass-chip mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-xs text-accent-cyan">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-cyan opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-cyan" />
            </span>
            {heroContent.availability}
          </span>

          <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
            <span className="bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-transparent">
              {heroContent.heading}
            </span>
          </h1>

          <p className="mt-4 text-lg font-medium text-text-primary sm:text-xl">
            {heroContent.roleLine}
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-text-secondary sm:text-lg">
            {heroContent.description}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button href={heroContent.primaryCta.href} variant="primary">
              {heroContent.primaryCta.label}
            </Button>
            <Button
              href={heroContent.secondaryCta.href}
              variant="secondary"
              external
            >
              {heroContent.secondaryCta.label}
            </Button>
          </div>

          {/* At a glance */}
          <dl className="mt-10 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            {heroContent.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">
                  {fact.label}
                </dt>
                <dd className="mt-1 text-sm text-text-primary">{fact.value}</dd>
              </div>
            ))}
          </dl>

          {/* Social links */}
          <div className="mt-8 flex items-center gap-5">
            <a
              href={siteConfig.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-secondary transition-colors hover:text-accent-cyan"
              aria-label="GitHub"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </a>
            <a
              href={siteConfig.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-secondary transition-colors hover:text-accent-cyan"
              aria-label="LinkedIn"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              className="font-mono text-xs text-text-secondary transition-colors hover:text-accent-cyan"
            >
              {siteConfig.email}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
