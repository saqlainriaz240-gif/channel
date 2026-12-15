import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Share2,
  Check,
  BookOpen,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import { CATEGORY_LABELS, type AcademicPost } from '../types/academic.ts';
import type { PageRoute } from './Header.tsx';
import { PostCard } from './PostCard.tsx';

export function PostDetailView({
  slug,
  onNavigate,
}: {
  slug: string;
  onNavigate: (route: PageRoute) => void;
}) {
  const { posts } = usePortal();
  const [copied, setCopied] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const post: AcademicPost | undefined = posts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#06285D] dark:text-white">
          Academic Resource Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This post may have been moved or removed. Try searching our archive or ask the AI Assistant.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="px-5 py-2.5 rounded-lg bg-[#06285D] text-white text-sm font-semibold"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const related = posts
    .filter(
      (p) =>
        p.id !== post.id &&
        (p.category === post.category ||
          p.department === post.department ||
          p.degreeProgram === post.degreeProgram)
    )
    .slice(0, 3);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const canonicalUrl =
    typeof window !== 'undefined' ? `${origin}/posts/${encodeURIComponent(post.slug)}` : '';

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const quickAnswerText = post.directAnswer?.trim() || post.description;
  const takeaways = (post.keyTakeaways || []).filter((t) => t.trim().length > 0);
  const faqs = (post.faqs || []).filter((f) => f.question.trim() && f.answer.trim());
  const entityTags = (post.entityTags || []).filter((e) => e.trim().length > 0);
  const authorAttribution = post.authorName?.trim() || 'GCUF Knowledge Tree Editorial Team';

  const articleSchema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['Article', 'LearningResource'],
    headline: post.seoTitle || post.title,
    name: post.title,
    description: post.metaDescription || post.description,
    abstract: quickAnswerText,
    datePublished: post.publishedAt || undefined,
    mainEntityOfPage: canonicalUrl || undefined,
    image: post.thumbnailUrl
      ? /^https?:\/\//i.test(post.thumbnailUrl)
        ? post.thumbnailUrl
        : `${origin}${post.thumbnailUrl.startsWith('/') ? '' : '/'}${post.thumbnailUrl}`
      : undefined,
    educationalLevel: post.degreeProgram || 'University',
    learningResourceType: CATEGORY_LABELS[post.category],
    keywords: (post.keywords || []).join(', ') || undefined,
    about: [
      {
        '@type': 'EducationalOrganization',
        name: 'Government College University Faisalabad (GCUF)',
      },
      ...(post.degreeProgram
        ? [{ '@type': 'Thing', name: post.degreeProgram }]
        : []),
      ...(post.department ? [{ '@type': 'Thing', name: post.department }] : []),
    ],
    citation: post.sourceReference || undefined,
    author: {
      '@type': 'Organization',
      name: authorAttribution,
    },
    publisher: {
      '@type': 'EducationalOrganization',
      name: 'GCUF Knowledge Tree',
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: origin || '/',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: CATEGORY_LABELS[post.category],
        item: `${origin}/category/${post.category}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: canonicalUrl || `/posts/${post.slug}`,
      },
    ],
  };

  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        }
      : null;

  const safePdfHref =
    post.pdfUrl && /^https?:\/\//i.test(post.pdfUrl) ? post.pdfUrl : undefined;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Academic Hierarchy Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400"
      >
        <button
          type="button"
          onClick={() => onNavigate({ view: 'home' })}
          className="hover:text-[#06285D] dark:hover:text-[#FFC928] inline-flex items-center gap-1 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'category', category: post.category })}
          className="hover:text-[#06285D] dark:hover:text-[#FFC928] font-medium"
        >
          {CATEGORY_LABELS[post.category]}
        </button>
        {post.department && (
          <>
            <span aria-hidden="true">/</span>
            <span>{post.department}</span>
          </>
        )}
        {post.degreeProgram && (
          <>
            <span aria-hidden="true">/</span>
            <span>{post.degreeProgram}</span>
          </>
        )}
        {post.semester && (
          <>
            <span aria-hidden="true">/</span>
            <span>{post.semester}</span>
          </>
        )}
      </nav>

      <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {post.thumbnailUrl && (
          <div className="aspect-[16/7] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src={post.thumbnailUrl}
              alt={post.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-10 space-y-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#078B4C] dark:text-emerald-400">
            <span>{CATEGORY_LABELS[post.category]}</span>
            {post.degreeProgram && (
              <>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-slate-600 dark:text-slate-300">{post.degreeProgram}</span>
              </>
            )}
            {post.academicYear && (
              <>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-slate-600 dark:text-slate-300">{post.academicYear}</span>
              </>
            )}
            {post.publishedAt && (
              <>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="text-slate-500 dark:text-slate-400">
                  Published {post.publishedAt}
                </span>
              </>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-bold text-[#06285D] dark:text-white leading-tight [text-wrap:balance]">
            {post.title}
          </h1>

          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {post.description}
          </p>

          {/* Structured Academic Hierarchy Metadata Grid (Department, Degree Program, Semester) */}
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-200 dark:border-slate-800 text-sm">
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Department</dt>
              <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {post.department || 'General'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Degree Program</dt>
              <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {post.degreeProgram || 'All Programs'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500 dark:text-slate-400">Semester</dt>
              <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">
                {post.semester || 'All Semesters'}
              </dd>
            </div>
          </dl>

          {/* AEO Direct Answer / Quick Summary Block */}
          <section
            aria-label="Quick Academic Summary"
            className="rounded-xl border border-[#078B4C]/30 bg-[#F4F8FF] dark:bg-slate-800/70 p-5 space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#078B4C] dark:text-emerald-400">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Quick Academic Answer</span>
            </div>
            <p className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
              {quickAnswerText}
            </p>
          </section>

          {/* GEO Structured Key Takeaways */}
          {takeaways.length > 0 && (
            <section
              aria-label="Key Academic Takeaways"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-5 space-y-3"
            >
              <h2 className="text-sm font-bold text-[#06285D] dark:text-[#FFC928] uppercase tracking-wide">
                Key Highlights & Exam Scope
              </h2>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {takeaways.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#078B4C] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Main Content */}
          <div className="max-w-3xl space-y-4 text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line text-[15px]">
            {post.content}
          </div>

          {/* PDF Attachment & GEO Authority Citation Box */}
          <div className="p-5 rounded-xl bg-[#F4F8FF] dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[#06285D] dark:text-[#FFC928]">
                <ShieldCheck className="w-4 h-4 text-[#078B4C]" />
                <span>Prepared by {authorAttribution}</span>
              </div>
              {post.sourceReference && (
                <p className="text-slate-600 dark:text-slate-300">
                  <strong>Academic Reference:</strong> {post.sourceReference}
                </p>
              )}
              {entityTags.length > 0 && (
                <p className="text-slate-500 dark:text-slate-400">
                  <strong>Scope:</strong> {entityTags.join(' · ')}
                </p>
              )}
            </div>
            {safePdfHref && (
              <a
                href={safePdfHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-[#078B4C] text-white text-sm font-semibold inline-flex items-center gap-2 hover:opacity-95"
              >
                <Download className="w-4 h-4" />
                <span>Open PDF Attachment</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          {/* AEO Frequently Asked Questions */}
          {faqs.length > 0 && (
            <section aria-label="Frequently Asked Questions" className="pt-2 space-y-3">
              <h2 className="text-lg font-bold text-[#06285D] dark:text-white">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} className="bg-white dark:bg-slate-900">
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 text-sm font-semibold text-[#06285D] dark:text-white hover:bg-[#F4F8FF] dark:hover:bg-slate-800/60"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Keywords & Social Sharing */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {post.keywords && post.keywords.length > 0 && (
                <span>Topics: {post.keywords.join(' · ')}</span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
                <Share2 className="w-3.5 h-3.5" /> Share:
              </span>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`${post.title} — ${canonicalUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-[#078B4C]/10 text-[#078B4C] dark:text-emerald-400 text-xs font-semibold"
              >
                WhatsApp
              </a>
              <button
                type="button"
                onClick={copyShareLink}
                className="px-3 py-1.5 rounded-lg bg-[#F4F8FF] dark:bg-slate-800 text-[#06285D] dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <BookOpen className="w-3.5 h-3.5" />}
                <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-[#06285D] dark:text-white">
            Related Academic Resources
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((item) => (
              <PostCard key={item.id} post={item} onNavigate={onNavigate} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
