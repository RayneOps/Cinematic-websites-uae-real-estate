import type { Metadata } from 'next';
import type { Photo } from './content';
import { photos } from './content';

export const navigation = [
  ['Our Stays', '/stays'], ['Experiences', '/experiences'], ['Dining', '/dining'],
  ['Gallery', '/gallery'], ['Our Story', '/our-story'],
] as const;

export function pageMeta(title: string, description: string, photo: Photo = photos.hero): Metadata {
  return {
    title,
    description,
    openGraph: {
      type: 'website', siteName: 'Maison Azure', title: `${title} | Maison Azure`, description,
      images: [{ url: `/images/${photo.file}.webp`, alt: photo.alt }],
    },
  };
}

export function enquiryPath(options: Record<string, string> = {}) {
  const query = new URLSearchParams(options).toString();
  return query ? `/contact?${query}` : '/contact';
}
