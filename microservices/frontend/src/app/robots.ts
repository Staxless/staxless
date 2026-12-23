import type { MetadataRoute } from 'next';
import { BRAND_CONFIG } from '@config/brand-config';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/dashboard/',
    },
    sitemap: `${BRAND_CONFIG.company.website}/sitemap.xml`,
  };
}
