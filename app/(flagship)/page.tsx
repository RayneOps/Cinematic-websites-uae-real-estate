import Image from "next/image";
import { ArrowDown, Check } from "lucide-react";
import { FounderIntro } from "@/components/founder-intro";
import { ButtonLink, ContactBanner, Process, ProjectGrid, ServiceGrid, TextLink } from "@/components/flagship";

export default function Home() {
  return <>
    <section className="hero">
      <div className="hero-art"><Image src="/brand/hero.webp" alt="" fill preload sizes="100vw" /></div>
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="eyebrow">Web design · AI · Automation</p>
          <h1>Digital systems<br />built for <span>growth.</span></h1>
          <p>RayneOps builds premium websites, AI automation and customer acquisition systems that help businesses attract customers and operate better.</p>
          <div className="hero-actions"><ButtonLink href="/work">Explore our work</ButtonLink><ButtonLink href="/contact" secondary>Start a project</ButtonLink></div>
        </div>
        <a className="hero-scroll" href="#featured" aria-label="Scroll to featured work"><ArrowDown size={16} aria-hidden /></a>
      </div>
    </section>

    <section className="shell section" id="featured">
      <div className="section-head"><div><p className="eyebrow">Featured work</p><h2>Explore three live demos.</h2></div><TextLink href="/work">View all work</TextLink></div>
      <ProjectGrid />
    </section>

    <section className="section panel"><div className="shell">
      <div className="section-head"><div><p className="eyebrow">What we do</p><h2>Web experiences and<br className="desktop-break" /> the systems behind them.</h2></div><TextLink href="/services">Explore services</TextLink></div>
      <ServiceGrid />
    </div></section>

    <section className="shell section split">
      <div><p className="eyebrow">Why RayneOps</p><h2>One team for design,<br className="desktop-break" /> development and automation.</h2></div>
      <div><p className="lede">From the first click to the handoff to your team, we design around the people using your systems and the work they need to get done.</p>
        <ul className="check-list"><li><Check size={17} aria-hidden />Customer journeys designed around a clear next step</li><li><Check size={17} aria-hidden />Automation built around your existing tools and workflows</li><li><Check size={17} aria-hidden />A practical scope, with outcomes agreed before work begins</li></ul>
        <TextLink href="/about">About RayneOps</TextLink>
      </div>
    </section>

    <section className="panel section"><div className="shell"><p className="eyebrow">Our process</p><h2>How we work.</h2><Process /></div></section>
    <FounderIntro />
    <ContactBanner />
  </>;
}
