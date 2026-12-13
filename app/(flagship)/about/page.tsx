import type { Metadata } from "next";
import { ContactBanner, PageIntro, Process, TextLink } from "@/components/flagship";

export const metadata: Metadata = {
  title: "About",
  description: "Learn how RayneOps approaches web design, digital transformation and business automation.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return <>
    <PageIntro label="About RayneOps" title="Technology built around your business." description="RayneOps is an AI-powered digital solutions and growth company. We design and build websites, customer acquisition systems and the workflows that support them." />
    <section className="shell section split about-intro"><div><p className="eyebrow">Our approach</p><h2>Start with the work.</h2></div><div><p className="lede">We look at how customers find you, what they need to decide and what happens when they get in touch. That gives us a concrete place to start designing.</p><p className="lede">The result might be a better website, an automated handoff or a custom tool that connects the two. We agree on scope and how to measure improvement before we build.</p><TextLink href="/work">See the live demos</TextLink></div></section>
    <section className="section panel"><div className="shell"><p className="eyebrow">Our process</p><h2>How we work.</h2><Process /></div></section>
    <ContactBanner />
  </>;
}
