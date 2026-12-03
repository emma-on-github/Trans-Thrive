export interface SeasonalMediaAsset {
  url: string;
  alt: string;
}

export interface SeasonalEditionMedia {
  seasonName: 'Winter' | 'Spring' | 'Summer' | 'Autumn';
  spotlight: SeasonalMediaAsset;
}

import aprilPotteryImg from '../assets/images/april_pottery_workshop_1796153294533.jpg';
import augustRooftopImg from '../assets/images/august_rooftop_garden_1796153294372.jpg';
import creativeArtsMentoringImg from '../assets/images/creative_arts_mentoring_1796154038012.jpg';
import februaryMusicLoungeImg from '../assets/images/february_music_lounge_1796153293252.jpg';
import januaryArtGalleryImg from '../assets/images/january_art_gallery_1796153293361.jpg';
import spotlightConservatoryImg from '../assets/images/spotlight_community_joy_1795978389816.jpg';
import springGreenhouseImg from '../assets/images/spring_botanical_studio_1796152911932.jpg';
import summerCourtyardImg from '../assets/images/summer_courtyard_garden_1796152910769.jpg';
import winterHearthImg from '../assets/images/winter_hearth_gathering_1796152911785.jpg';

const SPOTLIGHTS = {
  creativeArtsMentoring: {
    url: creativeArtsMentoringImg,
    alt: 'Sunlit community arts workshop where young adults and mentors paint canvases, sketch, and assemble zines together around a wooden table',
  },
  winterHearth: {
    url: winterHearthImg,
    alt: 'Sunlit winter community bookstore and reading lounge with warm cedar shelves, evergreen sprigs, and friends sharing books over tea',
  },
  artGallery: {
    url: januaryArtGalleryImg,
    alt: 'Quiet sunlit community contemporary art gallery with oak parquet floors and visitors admiring framed abstract landscapes',
  },
  musicLounge: {
    url: februaryMusicLoungeImg,
    alt: 'Warm community vinyl listening lounge with cedar record shelves, brass floor lamp, and an acoustic guitar beside tall windows',
  },
  springGreenhouse: {
    url: springGreenhouseImg,
    alt: 'Bright spring community greenhouse and printmaking workshop with blooming magnolia branches and potted herbs',
  },
  potteryStudio: {
    url: aprilPotteryImg,
    alt: 'Sunlit community ceramics studio lined with handmade stoneware bowls, potter wheels, and daffodils beside garden windows',
  },
  conservatory: {
    url: spotlightConservatoryImg,
    alt: 'Sunlit botanical community conservatory and reading table filled with indoor plants and warm afternoon light',
  },
  summerCourtyard: {
    url: summerCourtyardImg,
    alt: 'Golden hour community garden courtyard table set with wildflowers beneath olive and fig trees',
  },
  rooftopGarden: {
    url: augustRooftopImg,
    alt: 'Warm twilight community rooftop garden terrace with string lights, potted lavender, and friends gathering at dusk',
  },
} as const satisfies Record<string, SeasonalMediaAsset>;

// Distinct monthly schedule for months 0 (Jan) through 11 (Dec) for the Story of the Month hero photo
const MONTHLY_SPOTLIGHT_SCHEDULE: Record<number, SeasonalMediaAsset> = {
  0: SPOTLIGHTS.artGallery,
  1: SPOTLIGHTS.musicLounge,
  2: SPOTLIGHTS.springGreenhouse,
  3: SPOTLIGHTS.potteryStudio,
  4: SPOTLIGHTS.conservatory,
  5: SPOTLIGHTS.summerCourtyard,
  6: SPOTLIGHTS.artGallery,
  7: SPOTLIGHTS.rooftopGarden,
  8: SPOTLIGHTS.potteryStudio,
  9: SPOTLIGHTS.musicLounge,
  10: SPOTLIGHTS.winterHearth,
  11: SPOTLIGHTS.creativeArtsMentoring,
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
  const spotlight = MONTHLY_SPOTLIGHT_SCHEDULE[safeMonth] ?? MONTHLY_SPOTLIGHT_SCHEDULE[11];

  return {
    seasonName,
    spotlight,
  };
}
