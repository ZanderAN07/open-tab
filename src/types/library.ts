export type TabFormat = 'gp3' | 'gp4' | 'gp5' | 'gpx' | 'gp' | 'musicxml';

export type TabSource = 'bundled' | 'local';

export type LibraryFilterView = 'all' | 'favorites' | 'recent' | 'local';

export type PracticeStatus =
  | 'not_started'
  | 'learning'
  | 'practicing'
  | 'comfortable'
  | 'mastered';

export type TabDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface LibraryTabSummary {
  id: string;
  source: TabSource;
  fileName: string;
  format: TabFormat;
  fileSize: number;
  contentHash?: string;
  title: string;
  artist: string;
  album?: string;
  genre?: string;
  difficulty?: TabDifficulty;
  techniques?: string[];
  tempo: number;
  trackCount: number;
  tracksSummary: string[];
  tuningLabel: string;
  license: string;
  sampleUrl?: string;
  isFavorite: boolean;
  tags: string[];
  practiceStatus: PracticeStatus;
  notes: string;
  addedAt: number;
  lastPlayedAt: number | null;
}

export interface LibraryTabRecord extends LibraryTabSummary {
  /** Stored only for user-imported local files; bundled tabs load on demand via sampleUrl. */
  data?: ArrayBuffer;
}

export interface TabCollection {
  id: string;
  name: string;
  description: string;
  tabIds: string[];
  createdAt: number;
}
