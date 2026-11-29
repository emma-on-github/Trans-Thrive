import { RefreshCw } from 'lucide-react';
import type { EditionMetadata } from '../types/feed';

interface EditionBannerProps {
  edition: EditionMetadata;
  isRefreshing: boolean;
  onRefresh: () => void;
  onOpenAbout: () => void;
}

export function EditionBanner({
  edition,
  isRefreshing,
  onRefresh,
  onOpenAbout,
}: EditionBannerProps) {
  return (
    <section
      id="top"
      aria-labelledby="edition-title"
      className="border-b border-stone-200 bg-[#FBF9F5]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 sm:pt-14 sm:pb-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl">
            <h1
              id="edition-title"
              className="font-serif lining-nums text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-stone-900 leading-[1.15] text-balance"
            >
              {edition.editionLabel}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-stone-600 leading-relaxed max-w-2xl">
              An affirming monthly digest of community milestones, creative representation,
              and everyday euphoria across transfeminine, transmasculine, and non-binary spaces.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
            <div className="px-3.5 py-2 bg-[#F4F0E8] border border-stone-200 rounded-md text-xs font-medium text-stone-700 tabular-nums whitespace-nowrap">
              Auto-Updated Monthly · Next Refresh: {edition.nextRefreshLabel}
            </div>
            <div className="flex items-center gap-4 text-xs text-stone-500 tabular-nums">
              <span>{edition.totalStories} uplifting stories</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenAbout}
                className="underline decoration-stone-300 underline-offset-4 hover:text-stone-900 transition-colors cursor-pointer md:hidden"
              >
                About &amp; Privacy
              </button>
              <span aria-hidden="true" className="md:hidden">
                ·
              </span>
              <button
                type="button"
                onClick={onRefresh}
                disabled={isRefreshing}
                className="inline-flex items-center gap-1.5 text-stone-700 hover:text-[#14532D] transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{isRefreshing ? 'Checking feeds...' : 'Refresh Edition'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
