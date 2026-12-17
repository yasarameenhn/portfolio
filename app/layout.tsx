import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/providers/SmoothScroll";
import { siteConfig } from "@/lib/data";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const description =
  "Portfolio of Yasar Ameen H N, an AI engineer in Bengaluru. AI Engineer Intern at SaaviGenAI LLP, building agentic AI systems and RAG pipelines with LangChain, LangGraph, FastAPI and React.";

export const metadata: Metadata = {
  metadataBase: new URL("https://yasar-ameen-portfolio.netlify.app"),
  title: "Yasar Ameen H N · AI Engineer Intern, Bengaluru",
  description,
  keywords: [
    "Yasar Ameen",
    "AI Engineer",
    "AI Engineer Intern",
    "Generative AI",
    "Agentic AI",
    "RAG",
    "LangChain",
    "LangGraph",
    "FastAPI",
    "Bengaluru",
  ],
  authors: [{ name: "Yasar Ameen H N" }],
  openGraph: {
    title: "Yasar Ameen H N · AI Engineer Intern, Bengaluru",
    description,
    type: "website",
    url: "https://yasar-ameen-portfolio.netlify.app",
    siteName: "Yasar Ameen H N",
  },
  twitter: {
    card: "summary",
    title: "Yasar Ameen H N · AI Engineer Intern, Bengaluru",
    description,
  },
};

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  jobTitle: "AI Engineer Intern",
  worksFor: { "@type": "Organization", name: siteConfig.company },
  email: `mailto:${siteConfig.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  alumniOf: "The Oxford College of Engineering, Bengaluru",
  url: "https://yasar-ameen-portfolio.netlify.app",
  sameAs: [siteConfig.github, siteConfig.linkedin],
  knowsAbout: [
    "Agentic AI systems",
    "RAG pipelines",
    "LangChain",
    "LangGraph",
    "FastAPI",
    "React",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
        />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
