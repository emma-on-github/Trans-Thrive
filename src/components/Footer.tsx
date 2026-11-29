interface FooterProps {
  onOpenAbout: () => void;
}

export function Footer({ onOpenAbout }: FooterProps) {
  return (
    <footer className="border-t border-stone-200 bg-[#FBF9F5] mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-stone-600">
        <p className="font-medium text-stone-700">Created by Emma Hicks</p>

        <div className="flex items-center gap-6 text-xs sm:text-sm">
          <button
            type="button"
            onClick={onOpenAbout}
            className="hover:text-stone-900 underline decoration-stone-300 underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
          >
            About &amp; Privacy
          </button>
        </div>
      </div>
    </footer>
  );
}
