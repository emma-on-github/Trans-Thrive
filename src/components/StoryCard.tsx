import { ArrowUpRight, Bookmark, Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { StoryItem } from '../types/feed';
import { formatShortPerspective, isSafeHttpUrl } from '../utils/urlSafety';

interface StoryCardProps {
  story: StoryItem;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
}

type ThumbnailStage = 'proxy' | 'direct' | 'hidden';

export function StoryCard({ story, isSaved, onToggleSave }: StoryCardProps) {
  const hasThumbnail = Boolean(story.imageUrl && isSafeHttpUrl(story.imageUrl));
  const [thumbStage, setThumbStage] = useState<ThumbnailStage>(hasThumbnail ? 'proxy' : 'hidden');

  useEffect(() => {
    setThumbStage(hasThumbnail ? 'proxy' : 'hidden');
  }, [hasThumbnail, story.imageUrl]);

  const activeThumbUrl =
    thumbStage === 'proxy' && story.imageUrl
      ? `/api/thumbnail?url=${encodeURIComponent(story.imageUrl)}`
      : thumbStage === 'direct' && story.imageUrl
        ? story.imageUrl
        : undefined;

  const handleThumbError = () => {
    setThumbStage((prev) => (prev === 'proxy' ? 'direct' : 'hidden'));
  };

  const safeHref = isSafeHttpUrl(story.url) ? story.url : 'https://www.them.us/';

  return (
    <article className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-stone-300">
      <div className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {/* Unboxed editorial metadata kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500 mb-2.5">
              <span className="text-[#14532D] font-semibold">
                {formatShortPerspective(story.perspective)}
              </span>
              <span aria-hidden="true">·</span>
              <span>{story.topic}</span>
            </div>

            <h3 className="font-serif text-xl sm:text-[1.3rem] font-medium text-stone-900 leading-snug text-balance">
              {story.title}
            </h3>
          </div>

          {activeThumbUrl && (
            <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-lg bg-[#F4F0E8] border border-stone-200 overflow-hidden shrink-0 mt-0.5">
              <img
                src={activeThumbUrl}
                alt={story.imageAlt ?? story.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={handleThumbError}
                className="w-full h-full object-cover object-top"
              />
            </div>
          )}
        </div>

        <p className="mt-3 text-[15px] text-stone-700 leading-relaxed">
          {story.summary}
        </p>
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
