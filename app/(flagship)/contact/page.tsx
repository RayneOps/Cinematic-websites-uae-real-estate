import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { TextLink } from "@/components/flagship";
import { services } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Prepare a project enquiry for RayneOps.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  const { service } = await searchParams;
  const initialService = services.find(({ id }) => id === service)?.id ?? "";

  return <section className="shell contact-page">
    <div><p className="eyebrow">Contact</p><h1>Let’s talk.</h1>
      <p className="lede">Tell us what you want to build or improve. Add any goals, timing or tools we should know about.</p>
      <div className="contact-note"><ArrowUpRight size={20} aria-hidden /><p>This form prepares a brief you can copy. Your details stay in this page until you copy them. RayneOps receives no submission.</p></div>
      <TextLink href="/services">Explore our services</TextLink>
    </div>
    <ContactForm key={initialService} initialService={initialService} />
  </section>;
}
