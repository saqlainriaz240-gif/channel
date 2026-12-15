import { useState, useEffect } from 'react';
import { PortalProvider, usePortal } from './context/PortalContext.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { Header, type PageRoute } from './components/Header.tsx';
import { Footer } from './components/Footer.tsx';
import { HomeView } from './components/HomeView.tsx';
import { CategoryView, SearchView } from './components/CategoryAndSearchView.tsx';
import { PostDetailView } from './components/PostDetailView.tsx';
import { AcademicToolsSection } from './components/AcademicToolsSection.tsx';
import { AdminDashboardView } from './components/AdminDashboardView.tsx';
import { ChatbotWidget } from './components/ChatbotWidget.tsx';
import {
  AboutView,
  ContactView,
  DisclaimerView,
  PrivacyView,
} from './components/StaticPages.tsx';
import { CATEGORY_LABELS } from './types/academic.ts';

function parsePathToRoute(pathname: string, search: string): PageRoute {
  const params = new URLSearchParams(search);
  if (pathname.startsWith('/category/')) {
    const cat = pathname.replace('/category/', '');
    if (
      cat === 'notes' ||
      cat === 'past_papers' ||
      cat === 'results' ||
      cat === 'scholarships' ||
      cat === 'admissions'
    ) {
      return {
        view: 'category',
        category: cat,
        semester: params.get('semester') || undefined,
      };
    }
  }
  if (pathname.startsWith('/posts/')) {
    return { view: 'post', slug: decodeURIComponent(pathname.replace('/posts/', '')) };
  }
  if (pathname === '/search') {
    return { view: 'search', query: params.get('q') || '' };
  }
  if (pathname === '/tools') return { view: 'tools' };
  if (pathname === '/about') return { view: 'about' };
  if (pathname === '/contact') return { view: 'contact' };
  if (pathname === '/disclaimer') return { view: 'disclaimer' };
  if (pathname === '/privacy') return { view: 'privacy' };
  if (pathname === '/admin') return { view: 'admin' };
  return { view: 'home' };
}

function routeToPath(route: PageRoute): string {
  switch (route.view) {
    case 'home':
      return '/';
    case 'category':
      return route.semester
        ? `/category/${route.category}?semester=${encodeURIComponent(route.semester)}`
        : `/category/${route.category}`;
    case 'post':
      return `/posts/${encodeURIComponent(route.slug)}`;
    case 'search':
      return route.query ? `/search?q=${encodeURIComponent(route.query)}` : '/search';
    case 'tools':
      return '/tools';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'disclaimer':
      return '/disclaimer';
    case 'privacy':
      return '/privacy';
    case 'admin':
      return '/admin';
  }
}

