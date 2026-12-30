import type { MetadataRoute } from 'next';
import { INITIAL_ISSUES } from '@/src/data/issues';
import { INITIAL_TOPICS } from '@/src/data/topics';
import { getSiteUrl } from '@/src/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/issues`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/topics`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/tools`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
  ];

  const issueRoutes: MetadataRoute.Sitemap = INITIAL_ISSUES.map((issue) => ({
    url: `${baseUrl}/issues/${issue.id}`,
    lastModified: new Date(issue.updatedAt || issue.reportedAt),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const topicRoutes: MetadataRoute.Sitemap = INITIAL_TOPICS.map((topic) => ({
    url: `${baseUrl}/topics/${topic.slug}`,
    lastModified: new Date(topic.updatedAt),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...issueRoutes, ...topicRoutes];
}
