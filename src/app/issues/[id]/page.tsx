import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { IssueDetailView } from '@/src/components/IssueDetailView';
import { SITE_CONFIG } from '@/src/config/site';
import { INITIAL_ISSUES } from '@/src/data/issues';
import { buildPageMetadata, toAbsoluteUrl } from '@/src/lib/seo';

interface IssuePageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return INITIAL_ISSUES.map((issue) => ({ id: issue.id }));
}

export async function generateMetadata({ params }: IssuePageProps): Promise<Metadata> {
  const { id } = await params;
  const issue = INITIAL_ISSUES.find((item) => item.id === id);

  if (!issue) {
    return {
      title: 'مشكلة غير موجودة',
    };
  }

  return buildPageMetadata({
    title: `${issue.code} — ${issue.title}`,
    description: issue.summary,
    path: `/issues/${issue.id}`,
    image: issue.photos[0]?.url,
    imageAlt: issue.photos[0]?.caption || issue.title,
    type: 'article',
    publishedTime: issue.reportedAt,
    modifiedTime: issue.updatedAt,
    tags: issue.tags,
  });
}

export default async function IssueRoutePage({ params }: IssuePageProps) {
  const { id } = await params;
  const issue = INITIAL_ISSUES.find((item) => item.id === id);

  if (!issue) {
    notFound();
  }

  const coverUrl = issue.photos[0]?.url ? toAbsoluteUrl(issue.photos[0].url) : undefined;
  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${issue.code} — ${issue.title}`,
    description: issue.summary,
    inLanguage: 'ar',
    datePublished: issue.reportedAt,
    dateModified: issue.updatedAt,
    author: {
      '@type': 'Person',
      name: issue.reportedBy || SITE_CONFIG.inspectorName,
    },
    ...(coverUrl ? { image: [coverUrl] } : {}),
    mainEntityOfPage: toAbsoluteUrl(`/issues/${issue.id}`),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <IssueDetailView issue={issue} />
    </>
  );
}
