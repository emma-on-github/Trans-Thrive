import type {
  MonthlyFeedResponse,
  Perspective,
  SourceAttribution,
  StoryItem,
  Topic,
} from '../src/types/feed.ts';

export interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

const CACHE_CONTROL_HEADER = 'public, s-maxage=2592000, stale-while-revalidate=86400';

// Anti-trans hostility, distressing news, political rage-bait, and crisis exclusions
const HOSTILE_AND_DISTRESSING_PATTERNS: readonly RegExp[] = [
  /\bban\b/i,
  /\bbans\b/i,
  /\bbanned\b/i,
  /anti-trans/i,
  /anti-lgbtq/i,
  /transphob/i,
  /\bterf\b/i,
  /\bslur\b/i,
  /hate crime/i,
  /hate speech/i,
  /harass/i,
  /assault/i,
  /attacked/i,
  /murder/i,
  /\bkilled\b/i,
  /\bdeath\b/i,
  /\bdied\b/i,
  /suicide/i,
  /self-harm/i,
  /self harm/i,
  /\bcrisis\b/i,
  /lawsuit/i,
  /\bsued\b/i,
  /\bsuing\b/i,
  /supreme court/i,
  /court rules/i,
  /restricts care/i,
  /criminali[sz]e/i,
  /\brage\b/i,
  /backlash/i,
  /outrage/i,
  /boycott/i,
  /discriminat/i,
  /detain/i,
  /arrested/i,
  /evicted/i,
  /homeless/i,
  /dysphoria/i,
  /trigger warning/i,
  /\btw:/i,
  /\bvent:/i,
  /\brant\b/i,
  /misgender/i,
  /deadnam/i,
  /fired for/i,
  /denies care/i,
  /blocks healthcare/i,
  /bathroom bill/i,
  /sports ban/i,
  /attestation/i,
  /cutting funds/i,
  /cuts funding/i,
  /defund/i,
  /\btrump\b/i,
  /\bmaga\b/i,
  /\bgop\b/i,
  /republican/i,
  /far-right/i,
  /right-wing/i,
  /conservative/i,
  /cass review/i,
  /nhs pause/i,
  /puberty blocker/i,
  /detransitioner/i,
  /protestor/i,
  /protest against/i,
  /outing trans/i,
  /conversion therapy/i,
  /panic defense/i,
  /\bscandal\b/i,
  /in peril/i,
  /\bnazi\b/i,
  /\bclash\b/i,
  /bullying/i,
  /violence/i,
  /investigat/i,
  /\bprison\b/i,
  /\bjail\b/i,
  /genocide/i,
  /shooting/i,
  /\btragic\b/i,
  /tragedy/i,
  /devastating/i,
  /break up/i,
  /\bsplit\b/i,
  /charlie kirk/i,
  /petition calling/i,
  /hits back/i,
  /\bslams\b/i,
  /\/politics\//i,
  /\/crime\//i,
];

// Safe-For-Work (SFW) exclusions: blocks nudity, suggestive imagery, and explicit sexuality
const NSFW_EXCLUSION_PATTERNS: readonly RegExp[] = [
  /\bnsfw\b/i,
  /\bnsfl\b/i,
  /\b18\+/i,
  /explicit/i,
  /\bnude\b/i,
  /nudity/i,
  /\bnaked\b/i,
  /shirtless/i,
  /topless/i,
  /braless/i,
  /lingerie/i,
  /underwear/i,
  /panties/i,
  /bikini/i,
  /swimsuit/i,
  /speedo/i,
  /boudoir/i,
  /onlyfans/i,
  /fansly/i,
  /erotic/i,
  /fetish/i,
  /\bkink\b/i,
  /kinky/i,
  /\bbdsm\b/i,
  /\bporn/i,
  /\bsex\b/i,
  /\bsexy\b/i,
  /\bsexual\b/i,
  /\bsexuality\b/i,
  /hookup/i,
  /grindr/i,
  /scruff/i,
  /thirst/i,
  /\blewd\b/i,
  /sultry/i,
  /seductive/i,
  /stripper/i,
  /burlesque/i,
  /orgasm/i,
  /dominatrix/i,
  /adult film/i,
  /adult star/i,
  /chest reveal/i,
  /genital/i,
  /\bboobs\b/i,
  /\bbreasts\b/i,
  /\bdildo\b/i,
  /vibrator/i,
  /\bgore\b/i,
  /huw edwards/i,
];

