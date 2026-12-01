export type Perspective =
  | 'Transfeminine (MtF)'
  | 'Transmasculine (FtM)'
  | 'Non-Binary'
  | 'Community-Wide';

export type PerspectiveFilter = 'All Stories' | Perspective;

export type Topic =
  | 'Community & Social Wins'
  | 'Media & Pop Culture'
  | 'Milestones & Visibility'
  | 'Style, Health & Euphoria';

export type TopicFilter = 'All Topics' | Topic;

export type SourceAttribution =
  | 'Community Highlight'
  | 'Culture News'
  | 'Social Thread'
  | 'Editorial Archive';

export interface StoryItem {
  id: string;
  title: string;
  summary: string;
  url: string;
  perspective: Perspective;
  topic: Topic;
  sourceAttribution: SourceAttribution;
  sourceName: string;
  publishedAt: string;
  relativeDate: string;
  imageUrl?: string;
  imageAlt?: string;
  isSpotlight?: boolean;
}

export interface EditionMetadata {
  editionLabel: string;
  monthYear: string;
  nextRefreshLabel: string;
  generatedAt: string;
  totalStories: number;
  liveAggregatedCount: number;
  curatedArchiveCount: number;
  filteredOutCount: number;
}

export interface MonthlyFeedResponse {
  edition: EditionMetadata;
  spotlight: StoryItem;
  stories: StoryItem[];
}
