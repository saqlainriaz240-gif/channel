import { BrandLogo } from './BrandLogo.tsx';
import { usePortal } from '../context/PortalContext.tsx';
import type { PageRoute } from './Header.tsx';

export function Footer({ onNavigate }: { onNavigate: (route: PageRoute) => void }) {
  const { siteSettings } = usePortal();

  return (
    <footer className="bg-[#031B43] text-slate-200 border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <BrandLogo className="h-10 w-10 shrink-0" logoUrl={siteSettings.logoUrl} />
            <div>
              <p className="font-bold text-white font-display">{siteSettings.siteName}</p>
              <p className="text-xs text-[#FFC928]">{siteSettings.tagline}</p>
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            An academic resource hub built for students of Government College University Faisalabad (GCUF).
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Academic Resources</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'category', category: 'notes' })} className="hover:text-[#FFC928]">
                Quality Notes
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'category', category: 'past_papers' })} className="hover:text-[#FFC928]">
                Past Papers
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'category', category: 'results' })} className="hover:text-[#FFC928]">
                Results & Updates
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'category', category: 'scholarships' })} className="hover:text-[#FFC928]">
                Scholarships
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'category', category: 'admissions' })} className="hover:text-[#FFC928]">
                Admissions
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Useful Links</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'tools' })} className="hover:text-[#FFC928]">
                Academic Tools
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'search', query: 'syllabus' })} className="hover:text-[#FFC928]">
                GCUF Syllabus
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'about' })} className="hover:text-[#FFC928]">
                About Us
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'privacy' })} className="hover:text-[#FFC928]">
                Privacy Policy
              </button>
            </li>
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'disclaimer' })} className="hover:text-[#FFC928]">
                Disclaimer
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white mb-3">Community & Contact</h3>
          <ul className="space-y-2 text-sm text-slate-300">
            <li>
              <button type="button" onClick={() => onNavigate({ view: 'contact' })} className="hover:text-[#FFC928]">
                Contact Us
              </button>
            </li>
            {siteSettings.whatsappChannelUrl && (
              <li>
                <a href={siteSettings.whatsappChannelUrl} target="_blank" rel="noopener noreferrer" className="text-[#FFC928] hover:underline">
                  WhatsApp Channel
                </a>
              </li>
            )}
            {siteSettings.facebookUrl && (
              <li>
                <a href={siteSettings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#FFC928]">
                  Facebook Page
                </a>
              </li>
            )}
            {siteSettings.youtubeUrl && (
              <li>
                <a href={siteSettings.youtubeUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#FFC928]">
                  YouTube Channel
                </a>
              </li>
            )}
            {siteSettings.telegramUrl && (
              <li>
                <a href={siteSettings.telegramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#FFC928]">
                  Telegram Channel
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 px-4 sm:px-6 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {siteSettings.siteName}. Independent academic resource portal for GCUF students.
      </div>
    </footer>
  );
}
