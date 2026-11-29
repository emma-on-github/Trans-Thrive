import { ExternalLink, Mail, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useEffect } from 'react';
import type { EditionMetadata } from '../types/feed';

interface AboutPrivacyModalProps {
  isOpen: boolean;
  edition: EditionMetadata | null;
  onClose: () => void;
}

const CONTACT_LINKS = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/emmahicks01',
  },
  {
    label: 'myGwork',
    href: 'https://www.mygwork.com/en/members/professionals/emma-hicks/detail',
  },
  {
    label: 'Personal Website',
    href: 'https://emma-on-github.github.io/',
  },
] as const;

export function AboutPrivacyModal({ isOpen, edition, onClose }: AboutPrivacyModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-privacy-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-stone-950/45 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-[#FBF9F5] border border-stone-200 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-xl">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-stone-200">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-stone-500">
              Editorial Charter &amp; UK GDPR Commitment
            </p>
            <h2
              id="about-privacy-title"
              className="mt-1.5 font-serif text-2xl sm:text-3xl font-medium text-stone-900"
            >
              About Trans Thrive &amp; Privacy
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close About and Privacy dialog"
            className="p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-300 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="py-6 space-y-6 text-[15px] text-stone-700 leading-relaxed">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-stone-900 font-semibold">
              <Sparkles className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
              <h3>Automated Monthly Positivity &amp; Safe-For-Work Filter</h3>
            </div>
            <p>
              Every story in Trans Thrive passes through a server-side positivity and
              safe-for-work filter before reaching your screen. We aggregate celebratory
              highlights from public queer culture publications and uplifting community
              spaces while automatically excluding distressing news, anti-trans political
              hostility, hate speech, rage-bait, nudity, and explicit adult content.
            </p>
            {edition && (
              <p className="text-xs text-stone-500 tabular-nums">
                Current edition: {edition.monthYear} · Next automatic monthly refresh:{' '}
                {edition.nextRefreshLabel}
              </p>
            )}
          </div>

          <div className="pt-5 border-t border-stone-200 space-y-2">
            <div className="flex items-center gap-2 text-stone-900 font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
              <h3>Zero-User-Storage UK GDPR Architecture</h3>
            </div>
            <p>
              Trans Thrive is engineered so no personal data is ever collected, stored, or
              transmitted. We do not use{' '}
              <code className="text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">
                localStorage
              </code>
              ,{' '}
              <code className="text-xs bg-stone-200/70 px-1.5 py-0.5 rounded">
                sessionStorage
              </code>
              , cookies, user accounts, IP logging, or third-party analytics.
            </p>
            <p>
              Your active perspective filters, search text, and saved Reading List bookmarks
              exist strictly in temporary page memory and are cleared automatically as soon
              as you close or leave the tab.
            </p>
          </div>

          <div className="pt-5 border-t border-stone-200 space-y-3">
            <div className="flex items-center gap-2 text-stone-900 font-semibold">
              <Mail className="w-4 h-4 text-[#14532D] shrink-0" aria-hidden="true" />
              <h3>Creator &amp; Contact Details</h3>
            </div>
            <p>
              Trans Thrive was created by <strong>Emma Hicks</strong>. You can connect or
              view more work via the links below:
            </p>
            <ul className="space-y-2 pt-1">
              {CONTACT_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#14532D] hover:text-[#0F3F22] underline decoration-[#14532D]/35 underline-offset-4 transition-colors"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-5 border-t border-stone-200 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[40px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Return to Edition
          </button>
        </div>
      </div>
    </div>
  );
}
