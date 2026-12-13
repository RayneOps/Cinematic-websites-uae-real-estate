import { Bot, Cable, Layers3, MousePointer2, ScanLine, Workflow } from "lucide-react";

export const navigation = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Founder", href: "/founder" },
];

export const projects = [
  {
    title: "ÉLAN Estates",
    industry: "Luxury real estate",
    href: "/work/real-estate",
    image: "/demos/elan-estates/images/hero.webp",
    alt: "Illuminated waterfront residence and pool at dusk",
    description: "An editorial property platform for a fictional Dubai brokerage, from browsing the collection to requesting a private viewing.",
    capabilities: ["Property filters", "Listing galleries", "Viewing enquiries"],
  },
  {
    title: "ATELIER NOVA",
    industry: "Architecture & interiors",
    href: "/work/architecture",
    image: "/demos/atelier-nova/images/still-house.webp",
    alt: "Low contemporary house with extensive glazing and a sheltered terrace",
    description: "A portfolio for a fictional architecture studio, built around immersive photography, detailed project stories and service enquiries.",
    capabilities: ["Project filtering", "Image galleries", "Service enquiries"],
  },
  {
    title: "MAISON AZURE",
    industry: "Luxury hospitality",
    href: "/work/hospitality",
    image: "/demos/maison-azure/images/hero.webp",
    alt: "A Mediterranean retreat above the coast",
    description: "A fictional Mediterranean retreat with accommodation discovery, dining and experience pages, and a date-aware booking enquiry.",
    capabilities: ["Stay filters", "Experience pages", "Booking enquiries"],
  },
];

export const services = [
  { id: "web", title: "Premium web design & development", icon: Layers3, description: "Build a fast, distinctive website that makes your offer clear and gives customers an easy way to take the next step." },
  { id: "ai-automation", title: "AI-powered business automation", icon: ScanLine, description: "Use AI to classify incoming information, summarise documents and prepare responses for review where it saves your team time." },
  { id: "agents", title: "AI agents & assistants", icon: Bot, description: "Give customers or staff a focused assistant that answers from approved information and hands exceptions to the right person." },
  { id: "acquisition", title: "Lead generation & acquisition", icon: MousePointer2, description: "Connect landing pages, enquiry forms and follow-up so you can see where leads come from and respond promptly." },
  { id: "workflows", title: "Business workflow automation", icon: Workflow, description: "Connect the tools your team already uses and automate repetitive routing, updates and handoffs." },
  { id: "custom", title: "Custom digital solutions", icon: Cable, description: "Build a portal, dashboard or integration around a specific business problem and the people who need to solve it." },
];

export const process = [
  { title: "Discover", description: "Map the customer journey, workflow and constraints. Agree on what a better outcome looks like." },
  { title: "Design", description: "Prototype the experience and define the data and integrations it will need." },
  { title: "Build", description: "Implement the experience, connect the systems and test the work across devices." },
  { title: "Refine", description: "Use feedback and agreed measures to prioritise improvements after launch." },
];