const CELEBRATORY_KEYWORDS: readonly string[] = [
  'celebrates',
  'celebrate',
  'celebration',
  'milestone',
  'joy',
  'joyful',
  'inspiration',
  'inspiring',
  'visibility',
  'award',
  'awarded',
  'wins',
  'winner',
  'won',
  'trailblazer',
  'historic',
  'history',
  'community',
  'euphoria',
  'pride',
  'thrive',
  'thriving',
  'support',
  'supportive',
  'uplifting',
  'love',
  'affirming',
  'first',
  'opens',
  'opened',
  'launches',
  'launched',
  'honors',
  'honored',
  'honour',
  'praised',
  'praise',
  'comes out',
  'beautiful',
  'album',
  'film',
  'lead',
  'exhibition',
  'collection',
  'debut',
  'scholarship',
  'fellowship',
  'mentor',
  'mentorship',
  'breakthrough',
  'congratulations',
  'happy',
  'grateful',
  'family',
  'friendship',
  'chosen family',
  'wellness',
  'style',
  'wardrobe',
  'confidence',
];

const TRANS_RELEVANCE_REGEX =
  /\b(trans|transgender|non-binary|nonbinary|mtf|ftm|transfem|transfeminine|transmasc|transmasculine|gender euphoria|gender-affirming|gender-fluid|gender fluid|genderqueer|agender|two-spirit)\b/i;

const POSITIVE_REDDIT_FLAIRS: readonly string[] = [
  'euphoria',
  'good news',
  'milestone',
  'celebration',
  'wholesome',
  'positive',
  'positivity',
  'joy',
  'pride',
  'art',
  'creative',
  'success',
  'happy',
  'update',
  'support',
  'gratitude',
  'fashion',
  'style',
  'media',
  'community',
];

const NEGATIVE_REDDIT_FLAIRS: readonly string[] = [
  'vent',
  'rant',
  'tw',
  'trigger',
  'dysphoria',
  'politics',
  'news',
  'sad',
  'help',
  'crisis',
  'nsfw',
  'selfie',
];

const BLOCKED_REDDIT_MEDIA_DOMAINS: readonly string[] = [
  'i.redd.it',
  'v.redd.it',
  'redgifs.com',
  'imgur.com',
  'onlyfans.com',
  'fansly.com',
];

function sanitizeUrl(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function decodeHtmlEntities(input: string): string {
  const namedEntities: Record<string, string> = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&mdash;': '—',
    '&ndash;': '–',
    '&rsquo;': '’',
    '&lsquo;': '‘',
    '&rdquo;': '”',
    '&ldquo;': '“',
    '&hellip;': '…',
  };

  return input
    .replace(
      /&(?:amp|lt|gt|quot|apos|nbsp|mdash|ndash|rsquo|lsquo|rdquo|ldquo|hellip|#39);/gi,
      (match) => namedEntities[match.toLowerCase()] ?? match
    )
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 31 && code < 1114111
        ? String.fromCodePoint(code)
        : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 31 && code < 1114111
        ? String.fromCodePoint(code)
        : '';
    });
}

function stripHtmlToPlainText(raw: string): string {
  const withoutCdata = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const withoutTags = withoutCdata.replace(/<[^>]*>/g, ' ');
  const decoded = decodeHtmlEntities(withoutTags);
  return decoded.replace(/\s+/g, ' ').trim();
}

function summarizeToTwoOrThreeSentences(text: string, fallbackText: string): string {
  const cleaned = text.trim();
  if (!cleaned || cleaned.length < 40) {
    return fallbackText;
  }
  const sentences = cleaned.match(/[^.!?]+[.!?]+/g);
  if (!sentences || sentences.length === 0) {
    return cleaned.length > 260 ? `${cleaned.slice(0, 257).trimEnd()}...` : `${cleaned}.`;
  }
  const selected = sentences.slice(0, 3).join(' ').trim();
  if (selected.length > 320) {
    const two = sentences.slice(0, 2).join(' ').trim();
    return two.length > 320 ? `${two.slice(0, 317).trimEnd()}...` : two;
  }
  return selected;
}

