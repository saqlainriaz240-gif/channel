import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  BarChart3,
  Award,
  GraduationCap,
  Calculator,
  ArrowRight,
  MessageCircle,
  Compass,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext.tsx';
import type { PageRoute } from './Header.tsx';
import { PostCard } from './PostCard.tsx';
import { CATEGORY_DESCRIPTIONS } from '../types/academic.ts';

const POSTS_PER_PAGE = 6;

export function HomeView({ onNavigate }: { onNavigate: (route: PageRoute) => void }) {
  const { posts, siteSettings, loadingPosts } = usePortal();
  const [page, setPage] = useState(1);

  const categoryCards: Array<{
    key: string;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    route: PageRoute;
  }> = [
    {
      key: 'notes',
      title: 'Quality Notes',
      desc: CATEGORY_DESCRIPTIONS.notes,
      icon: BookOpen,
      route: { view: 'category', category: 'notes' },
    },
    {
      key: 'past_papers',
      title: 'Past Papers',
      desc: CATEGORY_DESCRIPTIONS.past_papers,
      icon: FileText,
      route: { view: 'category', category: 'past_papers' },
    },
    {
      key: 'results',
      title: 'Results & Updates',
      desc: CATEGORY_DESCRIPTIONS.results,
      icon: BarChart3,
      route: { view: 'category', category: 'results' },
    },
    {
      key: 'scholarships',
      title: 'Scholarships',
      desc: CATEGORY_DESCRIPTIONS.scholarships,
      icon: Award,
      route: { view: 'category', category: 'scholarships' },
    },
    {
      key: 'admissions',
      title: 'Admissions',
      desc: CATEGORY_DESCRIPTIONS.admissions,
      icon: GraduationCap,
      route: { view: 'category', category: 'admissions' },
    },
    {
      key: 'tools',
      title: 'Academic Tools',
      desc: 'Accurate CGPA, GPA, percentage, marks, attendance, word counter, and citation tools.',
      icon: Calculator,
      route: { view: 'tools' },
    },
  ];

  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const pagedPosts = posts.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);

  const heroImage =
    siteSettings.heroImageUrl || '/src/assets/images/hero_gcuf_campus_1797321170277.jpg';

  return (
    <div className="space-y-16">
      {/* Hero Banner — Full-Width Wide-Angle Campus Backdrop */}
      <section className="relative overflow-hidden bg-[#031B43] text-white min-h-[440px] sm:min-h-[480px] lg:min-h-[560px] flex items-center">
        <img
          src={heroImage}
          alt="Government College University Faisalabad Wide-Angle Campus View"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#031B43]/95 via-[#031B43]/60 via-45% to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#031B43]/55 via-transparent to-transparent"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-16 lg:py-24">
          <div className="max-w-xl space-y-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#FFC928]">
              Government College University Faisalabad · Student Portal
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight [text-wrap:balance]">
              {siteSettings.heroTitle}
            </h1>
            <p className="text-lg sm:text-xl font-semibold text-[#FFC928]">
              {siteSettings.heroSubtitle}
            </p>
            <p className="text-base text-slate-100 max-w-xl leading-relaxed">
              {siteSettings.heroDescription}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#resource-categories"
                className="px-6 py-3 rounded-xl bg-[#078B4C] hover:opacity-95 text-white text-sm font-semibold inline-flex items-center gap-2 transition-opacity shadow-lg"
              >
                <span>Explore Resources</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate({ view: 'search', query: '' })}
                className="px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white text-sm font-semibold transition-colors border border-white/25"
              >
                Smart Search
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Six Resource Category Cards */}
      <section id="resource-categories" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#06285D] dark:text-white">
              Academic Resource Hub
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Structured by department, degree program, and semester for GCUF students.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'search', query: '' })}
            className="text-sm font-semibold text-[#078B4C] dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
          >
            <span>Browse All Resources</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.key}
                className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-between space-y-5 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-lg bg-[#F4F8FF] dark:bg-slate-800 flex items-center justify-center text-[#06285D] dark:text-[#FFC928]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-[#06285D] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.desc}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onNavigate(card.route)}
                    className="px-4 py-2 rounded-lg bg-[#06285D] hover:bg-[#031B43] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest Updates */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#06285D] dark:text-white">
              Latest Updates
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Recently published GCUF lecture notes, past papers, results, and student updates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'search', query: '' })}
            className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-[#06285D] dark:text-white hover:bg-white dark:hover:bg-slate-900"
          >
            View All
          </button>
        </div>

        {loadingPosts ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pagedPosts.map((post) => (
              <PostCard key={post.id} post={post} onNavigate={onNavigate} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 px-3">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>

      {/* WhatsApp Channel Green Promotional Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl bg-[#078B4C] text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold">
              Join Our WhatsApp Channel
            </h2>
            <p className="text-base text-white/90">
              Get the Latest Academic Updates Instantly!
            </p>
          </div>
          {siteSettings.whatsappChannelUrl ? (
            <a
              href={siteSettings.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl bg-[#FFC928] text-[#031B43] font-bold text-sm inline-flex items-center gap-2 hover:opacity-95 whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Join Now</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate({ view: 'admin' })}
              className="px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Set WhatsApp Channel URL in Admin Settings
            </button>
          )}
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#06285D] dark:text-[#FFC928]" />
          <h2 className="text-xl font-bold text-[#06285D] dark:text-white">Quick Links</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {[
            { label: 'GCUF Syllabus', route: { view: 'search', query: 'syllabus' } as PageRoute },
            { label: 'Semester Wise Notes', route: { view: 'category', category: 'notes' } as PageRoute },
            { label: 'Important Links', route: { view: 'category', category: 'results' } as PageRoute },
            { label: 'Academic Tools', route: { view: 'tools' } as PageRoute },
            { label: 'University Information', route: { view: 'about' } as PageRoute },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.route)}
              className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-left text-sm font-semibold text-[#06285D] dark:text-slate-100 hover:border-[#078B4C] transition-colors flex items-center justify-between"
            >
              <span>{item.label}</span>
              <ArrowRight className="w-4 h-4 text-[#078B4C]" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
