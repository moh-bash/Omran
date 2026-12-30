import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/src/config/site';

export const DEFAULT_OG_IMAGE = '/assets/aistudio/1798658935658_559eaef0.jpg';
export const DEFAULT_OG_WIDTH = 1200;
export const DEFAULT_OG_HEIGHT = 630;

export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.APP_URL,
  ];

  for (const raw of candidates) {
    if (!raw) continue;
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (!trimmed || trimmed === 'MY_APP_URL') continue;
    return trimmed.startsWith('http://') || trimmed.startsWith('https://')
      ? trimmed
      : `https://${trimmed}`;
  }

  return 'http://localhost:3000';
}

export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const base = getSiteUrl();
  const normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${base}${normalizedPath}`;
}

export function buildWhatsAppShareUrl(title: string, summary: string, pageUrl: string): string {
  const lines = [title.trim()];
  if (summary.trim()) {
    lines.push(summary.trim());
  }
  lines.push(pageUrl.trim());
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n\n'))}`;
}

interface BuildMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
}

export function buildPageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  imageWidth,
  imageHeight,
  type = 'article',
  publishedTime,
  modifiedTime,
  tags,
}: BuildMetadataInput): Metadata {
  const cleanTitle = title.trim();
  const rawDesc = description.trim();
  let cleanDescription = rawDesc;
  if (rawDesc.length > 160) {
    const sliced = rawDesc.slice(0, 159);
    const lastSpace = sliced.lastIndexOf(' ');
    cleanDescription = (lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced)
      .replace(/[،,؛;.:\s]+$/, '') + '…';
  }
  const canonicalUrl = toAbsoluteUrl(path);
  const isDefaultImage = !image || image === DEFAULT_OG_IMAGE;
  const ogImagePath = image || DEFAULT_OG_IMAGE;
  const ogImageUrl = toAbsoluteUrl(ogImagePath);
  const altText = imageAlt || cleanTitle;
  const width = imageWidth ?? (isDefaultImage ? DEFAULT_OG_WIDTH : undefined);
  const height = imageHeight ?? (isDefaultImage ? DEFAULT_OG_HEIGHT : undefined);

  const isJpeg = /\.jpe?g(\?|$)/i.test(ogImagePath);
  const isPng = /\.png(\?|$)/i.test(ogImagePath);
  const isWebp = /\.webp(\?|$)/i.test(ogImagePath);
  const imageType = isJpeg ? 'image/jpeg' : isPng ? 'image/png' : isWebp ? 'image/webp' : undefined;

  return {
    title: cleanTitle,
    description: cleanDescription,
    keywords: tags,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type,
      locale: 'ar_AR',
      siteName: `${SITE_CONFIG.brandName} — ${SITE_CONFIG.brandSubtitle}`,
      title: cleanTitle,
      description: cleanDescription,
      url: canonicalUrl,
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl.startsWith('https://') ? ogImageUrl : undefined,
          alt: altText,
          ...(width ? { width } : {}),
          ...(height ? { height } : {}),
          ...(imageType ? { type: imageType } : {}),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: cleanTitle,
      description: cleanDescription,
      images: [ogImageUrl],
    },
  };
}