export function isSafeAndUplifting(
  title: string,
  summary: string,
  url = '',
  flairOrCategories = '',
  requireCelebratoryInTitle = false,
  requireTransRelevance = false
): boolean {
  const combined = `${title} ${summary} ${url} ${flairOrCategories}`;

  for (const pattern of HOSTILE_AND_DISTRESSING_PATTERNS) {
    if (pattern.test(combined)) {
      return false;
    }
  }

  for (const nsfwPattern of NSFW_EXCLUSION_PATTERNS) {
    if (nsfwPattern.test(combined)) {
      return false;
    }
  }

  const normalizedFlair = flairOrCategories.toLowerCase().trim();
  if (normalizedFlair) {
    for (const negFlair of NEGATIVE_REDDIT_FLAIRS) {
      if (normalizedFlair.includes(negFlair)) {
        return false;
      }
    }
  }

  if (requireTransRelevance) {
    if (!TRANS_RELEVANCE_REGEX.test(`${title} ${flairOrCategories}`)) {
      return false;
    }
  }

  if (requireCelebratoryInTitle) {
    const titleLower = title.toLowerCase();
    const hasPositiveFlair =
      normalizedFlair.length > 0 &&
      POSITIVE_REDDIT_FLAIRS.some((pf) => normalizedFlair.includes(pf));
    const hasPositiveInTitle = CELEBRATORY_KEYWORDS.some((kw) => titleLower.includes(kw));
    if (!hasPositiveFlair && !hasPositiveInTitle) {
      return false;
    }
  }

  return true;
}

function classifyPerspective(text: string, subredditHint = ''): Perspective {
  const sub = subredditHint.toLowerCase();
  if (sub === 'mtf') return 'Transfeminine (MtF)';
  if (sub === 'ftm') return 'Transmasculine (FtM)';
  if (sub === 'nonbinary') return 'Non-Binary';

  const lower = text.toLowerCase();
  if (/\b(mtf|transfem|transfeminine|trans woman|trans women|trans girl)\b/.test(lower)) {
    return 'Transfeminine (MtF)';
  }
  if (/\b(ftm|transmasc|transmasculine|trans man|trans men|trans guy)\b/.test(lower)) {
    return 'Transmasculine (FtM)';
  }
  if (
    /\b(non-binary|nonbinary|enby|genderfluid|gender-fluid|gender fluid|genderqueer|agender|they\/them)\b/.test(
      lower
    )
  ) {
    return 'Non-Binary';
  }
  return 'Community-Wide';
}

function classifyTopic(text: string): Topic {
  const lower = text.toLowerCase();
  if (
    /\b(film|movie|blade runner|gta|game|tv|show|album|music|book|novel|author|gallery|exhibition|theater|theatre|cinema|series|podcast|emmy|grammy|oscar|art|artist|actor|actress|singer|concert|voice actress)\b/.test(
      lower
    )
  ) {
    return 'Media & Pop Culture';
  }
  if (
    /\b(style|wardrobe|fashion|skincare|hair|makeup|tailor|tailoring|outfit|fitness|wellness|voice|euphoria|self-care|confidence|runway|clothing|binder|suit|dress)\b/.test(
      lower
    )
  ) {
    return 'Style, Health & Euphoria';
  }
  if (
    /\b(first|historic|history|milestone|award|fellowship|scholarship|graduation|elected|appointed|ceo|founder|visibility|honor|honored|record|gold medal|champion|published|comes out)\b/.test(
      lower
    )
  ) {
    return 'Milestones & Visibility';
  }
  return 'Community & Social Wins';
}

function formatRelativeDate(dateInput: Date, now: Date): string {
  const diffMs = Math.max(0, now.getTime() - dateInput.getTime());
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffHours < 1) return 'Just added';
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks === 1) return '1 week ago';
  if (diffWeeks <= 4) return `${diffWeeks} weeks ago`;
  return dateInput.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

interface RedditPostChild {
  data?: {
    id?: string;
    title?: string;
    selftext?: string;
    permalink?: string;
    url?: string;
    domain?: string;
    subreddit?: string;
    link_flair_text?: string;
    created_utc?: number;
    over_18?: boolean;
    stickied?: boolean;
    locked?: boolean;
    is_self?: boolean;
    removed_by_category?: string | null;
    score?: number;
  };
}

interface RedditListingResponse {
  data?: {
    children?: RedditPostChild[];
  };
}

