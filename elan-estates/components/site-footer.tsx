import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { Wordmark } from "./ui";

export function SiteFooter() {
  return <footer className="site-footer"><div className="wrap">
    <div className="footer-main">
      <div><Wordmark /><p>Distinctive residences in Dubai.</p></div>
      <nav aria-label="Footer">
        <Link href="/collection">The Collection</Link><Link href="/#developments">Developments</Link><Link href="/about">Our Story</Link><Link href="/contact">Enquire</Link>
      </nav>
      <a href="#top" className="back-top" aria-label="Back to top"><ArrowUp size={19} aria-hidden /></a>
    </div>
    <div className="footer-bottom"><p>ÉLAN Estates is a fictional demonstration brand. Property names, listings, pricing and availability are illustrative.</p><p>A digital experience by <strong>RayneOps</strong></p></div>
  </div></footer>;
}
