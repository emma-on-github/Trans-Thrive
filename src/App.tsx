import { Bookmark, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AboutPrivacyModal } from './components/AboutPrivacyModal';
import { EditionBanner } from './components/EditionBanner';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SpotlightCard } from './components/SpotlightCard';
import { StoryCard } from './components/StoryCard';
import type {
  MonthlyFeedResponse,
  PerspectiveFilter,
  StoryItem,
  TopicFilter,
} from './types/feed';
import { getSeasonalEditionMedia } from './utils/seasonalMedia';

export default function App() {
  const [feed, setFeed] = useState<MonthlyFeedResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Strictly temporary page-memory state (Zero UK GDPR storage / cookies / localStorage)
  const [selectedPerspective, setSelectedPerspective] =
    useState<PerspectiveFilter>('All Stories');
  const [selectedTopic, setSelectedTopic] = useState<TopicFilter>('All Topics');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showingSavedOnly, setShowingSavedOnly] = useState<boolean>(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);

  const loadFeed = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    try {
      const now = new Date();
      const monthKey = `${now.getFullYear()}-${now.getMonth() + 1}`;
      const endpoint = forceRefresh
        ? `/api/monthly-feed?m=${monthKey}&refresh=1`
        : `/api/monthly-feed?m=${monthKey}`;
      const response = await fetch(endpoint, {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`Unable to load monthly edition (status ${response.status}).`);
      }
      const data = (await response.json()) as MonthlyFeedResponse;
      setFeed(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Unable to load this month’s edition right now.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadFeed(false);
  }, [loadFeed]);

  const toggleSaveStory = useCallback((storyId: string) => {
    setSavedIds((prev) =>
      prev.includes(storyId) ? prev.filter((id) => id !== storyId) : [...prev, storyId]
    );
  }, []);

  const resetFilters = useCallback(() => {
    setSelectedPerspective('All Stories');
    setSelectedTopic('All Topics');
    setSearchQuery('');
    setShowingSavedOnly(false);
  }, []);

  const handleNavigateHome = useCallback(() => {
    setShowingSavedOnly(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const seasonalMedia = useMemo(() => {
    const parsedDate = feed?.edition.generatedAt
      ? new Date(feed.edition.generatedAt)
      : new Date();
    const monthIndex = Number.isNaN(parsedDate.getTime())
      ? new Date().getMonth()
      : parsedDate.getMonth();
    return getSeasonalEditionMedia(monthIndex);
  }, [feed]);

  const allPool = useMemo(() => {
    if (!feed) return [];
    // When viewing Saved Only, include spotlight if it was saved
    return showingSavedOnly ? [feed.spotlight, ...feed.stories] : feed.stories;
  }, [feed, showingSavedOnly]);

  const filteredStories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allPool.filter((story) => {
      if (showingSavedOnly && !savedIds.includes(story.id)) {
        return false;
      }
      if (
        selectedPerspective !== 'All Stories' &&
        story.perspective !== selectedPerspective
      ) {
        return false;
      }
      if (selectedTopic !== 'All Topics' && story.topic !== selectedTopic) {
        return false;
      }
      if (query.length > 0) {
        const haystack =
          `${story.title} ${story.summary} ${story.sourceName} ${story.topic} ${story.perspective}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [allPool, showingSavedOnly, savedIds, selectedPerspective, selectedTopic, searchQuery]);

  // Assign the 2 lead feature slots using live SFW thumbnails when available, with seasonal curated fallbacks
  const featureAssignments = useMemo(() => {
    const map = new Map<
      string,
      {
        primaryUrl: string;
        primaryAlt: string;
        fallbackUrl: string;
        fallbackAlt: string;
      }
    >();

    if (
      showingSavedOnly ||
      selectedPerspective !== 'All Stories' ||
      selectedTopic !== 'All Topics' ||
      searchQuery.trim().length > 0
    ) {
      return map;
    }

    const usedStoryIds = new Set<string>();
    for (const fallbackAsset of seasonalMedia.featureFallbacks) {
      const match =
        filteredStories.find(
          (s) => Boolean(s.imageUrl) && s.topic === fallbackAsset.preferredTopic && !usedStoryIds.has(s.id)
        ) ??
        filteredStories.find((s) => Boolean(s.imageUrl) && !usedStoryIds.has(s.id)) ??
        filteredStories.find(
          (s) => s.topic === fallbackAsset.preferredTopic && !usedStoryIds.has(s.id)
        ) ??
        filteredStories.find((s) => !usedStoryIds.has(s.id));

      if (match) {
        usedStoryIds.add(match.id);
        map.set(match.id, {
          primaryUrl: match.imageUrl ?? fallbackAsset.url,
          primaryAlt: match.imageUrl ? (match.imageAlt ?? match.title) : fallbackAsset.alt,
          fallbackUrl: fallbackAsset.url,
          fallbackAlt: fallbackAsset.alt,
        });
      }
    }
    return map;
  }, [
    filteredStories,
    seasonalMedia,
    showingSavedOnly,
    selectedPerspective,
    selectedTopic,
    searchQuery,
  ]);

  // Order featured image stories into the leading 2-column feature row when unfiltered
  const { leadFeatures, archiveStories } = useMemo(() => {
    if (featureAssignments.size === 0) {
      return { leadFeatures: [] as StoryItem[], archiveStories: filteredStories };
    }
    const leads = filteredStories.filter((s) => featureAssignments.has(s.id));
    const rest = filteredStories.filter((s) => !featureAssignments.has(s.id));
    return { leadFeatures: leads, archiveStories: rest };
  }, [filteredStories, featureAssignments]);

  const showSpotlight =
    Boolean(feed?.spotlight) &&
    !showingSavedOnly &&
    selectedPerspective === 'All Stories' &&
    selectedTopic === 'All Topics' &&
    searchQuery.trim().length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      <Header
        savedCount={savedIds.length}
        showingSavedOnly={showingSavedOnly}
        onToggleSavedOnly={setShowingSavedOnly}
        onOpenAbout={() => setAboutOpen(true)}
        onNavigateHome={handleNavigateHome}
      />

      <main className="flex-1">
        {loading && !feed && (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
            <div className="space-y-4 max-w-2xl">
              <div className="h-4 w-48 bg-stone-200 rounded animate-pulse" />
              <div className="h-12 w-full bg-stone-200 rounded animate-pulse" />
              <div className="h-5 w-4/5 bg-stone-200 rounded animate-pulse" />
            </div>
            <div className="h-80 w-full bg-[#F4F0E8] border border-stone-200 rounded-xl animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-64 bg-white border border-stone-200 rounded-xl animate-pulse"
                />
              ))}
            </div>
          </div>
        )}

        {errorMessage && !feed && (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <div className="max-w-lg mx-auto bg-white border border-stone-200 rounded-xl p-8 text-center space-y-4">
              <h1 className="font-serif text-2xl font-medium text-stone-900">
                Could not reach this month’s edition
              </h1>
              <p className="text-sm text-stone-600 leading-relaxed">{errorMessage}</p>
              <button
                type="button"
                onClick={() => void loadFeed(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          </div>
        )}

        {feed && (
          <>
            <EditionBanner
              edition={feed.edition}
              isRefreshing={isRefreshing}
              onRefresh={() => void loadFeed(true)}
              onOpenAbout={() => setAboutOpen(true)}
            />

            {showSpotlight && (
              <SpotlightCard
                story={feed.spotlight}
                isSaved={savedIds.includes(feed.spotlight.id)}
                imageUrl={feed.spotlight.imageUrl ?? seasonalMedia.spotlight.url}
                imageAlt={
                  feed.spotlight.imageUrl
                    ? (feed.spotlight.imageAlt ?? feed.spotlight.title)
                    : seasonalMedia.spotlight.alt
                }
                fallbackImageUrl={seasonalMedia.spotlight.url}
                fallbackImageAlt={seasonalMedia.spotlight.alt}
                onToggleSave={toggleSaveStory}
              />
            )}

            <FilterBar
              selectedPerspective={selectedPerspective}
              selectedTopic={selectedTopic}
              searchQuery={searchQuery}
              showingSavedOnly={showingSavedOnly}
              savedCount={savedIds.length}
              visibleCount={filteredStories.length}
              totalCount={allPool.length}
              onSelectPerspective={setSelectedPerspective}
              onSelectTopic={setSelectedTopic}
              onSearchChange={setSearchQuery}
              onToggleSavedOnly={setShowingSavedOnly}
              onResetFilters={resetFilters}
            />

            <section
              aria-label="Monthly story feed"
              className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-8"
            >
              {filteredStories.length === 0 ? (
                <div className="bg-white border border-stone-200 rounded-xl p-10 sm:p-14 text-center max-w-2xl mx-auto my-6">
                  {showingSavedOnly ? (
                    <>
                      <Bookmark
                        className="w-7 h-7 text-stone-400 mx-auto mb-3"
                        aria-hidden="true"
                      />
                      <h2 className="font-serif text-2xl font-medium text-stone-900">
                        Your session reading list is empty
                      </h2>
                      <p className="mt-2 text-sm sm:text-base text-stone-600 leading-relaxed">
                        Select <strong>Save to Reading List</strong> on any story to collect
                        highlights for this visit. Bookmarks stay strictly in temporary page
                        memory and vanish when you leave.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowingSavedOnly(false)}
                        className="mt-6 px-4 py-2.5 min-h-[40px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Browse This Month’s Stories
                      </button>
                    </>
                  ) : (
                    <>
                      <h2 className="font-serif text-2xl font-medium text-stone-900">
                        No stories match that combination yet
                      </h2>
                      <p className="mt-2 text-sm sm:text-base text-stone-600 leading-relaxed">
                        Try clearing one of your active perspective or topic filters to
                        explore all uplifting stories from this month’s edition.
                      </p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-6 px-4 py-2.5 min-h-[40px] bg-[#14532D] hover:bg-[#0F3F22] text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Show All Stories
                      </button>
                    </>
                  )}
                </div>
              ) : (
                <div className="space-y-8">
                  {leadFeatures.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {leadFeatures.map((story) => {
                        const featureImg = featureAssignments.get(story.id);
                        return (
                          <StoryCard
                            key={story.id}
                            story={story}
                            isSaved={savedIds.includes(story.id)}
                            featuredImageUrl={featureImg?.primaryUrl}
                            featuredImageAlt={featureImg?.primaryAlt}
                            fallbackImageUrl={featureImg?.fallbackUrl}
                            fallbackImageAlt={featureImg?.fallbackAlt}
                            onToggleSave={toggleSaveStory}
                          />
                        );
                      })}
                    </div>
                  )}

                  {archiveStories.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {archiveStories.map((story) => (
                        <StoryCard
                          key={story.id}
                          story={story}
                          isSaved={savedIds.includes(story.id)}
                          onToggleSave={toggleSaveStory}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer onOpenAbout={() => setAboutOpen(true)} />

      <AboutPrivacyModal
        isOpen={aboutOpen}
        edition={feed?.edition ?? null}
        onClose={() => setAboutOpen(false)}
      />
    </div>
  );
}