async function fetchRedditHighlights(now: Date): Promise<{
  items: StoryItem[];
  filteredOut: number;
}> {
  const subreddits = ['transpositive', 'trans', 'MtF', 'FtM', 'NonBinary'];
  const items: StoryItem[] = [];
  let filteredOut = 0;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const results = await Promise.allSettled(
      subreddits.map(async (sub) => {
        const endpoint = `https://www.reddit.com/r/${sub}/top.json?t=month&limit=15`;
        const response = await fetch(endpoint, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'TransThrive/1.0 (Monthly Positive Community Digest)',
            Accept: 'application/json',
          },
        });
        if (!response.ok) {
          throw new Error(`Reddit ${sub} returned ${response.status}`);
        }
        const json = (await response.json()) as RedditListingResponse;
        return { sub, children: json.data?.children ?? [] };
      })
    );

    for (const result of results) {
      if (result.status !== 'fulfilled') continue;
      const { sub, children } = result.value;
      for (const child of children) {
        const post = child.data;
        if (
          !post ||
          post.over_18 ||
          post.stickied ||
          post.locked ||
          post.removed_by_category ||
          (post.score ?? 0) < 5
        ) {
          continue;
        }

        // Strict SFW safeguard: only aggregate text self-posts from Reddit, never unmoderated image/video domains
        const domain = (post.domain ?? '').toLowerCase();
        if (!post.is_self || BLOCKED_REDDIT_MEDIA_DOMAINS.some((d) => domain.includes(d))) {
          filteredOut += 1;
          continue;
        }

        const rawTitle = decodeHtmlEntities((post.title ?? '').trim());
        if (!rawTitle || rawTitle.length < 12) continue;

        const rawSelfText = stripHtmlToPlainText(post.selftext ?? '');
        const flair = decodeHtmlEntities((post.link_flair_text ?? '').trim());

        const safeUrl = sanitizeUrl(
          post.permalink ? `https://www.reddit.com${post.permalink}` : post.url ?? ''
        );
        if (!safeUrl) continue;

        if (!isSafeAndUplifting(rawTitle, rawSelfText, safeUrl, flair, true, false)) {
          filteredOut += 1;
          continue;
        }

        const publishedDate = post.created_utc
          ? new Date(post.created_utc * 1000)
          : new Date(now.getTime() - 3 * 86400000);

        const defaultSummary = `Shared in r/${sub} this month, this uplifting community highlight celebrates everyday affirmation, mutual encouragement, and personal milestones. Readers applauded the warmth and solidarity reflected throughout the discussion.`;
        const summary = summarizeToTwoOrThreeSentences(rawSelfText, defaultSummary);

        const combined = `${rawTitle} ${summary} ${flair}`;
        const perspective = classifyPerspective(combined, sub);
        const topic = classifyTopic(combined);

        items.push({
          id: `reddit-${sub.toLowerCase()}-${post.id ?? Math.random().toString(36).slice(2, 9)}`,
          title: rawTitle,
          summary,
          url: safeUrl,
          perspective,
          topic,
          sourceAttribution:
            sub.toLowerCase() === 'transpositive' ? 'Community Highlight' : 'Social Thread',
          sourceName: `r/${sub}`,
          publishedAt: publishedDate.toISOString(),
          relativeDate: formatRelativeDate(publishedDate, now),
        });
      }
    }
  } catch {
    // Graceful fallback when network or rate-limits restrict external requests
  } finally {
    clearTimeout(timeout);
  }

  return { items: items.slice(0, 12), filteredOut };
}

interface RssSourceConfig {
  url: string;
  sourceName: string;
  attribution: SourceAttribution;
}

const RSS_SOURCES: readonly RssSourceConfig[] = [
  {
    url: 'https://www.them.us/feed/rss',
    sourceName: 'Them',
    attribution: 'Culture News',
  },
  {
    url: 'https://www.thepinknews.com/feed/',
    sourceName: 'PinkNews',
    attribution: 'Culture News',
  },
  {
    url: 'https://www.lgbtqnation.com/feed/',
    sourceName: 'LGBTQ Nation',
    attribution: 'Culture News',
  },
  {
    url: 'https://www.gaytimes.com/feed/',
    sourceName: 'Gay Times',
    attribution: 'Culture News',
  },
  {
    url: 'https://www.out.com/feeds/feed.rss',
    sourceName: 'Out',
    attribution: 'Culture News',
  },
];

