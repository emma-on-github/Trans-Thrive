import type { StoryItem } from '../types/feed';

export interface SeasonalMediaAsset {
  url: string;
  alt: string;
  preferredTopic?: StoryItem['topic'];
}

export interface SeasonalEditionMedia {
  seasonName: 'Winter' | 'Spring' | 'Summer' | 'Autumn';
  spotlight: SeasonalMediaAsset;
  featureFallbacks: [SeasonalMediaAsset, SeasonalMediaAsset];
}

const SPOTLIGHTS = {
  creativeArtsMentoring: {
    url: '/src/assets/images/creative_arts_mentoring_1796154038012.jpg',
    alt: 'Sunlit community arts workshop where young adults and mentors paint canvases, sketch, and assemble zines together around a wooden table',
  },
  winterHearth: {
    url: '/src/assets/images/winter_hearth_gathering_1796152911785.jpg',
    alt: 'Sunlit winter community bookstore and reading lounge with warm cedar shelves, evergreen sprigs, and friends sharing books over tea',
  },
  artGallery: {
    url: '/src/assets/images/january_art_gallery_1796153293361.jpg',
    alt: 'Quiet sunlit community contemporary art gallery with oak parquet floors and visitors admiring framed abstract landscapes',
  },
  musicLounge: {
    url: '/src/assets/images/february_music_lounge_1796153293252.jpg',
    alt: 'Warm community vinyl listening lounge with cedar record shelves, brass floor lamp, and an acoustic guitar beside tall windows',
  },
  springGreenhouse: {
    url: '/src/assets/images/spring_botanical_studio_1796152911932.jpg',
    alt: 'Bright spring community greenhouse and printmaking workshop with blooming magnolia branches and potted herbs',
  },
  potteryStudio: {
    url: '/src/assets/images/april_pottery_workshop_1796153294533.jpg',
    alt: 'Sunlit community ceramics studio lined with handmade stoneware bowls, potter wheels, and daffodils beside garden windows',
  },
  conservatory: {
    url: '/src/assets/images/spotlight_community_joy_1795978389816.jpg',
    alt: 'Sunlit botanical community conservatory and reading table filled with indoor plants and warm afternoon light',
  },
  summerCourtyard: {
    url: '/src/assets/images/summer_courtyard_garden_1796152910769.jpg',
    alt: 'Golden hour community garden courtyard table set with wildflowers beneath olive and fig trees',
  },
  rooftopGarden: {
    url: '/src/assets/images/august_rooftop_garden_1796153294372.jpg',
    alt: 'Warm twilight community rooftop garden terrace with string lights, potted lavender, and friends gathering at dusk',
  },
} as const satisfies Record<string, SeasonalMediaAsset>;

const FEATURES = {
  cultureStage: {
    url: '/src/assets/images/editorial_culture_stage_1795978390183.jpg',
    alt: 'Acoustic guitar and sheet music illuminated by warm amber light on an intimate stage',
    preferredTopic: 'Media & Pop Culture',
  },
  wellnessStyle: {
    url: '/src/assets/images/editorial_wellness_style_1795978390125.jpg',
    alt: 'Tailored linen jacket, botanical skincare glass bottles, and brass hand mirror on a sunlit travertine vanity',
    preferredTopic: 'Style, Health & Euphoria',
  },
  craftAtelier: {
    url: '/src/assets/images/editorial_craft_atelier_1796152914399.jpg',
    alt: 'Hand-thrown stoneware ceramics, folded sage linen textiles, brass tailoring shears, and wildflowers on a sunlit workbench',
    preferredTopic: 'Community & Social Wins',
  },
  linenStudio: {
    url: '/src/assets/images/may_linen_studio_1796153295636.jpg',
    alt: 'Tailored sage and cream linen shirts hanging beside a brass tabletop mirror and fresh peonies in a sunlit studio',
    preferredTopic: 'Style, Health & Euphoria',
  },
  bookshopTable: {
    url: '/src/assets/images/october_bookshop_table_1796153294982.jpg',
    alt: 'Stacked clothbound books, brass reading lamp, ceramic teacup, and autumn leaves beside a neighborhood bookshop window',
    preferredTopic: 'Milestones & Visibility',
  },
} as const satisfies Record<string, SeasonalMediaAsset>;

// Distinct monthly schedule for months 0 (Jan) through 11 (Dec) so every month changes cleanly
const MONTHLY_SCHEDULE: Record<
  number,
  {
    spotlight: SeasonalMediaAsset;
    featureFallbacks: [SeasonalMediaAsset, SeasonalMediaAsset];
  }
> = {
  0: {
    spotlight: SPOTLIGHTS.artGallery,
    featureFallbacks: [FEATURES.bookshopTable, FEATURES.wellnessStyle],
  },
  1: {
    spotlight: SPOTLIGHTS.musicLounge,
    featureFallbacks: [FEATURES.cultureStage, FEATURES.craftAtelier],
  },
  2: {
    spotlight: SPOTLIGHTS.springGreenhouse,
    featureFallbacks: [FEATURES.linenStudio, FEATURES.bookshopTable],
  },
  3: {
    spotlight: SPOTLIGHTS.potteryStudio,
    featureFallbacks: [FEATURES.craftAtelier, FEATURES.cultureStage],
  },
  4: {
    spotlight: SPOTLIGHTS.conservatory,
    featureFallbacks: [FEATURES.linenStudio, FEATURES.wellnessStyle],
  },
  5: {
    spotlight: SPOTLIGHTS.summerCourtyard,
    featureFallbacks: [FEATURES.cultureStage, FEATURES.linenStudio],
  },
  6: {
    spotlight: SPOTLIGHTS.artGallery,
    featureFallbacks: [FEATURES.craftAtelier, FEATURES.bookshopTable],
  },
  7: {
    spotlight: SPOTLIGHTS.rooftopGarden,
    featureFallbacks: [FEATURES.wellnessStyle, FEATURES.cultureStage],
  },
  8: {
    spotlight: SPOTLIGHTS.potteryStudio,
    featureFallbacks: [FEATURES.bookshopTable, FEATURES.craftAtelier],
  },
  9: {
    spotlight: SPOTLIGHTS.musicLounge,
    featureFallbacks: [FEATURES.bookshopTable, FEATURES.linenStudio],
  },
  10: {
    spotlight: SPOTLIGHTS.winterHearth,
    featureFallbacks: [FEATURES.cultureStage, FEATURES.wellnessStyle],
  },
  11: {
    spotlight: SPOTLIGHTS.creativeArtsMentoring,
    featureFallbacks: [FEATURES.craftAtelier, FEATURES.linenStudio],
  },
};

export function getSeasonForMonth(monthIndex: number): SeasonalEditionMedia['seasonName'] {
  if (monthIndex === 11 || monthIndex === 0 || monthIndex === 1) return 'Winter';
  if (monthIndex >= 2 && monthIndex <= 4) return 'Spring';
  if (monthIndex >= 5 && monthIndex <= 7) return 'Summer';
  return 'Autumn';
}

export function getSeasonalEditionMedia(monthIndex: number): SeasonalEditionMedia {
  const safeMonth = ((monthIndex % 12) + 12) % 12;
  const seasonName = getSeasonForMonth(safeMonth);
  const entry = MONTHLY_SCHEDULE[safeMonth] ?? MONTHLY_SCHEDULE[11];

  return {
    seasonName,
    spotlight: entry.spotlight,
    featureFallbacks: entry.featureFallbacks,
  };
}
