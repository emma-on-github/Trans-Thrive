interface HeaderProps {
  savedCount: number;
  showingSavedOnly: boolean;
  onToggleSavedOnly: (showSaved: boolean) => void;
  onOpenAbout: () => void;
  onNavigateHome: () => void;
}

export function Header({
  savedCount,
  showingSavedOnly,
  onToggleSavedOnly,
  onOpenAbout,
  onNavigateHome,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Larger Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateHome();
          }}
          className="font-serif text-3xl sm:text-[2.45rem] font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
        >
          Trans Thrive
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-base font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={onNavigateHome}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D] ${
              !showingSavedOnly
                ? 'border-[#14532D] text-stone-900'
                : 'border-transparent hover:text-stone-900 hover:border-stone-300'
            }`}
          >
            This Month
          </button>
          <a
            href="#stories-section"
            onClick={() => onToggleSavedOnly(false)}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-stone-900 hover:border-stone-300 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
          >
            Browse Stories
          </a>
          <button
            type="button"
            onClick={() => onToggleSavedOnly(!showingSavedOnly)}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-150 tabular-nums cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D] ${
              showingSavedOnly
                ? 'border-[#14532D] text-stone-900'
                : 'border-transparent hover:text-stone-900 hover:border-stone-300'
            }`}
          >
            Reading List ({savedCount})
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAbout}
            className="px-4 py-2 min-h-[40px] text-sm sm:text-base font-medium text-white bg-[#14532D] hover:bg-[#0F3F22] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            About &amp; Privacy
          </button>
        </div>
      </div>
    </header>
  );
}