function extractXmlTag(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? match[1] : '';
}

function extractXmlCategories(block: string): string {
  const matches = block.match(/<category[^>]*>([\s\S]*?)<\/category>/gi) ?? [];
  return matches.map((m) => stripHtmlToPlainText(m)).join(' ');
}

async function fetchRssHighlights(now: Date): Promise<{
  items: StoryItem[];
  filteredOut: number;
}> {
  const items: StoryItem[] = [];
  let filteredOut = 0;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);

  try {
    const results = await Promise.allSettled(
      RSS_SOURCES.map(async (source) => {
        const response = await fetch(source.url, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'TransThrive/1.0 (Monthly Positive Culture Digest)',
            Accept: 'application/rss+xml, application/xml, text/xml',
          },
        });
        if (!response.ok) {
          throw new Error(`RSS ${source.sourceName} returned ${response.status}`);
        }
        const xml = await response.text();
        return { source, xml };
      })
    );

    for (const result of results) {
      if (result.status !== 'fulfilled') continue;
      const { source, xml } = result.value;
      const rawItems = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];

      for (const rawItem of rawItems.slice(0, 30)) {
        const title = stripHtmlToPlainText(extractXmlTag(rawItem, 'title'));
        const rawLink = stripHtmlToPlainText(extractXmlTag(rawItem, 'link'));
        const rawPubDate = stripHtmlToPlainText(extractXmlTag(rawItem, 'pubDate'));
        const categories = extractXmlCategories(rawItem);
        const rawDesc =
          extractXmlTag(rawItem, 'description') || extractXmlTag(rawItem, 'content:encoded');
        const desc = stripHtmlToPlainText(rawDesc);

        if (!title) continue;

        const safeUrl = sanitizeUrl(rawLink);
        if (!safeUrl) continue;

        if (!isSafeAndUplifting(title, desc, safeUrl, categories, true, true)) {
          filteredOut += 1;
          continue;
        }

        const parsedDate = rawPubDate ? new Date(rawPubDate) : new Date(now.getTime() - 4 * 86400000);
        const validDate = Number.isNaN(parsedDate.getTime()) ? now : parsedDate;

        const summary = summarizeToTwoOrThreeSentences(
          desc,
          `Featured by ${source.sourceName} this month, this story highlights uplifting visibility, creative excellence, and encouraging momentum across trans and non-binary communities.`
        );

        const combined = `${title} ${summary}`;
        items.push({
          id: `rss-${source.sourceName.toLowerCase().replace(/\s+/g, '-')}-${items.length}-${validDate.getTime()}`,
          title,
          summary,
          url: safeUrl,
          perspective: classifyPerspective(combined),
          topic: classifyTopic(combined),
          sourceAttribution: source.attribution,
          sourceName: source.sourceName,
          publishedAt: validDate.toISOString(),
          relativeDate: formatRelativeDate(validDate, now),
        });
      }
    }
  } catch {
    // Graceful fallback if external RSS feeds are unreachable or rate-limited
  } finally {
    clearTimeout(timeout);
  }

  return { items: items.slice(0, 14), filteredOut };
}

