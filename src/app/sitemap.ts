import type { MetadataRoute } from 'next';
import { pageOf, SUBJECTS } from '../lib/studies';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: 'https://sailorlabs.in/' }, ...SUBJECTS.map(({ id }) => ({ url: `https://sailorlabs.in${pageOf(id)}` }))];
}
