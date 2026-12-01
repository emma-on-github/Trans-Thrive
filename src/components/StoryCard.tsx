import { ArrowUpRight, Bookmark, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { StoryItem } from '../types/feed';
import { formatShortPerspective, isSafeHttpUrl } from '../utils/urlSafety';

interface StoryCardProps {
  story: StoryItem;
  isSaved: boolean;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
  fallbackImageUrl?: string;
  fallbackImageAlt?: string;
  onToggleSave: (id: string) => void;
}

export function StoryCard({
  story,
  isSaved,
  featuredImageUrl,
  featuredImageAlt,
  fallbackImageUrl,
  fallbackImageAlt,
  onToggleSave,
}: StoryCardProps) {
  const [activeUrl, setActiveUrl] = useState<string | undefined>(featuredImageUrl);
  const [activeAlt, setActiveAlt] = useState<string>(featuredImageAlt ?? story.title);

  useEffect(() => {
    setActiveUrl(featuredImageUrl);
    setActiveAlt(featuredImageAlt ?? story.title);
  }, [featuredImageUrl, featuredImageAlt, story.title]);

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
    <article className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-stone-300">
      <div>
        {activeUrl && (
          <div className="aspect-[4/3] w-full bg-[#F4F0E8] border-b border-stone-200 overflow-hidden">
            <img
              src={activeUrl}
              alt={activeAlt}
              referrerPolicy="no-referrer"
              onError={handleImageError}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-7">
          {/* Unboxed editorial metadata kicker */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500 mb-3">
            <span className="text-[#14532D] font-semibold">
              {formatShortPerspective(story.perspective)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{story.topic}</span>
          </div>

          <h3 className="font-serif text-xl sm:text-[1.35rem] font-medium text-stone-900 leading-snug text-balance">
            {story.title}
          </h3>

          <p className="mt-3 text-[15px] text-stone-700 leading-relaxed">
            {story.summary}
          </p>
        </div>
      </div>

      <div className="px-6 sm:px-7 pb-6 pt-4 border-t border-stone-100 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span>{story.sourceAttribution}</span>
          <span aria-hidden="true">·</span>
          <span>{story.sourceName}</span>
          <span aria-hidden="true">·</span>
          <span>{story.relativeDate}</span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <a
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14532D] hover:text-[#0F3F22] underline decoration-[#14532D]/30 underline-offset-4 transition-colors whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            <span>Read Original Story</span>
            <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => onToggleSave(story.id)}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `Remove ${story.title} from session reading list`
                : `Save ${story.title} to session reading list`
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
              isSaved
                ? 'bg-[#14532D]/10 border-[#14532D]/30 text-[#14532D]'
                : 'bg-[#FBF9F5] border-stone-200 text-stone-600 hover:border-stone-300 hover:text-stone-900'
            }`}
          >
            {isSaved ? (
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Bookmark className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isSaved ? 'Saved' : 'Save to Reading List'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
