import { Hero, TextLink } from '@/components/editorial';
import { photos } from '@/lib/content';

export default function NotFound() {
  return <Hero photo={photos.hero} tag="Page unavailable" title="A little off course." description="We couldn’t find that page."><TextLink href="/">Return to Maison Azure</TextLink></Hero>;
}