function PortalAppContent() {
  const { posts, siteSettings } = usePortal();
  const [route, setRoute] = useState<PageRoute>(() =>
    parsePathToRoute(window.location.pathname, window.location.search)
  );

  const navigate = (next: PageRoute) => {
    setRoute(next);
    const url = routeToPath(next);
    if (window.location.pathname + window.location.search !== url) {
      window.history.pushState({}, '', url);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onPop = () => {
      setRoute(parsePathToRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Update site-wide & per-post SEO, OpenGraph, Twitter, and canonical tags dynamically
  useEffect(() => {
    const origin = window.location.origin;
    const canonicalHref = `${origin}${window.location.pathname}`;
    const defaultImg = `${origin}${siteSettings.heroImageUrl || '/src/assets/images/hero_gcuf_campus_1797321170277.jpg'}`;

    let title = `${siteSettings.siteName} — ${siteSettings.tagline}`;
    let description =
      'Your Complete Academic Resource Hub for Government College University Faisalabad (GCUF). Access semester-wise notes, past papers, results, scholarships, admissions, and academic calculators.';
    let keywords =
      'GCUF Knowledge Tree, GCUF Notes, GCUF Past Papers, GCUF Results, GCUF Scholarships, GCUF Admissions, GCUF CGPA Calculator';
    let ogType = 'website';
    let ogImage = defaultImg;
    let robots = 'index, follow';

    if (route.view === 'category') {
      const catLabel = CATEGORY_LABELS[route.category];
      const semPrefix = route.semester ? `${route.semester} ` : '';
      title = `${semPrefix}${catLabel} — ${siteSettings.siteName}`;
      description = `Browse GCUF ${semPrefix}${catLabel.toLowerCase()} organized by department, degree program, and semester on ${siteSettings.siteName}.`;
      keywords = `GCUF ${catLabel}, ${semPrefix}${catLabel}, GCUF ${route.category.replace('_', ' ')}`;
    } else if (route.view === 'post') {
      const matched = posts.find((p) => p.slug === route.slug);
      if (matched) {
        title = matched.seoTitle || `${matched.title} — ${siteSettings.siteName}`;
        description = matched.metaDescription || matched.directAnswer || matched.description;
        keywords = [...(matched.keywords || []), ...(matched.entityTags || [])].join(', ') || keywords;
        ogType = 'article';
        if (matched.thumbnailUrl) {
          ogImage = matched.thumbnailUrl.startsWith('http')
            ? matched.thumbnailUrl
            : `${origin}${matched.thumbnailUrl.startsWith('/') ? '' : '/'}${matched.thumbnailUrl}`;
        }
      }
    } else if (route.view === 'tools') {
      title = `GCUF Academic Tools & CGPA Calculator — ${siteSettings.siteName}`;
      description =
        'Calculate GCUF CGPA, semester GPA, marks percentage, 75% attendance eligibility, word counts, citations, and study plans.';
    } else if (route.view === 'search') {
      title = route.query
        ? `Search: ${route.query} — ${siteSettings.siteName}`
        : `Smart Academic Search — ${siteSettings.siteName}`;
      description =
        'Search GCUF notes, past papers, results, scholarships, and admissions by degree program, department, or semester.';
    } else if (route.view === 'about') {
      title = `About Us — ${siteSettings.siteName}`;
      description =
        'Learn how GCUF Knowledge Tree organizes academic notes, past papers, results, scholarships, and tools for GCUF students.';
    } else if (route.view === 'contact') {
      title = `Contact & Missing Resource Request — ${siteSettings.siteName}`;
      description =
        'Request missing GCUF notes or past papers or contact GCUF Knowledge Tree without needing an account.';
    } else if (route.view === 'disclaimer') {
      title = `Disclaimer — ${siteSettings.siteName}`;
    } else if (route.view === 'privacy') {
      title = `Privacy Policy — ${siteSettings.siteName}`;
    } else if (route.view === 'admin') {
      title = `Admin Dashboard — ${siteSettings.siteName}`;
      robots = 'noindex, nofollow';
    }

    document.title = title;

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'robots', robots);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalHref);
    upsertMeta('property', 'og:image', ogImage);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);

    let canonicalEl = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.setAttribute('href', canonicalHref);
  }, [route, posts, siteSettings]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FF] text-slate-900 dark:bg-[#020B1C] dark:text-slate-100">
      <Header route={route} onNavigate={navigate} />

      <main className="flex-1">
        {route.view === 'home' && <HomeView onNavigate={navigate} />}
        {route.view === 'category' && (
          <CategoryView
            category={route.category}
            initialSemester={route.semester}
            onNavigate={navigate}
          />
        )}
        {route.view === 'post' && (
          <PostDetailView slug={route.slug} onNavigate={navigate} />
        )}
        {route.view === 'search' && (
          <SearchView initialQuery={route.query} onNavigate={navigate} />
        )}
        {route.view === 'tools' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-6">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-[#06285D] dark:text-white">
                GCUF Academic Tools
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Calculate CGPA, semester GPA, percentage, marks, attendance eligibility, assignment word count, citations, and study plans.
              </p>
            </div>
            <AcademicToolsSection />
          </div>
        )}
        {route.view === 'about' && <AboutView />}
        {route.view === 'contact' && <ContactView />}
        {route.view === 'disclaimer' && <DisclaimerView />}
        {route.view === 'privacy' && <PrivacyView />}
        {route.view === 'admin' && <AdminDashboardView />}
      </main>

      <Footer onNavigate={navigate} />
      <ChatbotWidget onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalProvider>
        <PortalAppContent />
      </PortalProvider>
    </ErrorBoundary>
  );
}
