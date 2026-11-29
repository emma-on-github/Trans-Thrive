import { Bookmark, Search, X } from 'lucide-react';
import type { PerspectiveFilter, TopicFilter } from '../types/feed';

const PERSPECTIVES: readonly PerspectiveFilter[] = [
  'All Stories',
  'Transfeminine (MtF)',
  'Transmasculine (FtM)',
  'Non-Binary',
];

const TOPICS: readonly TopicFilter[] = [
  'All Topics',
  'Community & Social Wins',
  'Media & Pop Culture',
  'Milestones & Visibility',
  'Style, Health & Euphoria',
];

interface FilterBarProps {
  selectedPerspective: PerspectiveFilter;
  selectedTopic: TopicFilter;
  searchQuery: string;
  showingSavedOnly: boolean;
  savedCount: number;
  visibleCount: number;
  totalCount: number;
  onSelectPerspective: (perspective: PerspectiveFilter) => void;
  onSelectTopic: (topic: TopicFilter) => void;
  onSearchChange: (query: string) => void;
  onToggleSavedOnly: (showSaved: boolean) => void;
  onResetFilters: () => void;
}

export function FilterBar({
  selectedPerspective,
  selectedTopic,
  searchQuery,
  showingSavedOnly,
  savedCount,
  visibleCount,
  totalCount,
  onSelectPerspective,
  onSelectTopic,
  onSearchChange,
  onToggleSavedOnly,
  onResetFilters,
}: FilterBarProps) {
  const hasActiveFilters =
    selectedPerspective !== 'All Stories' ||
    selectedTopic !== 'All Topics' ||
    searchQuery.trim().length > 0 ||
    showingSavedOnly;

  return (
    <section
      id="stories-section"
      aria-label="Filter stories by perspective and topic"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6"
    >
      <div className="border-t border-b border-stone-200 py-6 flex flex-col gap-5">
        {/* Row 1: Perspective segmented control + Search & Reading List quick switch */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <span className="text-xs font-medium uppercase tracking-widest text-stone-500 shrink-0 mr-1">
              Perspective
            </span>
            <div
              role="group"
              aria-label="Filter by perspective"
              className="flex flex-wrap items-center gap-1.5 bg-[#F4F0E8] p-1 rounded-lg border border-stone-200"
            >
              {PERSPECTIVES.map((perspective) => {
                const isActive = selectedPerspective === perspective;
                return (
                  <button
                    key={perspective}
                    type="button"
                    onClick={() => onSelectPerspective(perspective)}
                    aria-pressed={isActive}
                    className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                      isActive
                        ? 'bg-[#FBF9F5] text-stone-900 shadow-xs border border-stone-200'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {perspective}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search
                className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search uplifting stories..."
                aria-label="Search uplifting stories"
                className="w-full min-h-[40px] pl-9 pr-3 py-2 text-sm bg-white border border-stone-200 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-[#14532D]"
              />
            </div>

            <button
              type="button"
              onClick={() => onToggleSavedOnly(!showingSavedOnly)}
              aria-pressed={showingSavedOnly}
              className={`inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-sm font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                showingSavedOnly
                  ? 'bg-[#14532D] border-[#14532D] text-white'
                  : 'bg-white border-stone-200 text-stone-700 hover:border-stone-300 hover:text-stone-900'
              }`}
            >
              <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Saved ({savedCount})</span>
            </button>
          </div>
        </div>

        {/* Row 2: Topic tabs + count summary */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <span className="text-xs font-medium uppercase tracking-widest text-stone-500 shrink-0 mr-1">
              Topic
            </span>
            <div
              role="group"
              aria-label="Filter by topic"
              className="flex flex-wrap items-center gap-1.5"
            >
              {TOPICS.map((topic) => {
                const isActive = selectedTopic === topic;
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => onSelectTopic(topic)}
                    aria-pressed={isActive}
                    className={`px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium rounded-lg border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                      isActive
                        ? 'bg-[#14532D] border-[#14532D] text-white'
                        : 'bg-[#FBF9F5] border-stone-200 text-stone-600 hover:border-stone-300 hover:text-stone-900'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-500 tabular-nums shrink-0">
            <span>
              Showing {visibleCount} of {totalCount} stories
            </span>
            {hasActiveFilters && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1 text-stone-700 hover:text-[#14532D] underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
