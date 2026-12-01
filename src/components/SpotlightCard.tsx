import { ArrowUpRight, Bookmark, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { StoryItem } from '../types/feed';
import { formatShortPerspective, isSafeHttpUrl } from '../utils/urlSafety';

interface SpotlightCardProps {
  story: StoryItem;
  isSaved: boolean;
  imageUrl: string;
  imageAlt: string;
  fallbackImageUrl?: string;
  fallbackImageAlt?: string;
  onToggleSave: (id: string) => void;
}

export function SpotlightCard({
  story,
  isSaved,
  imageUrl,
  imageAlt,
  fallbackImageUrl,
  fallbackImageAlt,
  onToggleSave,
}: SpotlightCardProps) {
  const [activeUrl, setActiveUrl] = useState<string | undefined>(imageUrl);
  const [activeAlt, setActiveAlt] = useState<string>(imageAlt);

  useEffect(() => {
    setActiveUrl(imageUrl);
    setActiveAlt(imageAlt);
  }, [imageUrl, imageAlt]);

  const handleImageError = () => {
    if (fallbackImageUrl && activeUrl !== fallbackImageUrl) {
      setActiveUrl(fallbackImageUrl);
      setActiveAlt(fallbackImageAlt ?? story.title);
    } else {
      setActiveUrl(undefined);
    }
  };

  const safeHref = isSafeHttpUrl(story.url) ? story.url : 'https://www.them.us/';

  return (
    <section aria-labelledby="spotlight-heading" className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10">
      <article className="bg-[#F4F0E8] border border-stone-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Visual Anchor */}
        <div className="lg:col-span-7 relative min-h-[260px] sm:min-h-[340px] lg:min-h-full bg-gradient-to-br from-[#E7E2D8] via-[#DCE4DC] to-[#D4DDD3]">
          {activeUrl ? (
            <img
              src={activeUrl}
              alt={activeAlt}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-full h-64 sm:h-80 lg:h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-64 sm:h-80 lg:h-full flex flex-col items-center justify-center p-8 text-center">
              <span className="font-serif text-2xl text-stone-700">
                Monthly Community Spotlight
              </span>
              <span className="mt-2 text-sm text-stone-500">
                {story.sourceName}
              </span>
            </div>
          )}
        </div>

        {/* Editorial Copy */}
        <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#14532D] tracking-wide uppercase mb-3">
              <span>Story of the Month</span>
              <span aria-hidden="true" className="text-stone-400">
                ·
              </span>
              <span className="text-stone-600">{formatShortPerspective(story.perspective)}</span>
              <span aria-hidden="true" className="text-stone-400">
                ·
              </span>
              <span className="text-stone-600">{story.topic}</span>
            </div>

            <h2
              id="spotlight-heading"
              className="font-serif text-2xl sm:text-3xl font-medium text-stone-900 leading-tight text-balance"
            >
              {story.title}
            </h2>

            <p className="mt-4 text-[15px] sm:text-base text-stone-700 leading-relaxed first-letter:text-4xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:mt-0.5 first-letter:leading-none first-letter:text-[#14532D]">
              {story.summary}
            </p>
          </div>

          <div className="pt-5 border-t border-stone-300/80 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span>{story.sourceAttribution}</span>
              <span aria-hidden="true">·</span>
              <span>{story.sourceName}</span>
              <span aria-hidden="true">·</span>
              <span>{story.relativeDate}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
              >
                <span>Read Original Story</span>
                <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => onToggleSave(story.id)}
                aria-pressed={isSaved}
                className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] text-sm font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                  isSaved
                    ? 'bg-[#14532D]/10 border-[#14532D]/40 text-[#14532D]'
                    : 'bg-[#FBF9F5] border-stone-300 text-stone-700 hover:border-stone-400 hover:text-stone-900'
                }`}
              >
                {isSaved ? (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{isSaved ? 'Saved in Reading List' : 'Save to Reading List'}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
