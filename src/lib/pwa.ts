import { INITIAL_ISSUES } from '@/src/data/issues';
import { INITIAL_TOPICS } from '@/src/data/topics';

/**
 * Returns every route and local image asset across the site so the Service Worker
 * can cache all pages and photos automatically for offline reading.
 */
export function getAllOfflineUrls(): string[] {
  const urls = new Set<string>([
    '/',
    '/issues',
    '/topics',
    '/tools',
    '/settings',
    '/offline',
    '/icon.svg',
    '/pwa-192x192.png',
    '/pwa-512x512.png',
    '/apple-touch-icon.png',
    '/assets/aistudio/1798658935658_559eaef0.jpg',
  ]);

  for (const issue of INITIAL_ISSUES) {
    urls.add(`/issues/${issue.id}`);
    for (const photo of issue.photos) {
      if (photo.url.startsWith('/')) urls.add(photo.url);
    }
  }

  for (const topic of INITIAL_TOPICS) {
    urls.add(`/topics/${topic.slug}`);
    if (topic.coverPhoto?.startsWith('/')) urls.add(topic.coverPhoto);
    for (const section of topic.sections) {
      for (const photo of section.photos) {
        if (photo.url.startsWith('/')) urls.add(photo.url);
      }
    }
  }

  return Array.from(urls);
}
