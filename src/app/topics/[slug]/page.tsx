import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TopicDetailView } from '@/src/components/TopicDetailView';
import { SITE_CONFIG } from '@/src/config/site';
import { INITIAL_TOPICS } from '@/src/data/topics';
import { buildPageMetadata, toAbsoluteUrl } from '@/src/lib/seo';

interface TopicPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return INITIAL_TOPICS.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const { slug } = await params;
  const topic = INITIAL_TOPICS.find((item) => item.slug === slug);

  if (!topic) {
    return {
      title: 'موضوع غير موجود',
    };
  }

  return buildPageMetadata({
    title: topic.title,
    description: topic.summary,
    path: `/topics/${topic.slug}`,
    image: topic.coverPhoto || topic.sections[0]?.photos[0]?.url,
    imageAlt: topic.title,
    type: 'article',
    publishedTime: topic.updatedAt,
    modifiedTime: topic.updatedAt,
    tags: [topic.category, 'مراقبة الجودة', SITE_CONFIG.brandName],
  });
}

export default async function TopicRoutePage({ params }: TopicPageProps) {
  const { slug } = await params;
  const topic = INITIAL_TOPICS.find((item) => item.slug === slug);

  if (!topic) {
    notFound();
  }

  const coverPath = topic.coverPhoto || topic.sections[0]?.photos[0]?.url;
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: topic.title,
    description: topic.summary,
    inLanguage: 'ar',
    datePublished: topic.updatedAt,
    dateModified: topic.updatedAt,
    author: {
      '@type': 'Person',
      name: topic.author || SITE_CONFIG.inspectorName,
    },
    ...(coverPath ? { image: [toAbsoluteUrl(coverPath)] } : {}),
    mainEntityOfPage: toAbsoluteUrl(`/topics/${topic.slug}`),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <TopicDetailView topic={topic} />
    </>
  );
}
