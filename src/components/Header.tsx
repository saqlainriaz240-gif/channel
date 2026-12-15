import React, { useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  UserPlus,
  MessageCircle,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.tsx';
import { usePortal } from '../context/PortalContext.tsx';

export type PageRoute =
  | { view: 'home' }
  | { view: 'category'; category: 'notes' | 'past_papers' | 'results' | 'scholarships' | 'admissions'; semester?: string }
  | { view: 'post'; slug: string }
  | { view: 'search'; query?: string }
  | { view: 'tools' }
  | { view: 'about' }
  | { view: 'contact' }
  | { view: 'disclaimer' }
  | { view: 'privacy' }
  | { view: 'admin' };

interface HeaderProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export function Header({ route, onNavigate }: HeaderProps) {
  const { siteSettings, darkMode, toggleDarkMode, isAdmin } = usePortal();
  const [searchInput, setSearchInput] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notesDropdownOpen, setNotesDropdownOpen] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate({ view: 'search', query: searchInput.trim() });
    setMobileMenuOpen(false);
  };

  const navigateAndClose = (next: PageRoute) => {
    onNavigate(next);
    setMobileMenuOpen(false);
    setNotesDropdownOpen(false);
  };

  return (
    <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#051229]">
      {/* Top Information Bar */}
      <div className="bg-[#031B43] text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[#FFC928]">
              Government College University Faisalabad
            </span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span>Prepared by GCUF Knowledge Tree</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {siteSettings.whatsappChannelUrl && (
              <a
                href={siteSettings.whatsappChannelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#078B4C] hover:bg-[#06723e] text-white font-bold text-[11px] transition-colors"
              >
                <MessageCircle className="w-3 h-3 text-[#FFC928]" />
                <span>Follow WhatsApp Channel</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => navigateAndClose({ view: 'about' })}
              className="hover:text-[#FFC928] transition-colors whitespace-nowrap"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose({ view: 'contact' })}
              className="hover:text-[#FFC928] transition-colors whitespace-nowrap"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => navigateAndClose({ view: 'disclaimer' })}
              className="hover:text-[#FFC928] transition-colors whitespace-nowrap"
            >
              Disclaimer
            </button>
            {siteSettings.facebookUrl && (
              <a
                href={siteSettings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FFC928] transition-colors whitespace-nowrap"
              >
                Facebook
              </a>
            )}
            {siteSettings.youtubeUrl && (
              <a
                href={siteSettings.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FFC928] transition-colors whitespace-nowrap"
              >
                YouTube
              </a>
            )}
            {siteSettings.telegramUrl && (
              <a
                href={siteSettings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FFC928] transition-colors whitespace-nowrap"
              >
                Telegram
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Brand & Search Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigateAndClose({ view: 'home' })}
          className="flex items-center gap-3 text-left shrink-0 focus-visible:outline-2 focus-visible:outline-[#06285D]"
        >
          <BrandLogo className="h-12 w-12 shrink-0" logoUrl={siteSettings.logoUrl} />
          <div>
            <span className="block text-xl font-bold tracking-tight text-[#06285D] dark:text-white leading-tight font-display">
              {siteSettings.siteName}
            </span>
            <span className="block text-xs font-medium text-[#078B4C] dark:text-emerald-400">
              {siteSettings.tagline}
            </span>
          </div>
        </button>

        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 min-w-[240px] max-w-xl flex items-center"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search notes, past papers, degree program, or semester..."
            aria-label="Search GCUF Knowledge Tree"
            className="w-full h-11 px-4 rounded-l-lg border border-slate-300 dark:border-slate-700 bg-[#F4F8FF] dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#06285D] dark:focus:ring-[#FFC928]"
          />
          <button
            type="submit"
            className="h-11 px-5 rounded-r-lg bg-[#06285D] hover:bg-[#031B43] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
            className="h-11 w-11 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#06285D] dark:text-[#FFC928] hover:bg-[#F4F8FF] dark:hover:bg-slate-800 transition-colors"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => navigateAndClose({ view: 'admin' })}
            className="h-11 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-[#06285D] dark:text-slate-100 hover:bg-[#F4F8FF] dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <ShieldCheck className="w-4 h-4 text-[#078B4C]" />
            <span>{isAdmin ? 'Admin Panel' : 'Admin'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden h-11 w-11 rounded-lg bg-[#06285D] text-white flex items-center justify-center"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Primary Academic Navigation Bar (9 Approved Categories — Zero Jobs or MCQs) */}
      <nav
        aria-label="Primary Academic Navigation"
        className={`bg-[#06285D] text-white ${mobileMenuOpen ? 'block' : 'hidden lg:block'}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <ul className="flex flex-col lg:flex-row lg:items-center gap-1 py-2 lg:py-0">
            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'home' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'home' ? 'text-[#FFC928] underline underline-offset-4' : ''
                }`}
              >
                Home
              </button>
            </li>

            <li
              className="relative"
              onMouseEnter={() => setNotesDropdownOpen(true)}
              onMouseLeave={() => setNotesDropdownOpen(false)}
            >
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'category', category: 'notes' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap inline-flex items-center gap-1 transition-colors hover:text-[#FFC928] ${
                  route.view === 'category' && route.category === 'notes'
                    ? 'text-[#FFC928] underline underline-offset-4'
                    : ''
                }`}
              >
                <span>Notes</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {notesDropdownOpen && (
                <div className="lg:absolute left-0 top-full w-56 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 rounded-b-lg shadow-lg border border-slate-200 dark:border-slate-700 z-30 py-1">
                  {['1st Semester', '2nd Semester', '3rd Semester', '4th Semester', '5th Semester', '6th Semester', '7th Semester', '8th Semester'].map(
                    (sem) => (
                      <button
                        key={sem}
                        type="button"
                        onClick={() =>
                          navigateAndClose({ view: 'category', category: 'notes', semester: sem })
                        }
                        className="block w-full text-left px-4 py-2 text-xs font-medium hover:bg-[#F4F8FF] dark:hover:bg-slate-800 hover:text-[#06285D] dark:hover:text-[#FFC928]"
                      >
                        {sem} Notes
                      </button>
                    )
                  )}
                </div>
              )}
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'category', category: 'past_papers' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'category' && route.category === 'past_papers'
                    ? 'text-[#FFC928] underline underline-offset-4'
                    : ''
                }`}
              >
                Past Papers
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'category', category: 'results' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'category' && route.category === 'results'
                    ? 'text-[#FFC928] underline underline-offset-4'
                    : ''
                }`}
              >
                Results
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'category', category: 'scholarships' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'category' && route.category === 'scholarships'
                    ? 'text-[#FFC928] underline underline-offset-4'
                    : ''
                }`}
              >
                Scholarships
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'category', category: 'admissions' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'category' && route.category === 'admissions'
                    ? 'text-[#FFC928] underline underline-offset-4'
                    : ''
                }`}
              >
                Admissions
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'tools' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'tools' ? 'text-[#FFC928] underline underline-offset-4' : ''
                }`}
              >
                Academic Tools
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'about' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'about' ? 'text-[#FFC928] underline underline-offset-4' : ''
                }`}
              >
                About Us
              </button>
            </li>

            <li>
              <button
                type="button"
                onClick={() => navigateAndClose({ view: 'contact' })}
                className={`w-full lg:w-auto text-left px-3.5 py-3 text-sm font-medium whitespace-nowrap transition-colors hover:text-[#FFC928] ${
                  route.view === 'contact' ? 'text-[#FFC928] underline underline-offset-4' : ''
                }`}
              >
                Contact
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
