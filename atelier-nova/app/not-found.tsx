import { PageIntro, TextLink } from '@/components/visuals';

export default function NotFound() {
  return (
    <div className="page-enter error-page">
      <PageIntro label="404" title="Page" accent="unavailable."
        description="The page you requested could not be found." />
      <div className="wrap"><TextLink href="/projects" diagonal>Explore Projects</TextLink></div>
    </div>
  );
}
