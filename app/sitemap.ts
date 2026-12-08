import type { MetadataRoute } from 'next';
import { siteConfig } from './config/site';
import { CASE_STUDIES } from './data/case-studies';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url.replace(/\/+$/, '');
  return [
    { url: `${base}/`, changeFrequency: 'monthly', priority: 1 },
    ...CASE_STUDIES.map((study) => ({
      url: `${base}/projects/${study.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