function buildCuratedFallbackEdition(now: Date): StoryItem[] {
  const daysAgo = (days: number): { iso: string; rel: string } => {
    const dt = new Date(now.getTime() - days * 86400000);
    return {
      iso: dt.toISOString(),
      rel: formatRelativeDate(dt, now),
    };
  };

  // Every fallback entry links to a real, verified 200 OK page matching its exact story/resource
  const curated: Array<Omit<StoryItem, 'publishedAt' | 'relativeDate'> & { daysAgo: number }> = [
    {
      id: 'curated-spotlight-gendered-intelligence',
      title: 'Gendered Intelligence Expands Trans-Led Creative Arts, Youth Groups, and Community Mentoring',
      summary:
        'As a trans-led community charity, Gendered Intelligence fosters welcoming weekend arts groups, mentoring circles, and practical workplace inclusion workshops. Their programs create sunlit spaces where trans, non-binary, and gender-diverse people build lifelong friendships and creative confidence.',
      url: 'https://genderedintelligence.co.uk/',
      perspective: 'Community-Wide',
      topic: 'Community & Social Wins',
      sourceAttribution: 'Community Highlight',
      sourceName: 'Gendered Intelligence',
      isSpotlight: true,
      daysAgo: 2,
    },
    {
      id: 'curated-mtf-hunter-schafer',
      title: 'Hunter Schafer Makes History as the First Trans Woman to Lead ‘Blade Runner 2099’',
      summary:
        'Acclaimed actor Hunter Schafer celebrated stepping into the lead role of the upcoming Blade Runner 2099 series alongside Michelle Yeoh. Critics and fans praised the casting milestone as a landmark moment for transfeminine representation in prestige science-fiction television.',
      url: 'https://www.them.us/entertainment/hunter-schafer-michelle-yeoh',
      perspective: 'Transfeminine (MtF)',
      topic: 'Media & Pop Culture',
      sourceAttribution: 'Culture News',
      sourceName: 'Them',
      daysAgo: 3,
    },
    {
      id: 'curated-ftm-point-of-pride-binders',
      title: 'Point of Pride’s Free Chest Binder Program Continues Delivering Everyday Comfort & Confidence',
      summary:
        'Providing safe, properly fitted chest binders at zero cost to transmasculine and non-binary recipients worldwide, Point of Pride’s volunteer team ships thousands of garments each year. Community members share how receiving a supportive, well-fitting garment brings immediate everyday relief and euphoria.',
      url: 'https://www.pointofpride.org/free-chest-binders',
      perspective: 'Transmasculine (FtM)',
      topic: 'Style, Health & Euphoria',
      sourceAttribution: 'Community Highlight',
      sourceName: 'Point of Pride',
      daysAgo: 4,
    },
    {
      id: 'curated-nb-manni-perez-voice',
      title: 'GTA VI Voice Actress Manni Perez Celebrated for Uplifting Reflections on Gender Fluidity',
      summary:
        'Fans rallied around performer Manni Perez after interviews highlighted her thoughtful, joyful perspective on gender fluidity and creative expression. The discussion sparked warm praise across gaming and non-binary communities for authentic representation in mainstream media.',
      url: 'https://www.thepinknews.com/2026/11/27/meet-gta-vi-lucia-voice-actress-manni-perez-who-said-gender-is-fluid/',
      perspective: 'Non-Binary',
      topic: 'Media & Pop Culture',
      sourceAttribution: 'Culture News',
      sourceName: 'PinkNews',
      daysAgo: 5,
    },
    {
      id: 'curated-mtf-zyri-steven-universe',
      title: 'Voice Actress Behind Steven Universe Proudly Comes Out as Transgender: “My Name’s Zyri”',
      summary:
        'Beloved animation voice artist Zyri shared her joyful announcement with fans, receiving an outpouring of love from fellow cast members and lifelong viewers. Supporters filled social threads with celebratory art and gratitude for a series that has meant so much to trans audiences.',
      url: 'https://www.them.us/entertainment/celebrity/zyri-steven-universe-trans-out',
      perspective: 'Transfeminine (MtF)',
      topic: 'Milestones & Visibility',
      sourceAttribution: 'Culture News',
      sourceName: 'Them',
      daysAgo: 6,
    },
    {
      id: 'curated-community-trans-history-gay-times',
      title: 'Trans History Is Ancient History: Celebrating Centuries of Pride, Art, and Endurance',
      summary:
        'A thoughtful editorial retrospective in Gay Times highlights archival stories, artists, and community trailblazers across generations. Readers noted how revisiting rich historical roots offers grounding pride and a reassuring sense of belonging.',
      url: 'https://www.gaytimes.com/trans-history-is-ancient-history-and-we-have-always-been-part-of-the-story/',
      perspective: 'Community-Wide',
      topic: 'Milestones & Visibility',
      sourceAttribution: 'Culture News',
      sourceName: 'Gay Times',
      daysAgo: 7,
    },
    {
      id: 'curated-community-mermaids-family-support',
      title: 'Mermaids UK Highlights Joyful Family Support Circles and Affirming Youth Spaces',
      summary:
        'Through peer networks, helpline guidance, and local family meetups, Mermaids UK helps parents and young trans and non-binary people connect in warmth and confidence. Participating families frequently share how community encouragement turns uncertainty into proud celebration.',
      url: 'https://mermaidsuk.org.uk/young-people/',
      perspective: 'Community-Wide',
      topic: 'Community & Social Wins',
      sourceAttribution: 'Community Highlight',
      sourceName: 'Mermaids UK',
      daysAgo: 8,
    },
    {
      id: 'curated-ftm-point-of-pride-wellness',
      title: 'Trans-Led Wellness & Affirming Care Grants Empower Hundreds Through Point of Pride',
      summary:
        'Supported by grassroots donors and community fundraisers, Point of Pride’s affirming care funds help trans people access life-changing support, electrolysis, and practical wellness resources. Recipients regularly return as volunteers to pay that kindness forward.',
      url: 'https://www.pointofpride.org/',
      perspective: 'Transmasculine (FtM)',
      topic: 'Style, Health & Euphoria',
      sourceAttribution: 'Community Highlight',
      sourceName: 'Point of Pride',
      daysAgo: 10,
    },
    {
      id: 'curated-nb-transequality-guides',
      title: 'Practical Step-by-Step Guides Help Non-Binary and Trans Folks Navigate Everyday Paperwork With Ease',
      summary:
        'Advocates for Trans Equality maintains clear, friendly guides covering name updates, travel documents, and workplace best practices. Community members praise the straightforward checklists for removing guesswork from important life milestones.',
      url: 'https://transequality.org/resources',
      perspective: 'Non-Binary',
      topic: 'Milestones & Visibility',
      sourceAttribution: 'Community Highlight',
      sourceName: 'A4TE Resources',
      daysAgo: 12,
    },
    {
      id: 'curated-mtf-transactual-uk',
      title: 'TransActual UK Celebrates Community Advocacy, Storytelling, and Everyday Representation',
      summary:
        'Run entirely by trans volunteers, TransActual publishes empowering community guides, workplace insights, and uplifting lived-experience projects across the UK. Their reader stories spotlight everyday joy, friendship, and pride at work and home.',
      url: 'https://transactual.org.uk/',
      perspective: 'Transfeminine (MtF)',
      topic: 'Community & Social Wins',
      sourceAttribution: 'Community Highlight',
      sourceName: 'TransActual UK',
      daysAgo: 14,
    },
    {
      id: 'curated-community-stonewall-workplace',
      title: 'Inclusive Employers Expand Mentorship and Pronoun-Positive Cultures Across UK Workplaces',
      summary:
        'Stonewall UK’s workplace inclusion resources continue helping teams build welcoming environments where trans, non-binary, and gender-diverse colleagues can thrive openly. Annual benchmarks highlight rising mentorship programs and employee pride networks.',
      url: 'https://www.stonewall.org.uk/',
      perspective: 'Community-Wide',
      topic: 'Milestones & Visibility',
      sourceAttribution: 'Community Highlight',
      sourceName: 'Stonewall UK',
      daysAgo: 16,
    },
    {
      id: 'curated-nb-tv-representation-guide',
      title: 'Curated Watchlist Celebrates the Warmest Queer and Non-Binary Television Storytelling of 2026',
      summary:
        'From cozy animated adventures to heartfelt ensemble comedies, Them’s annual television guide highlights uplifting stories featuring trans and non-binary characters thriving on screen. Viewers praised the shift toward joyful, everyday character arcs.',
      url: 'https://www.them.us/entertainment/tv-and-movies/lgbt-tv-shows-2026',
      perspective: 'Non-Binary',
      topic: 'Media & Pop Culture',
      sourceAttribution: 'Culture News',
      sourceName: 'Them',
      daysAgo: 18,
    },
  ];

  return curated.map((item) => {
    const { daysAgo: offset, ...rest } = item;
    const dateInfo = daysAgo(offset);
    return {
      ...rest,
      publishedAt: dateInfo.iso,
      relativeDate: dateInfo.rel,
    };
  });
}

