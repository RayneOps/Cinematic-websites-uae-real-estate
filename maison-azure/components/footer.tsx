import Link from 'next/link';
import { navigation } from '@/lib/site';

export function Footer() {
  return <footer className="site-footer">
    <div className="footer-main">
      <div><Link className="wordmark" href="/" aria-label="Maison Azure home">MAISON <span>AZURE</span></Link><p>Thoughtful stays on the Mediterranean.</p></div>
      <nav aria-label="Footer navigation">{navigation.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}<Link href="/contact">Contact &amp; Enquiries</Link></nav>
    </div>
    <div className="footer-bottom"><p>Maison Azure is a fictional hospitality demonstration brand. Accommodation, experiences, pricing and availability are illustrative.</p><p>A RayneOps demonstration</p></div>
  </footer>;
}
