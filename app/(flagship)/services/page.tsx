import type { Metadata } from "next";
import { ContactBanner, PageIntro, ServiceGrid } from "@/components/flagship";

export const metadata: Metadata = {
  title: "Services",
  description: "Premium websites, AI agents, growth systems, workflow automation and custom digital solutions from RayneOps.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return <>
    <PageIntro label="Services" title="What we build." description="Bring your website, customer acquisition and day-to-day operations together with systems designed around the way your business works." />
    <section className="shell section work-projects" aria-label="RayneOps services"><ServiceGrid detailed /></section>
    <ContactBanner />
  </>;
}