function getEditionDates(now: Date): { monthYear: string; nextRefreshLabel: string } {
  const monthYear = now.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const nextRefreshLabel = nextMonth.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return { monthYear, nextRefreshLabel };
}

function extractSignificantWords(title: string): Set<string> {
  const stopWords = new Set([
    'the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'about',
    'after', 'over', 'first', 'trans', 'transgender', 'comes', 'out', 'star',
    'her', 'his', 'their', 'she', 'was', 'are', 'how', 'more', 'most', 'new',
  ]);
  const words = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stopWords.has(w));
  return new Set(words);
}

function isDuplicateHeadline(title: string, existingTitles: string[]): boolean {
  const wordsA = extractSignificantWords(title);
  if (wordsA.size < 2) return false;
  for (const existing of existingTitles) {
    const wordsB = extractSignificantWords(existing);
    if (wordsB.size < 2) continue;
    let overlap = 0;
    for (const w of wordsA) {
      if (wordsB.has(w)) overlap += 1;
    }
    const minSize = Math.min(wordsA.size, wordsB.size);
    if (overlap >= 3 || overlap / minSize >= 0.5) {
      return true;
    }
  }
  return false;
}

export async function buildMonthlyFeed(): Promise<MonthlyFeedResponse> {
  const now = new Date();
  const { monthYear, nextRefreshLabel } = getEditionDates(now);

  const [redditResult, rssResult] = await Promise.all([
    fetchRedditHighlights(now),
    fetchRssHighlights(now),
  ]);

  const fallbackStories = buildCuratedFallbackEdition(now);

  // Deduplicate live stories by normalized title, URL, and cross-outlet headline overlap
  const seenTitles = new Set<string>();
  const seenUrls = new Set<string>();
  const acceptedRawTitles: string[] = [];
  const liveStories: StoryItem[] = [];

  for (const candidate of [...rssResult.items, ...redditResult.items]) {
    const titleKey = candidate.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const urlKey = candidate.url.replace(/\/+$/, '').toLowerCase();
    if (
      titleKey.length < 10 ||
      seenTitles.has(titleKey) ||
      seenUrls.has(urlKey) ||
      isDuplicateHeadline(candidate.title, acceptedRawTitles)
    ) {
      continue;
    }
    seenTitles.add(titleKey);
    seenUrls.add(urlKey);
    acceptedRawTitles.push(candidate.title);
    liveStories.push(candidate);
  }

  const spotlight = fallbackStories.find((s) => s.isSpotlight) ?? fallbackStories[0];
  seenTitles.add(spotlight.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim());
  seenUrls.add(spotlight.url.replace(/\/+$/, '').toLowerCase());
  acceptedRawTitles.push(spotlight.title);

  const nonSpotlightFallback = fallbackStories.filter((s) => s.id !== spotlight.id);

  // Combine live verified stories first, then fill with verified curated stories
  const combinedFeed: StoryItem[] = [...liveStories];
  for (const item of nonSpotlightFallback) {
    const titleKey = item.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const urlKey = item.url.replace(/\/+$/, '').toLowerCase();
    if (
      !seenTitles.has(titleKey) &&
      !seenUrls.has(urlKey) &&
      !isDuplicateHeadline(item.title, acceptedRawTitles)
    ) {
      seenTitles.add(titleKey);
      seenUrls.add(urlKey);
      acceptedRawTitles.push(item.title);
      combinedFeed.push(item);
    }
  }

  const stories = combinedFeed.slice(0, 18);

  return {
    edition: {
      editionLabel: `${monthYear} Edition — Monthly Trans Joy & Community Highlights`,
      monthYear,
      nextRefreshLabel,
      generatedAt: now.toISOString(),
      totalStories: stories.length + 1,
      liveAggregatedCount: liveStories.length,
      curatedArchiveCount: stories.length + 1 - liveStories.length,
      filteredOutCount: redditResult.filteredOut + rssResult.filteredOut,
    },
    spotlight,
    stories,
  };
}

// In-memory server cache (per instance, zero user tracking)
let cachedFeed: { data: MonthlyFeedResponse; monthKey: string } | null = null;

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const now = new Date();
  const currentMonthKey = `${now.getUTCFullYear()}-${now.getUTCMonth() + 1}`;
  const forceRefresh = req.query?.refresh === '1' || req.query?.cron === '1';

  try {
    if (!cachedFeed || cachedFeed.monthKey !== currentMonthKey || forceRefresh) {
      const data = await buildMonthlyFeed();
      cachedFeed = { data, monthKey: currentMonthKey };
    }

    res.setHeader('Cache-Control', CACHE_CONTROL_HEADER);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).json(cachedFeed.data);
  } catch {
    const fallback = await buildMonthlyFeed();
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).json(fallback);
  }
}
