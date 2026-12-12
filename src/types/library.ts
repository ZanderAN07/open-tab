export type TabFormat = 'gp3' | 'gp4' | 'gp5' | 'gpx' | 'gp' | 'musicxml';

export type TabSource = 'bundled' | 'catalog' | 'local';

export type LibraryFilterView = 'all' | 'favorites' | 'recent' | 'local';

export type PracticeStatus =
  | 'not_started'
  | 'learning'
  | 'practicing'
  | 'comfortable'
  | 'mastered';

export type TabDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type VerificationStatus = 'verified' | 'pending_review' | 'rejected' | 'research_only';
export type ContentVisibility = 'public' | 'private' | 'research_only' | 'unverified';
export type FingeringStatus = 'verified' | 'estimated' | 'none';

export interface LibraryTabSummary {
  id: string;
  source: TabSource;
  dataset?: string;
  fileName: string;
  format: TabFormat;
  fileSize: number;
  contentHash?: string;
  title: string;
  artist: string;
  composer?: string;
  album?: string;
  genre?: string;
  musicalKey?: string;
  durationSeconds?: number;
  timeSignature?: string;
  difficulty?: TabDifficulty;
  instruments?: string[];
  techniques?: string[];
  tempo: number;
  trackCount: number;
  measureCount?: number;
  tracksSummary: string[];
  tuningLabel: string;
  license: string;
  licenseSpdx?: string;
  redistributable?: boolean;
  attribution?: string;
  sourceUrl?: string;
  importedAt?: string;
  verificationStatus?: VerificationStatus;
  visibility?: ContentVisibility;
  fingeringStatus?: FingeringStatus;
  estimatedFields?: string[];
  sampleUrl?: string;
  offlineCached?: boolean;
  isFavorite: boolean;
  tags: string[];
  practiceStatus: PracticeStatus;
  notes: string;
  addedAt: number;
  lastPlayedAt: number | null;
}

export interface LibraryTabRecord extends LibraryTabSummary {
  /** Stored for user-imported local files or offline-cached public catalog scores. */
  data?: ArrayBuffer;
}

export interface TabCollection {
  id: string;
  name: string;
  description: string;
  tabIds: string[];
  createdAt: number;
}

export interface DatasetReportEntry {
  dataset: string;
  sourceUrl: string;
  licensePolicy: string;
  visibility: ContentVisibility;
  imported: number;
  duplicates: number;
  failed: number;
  licenseConflicts: number;
  pendingReview: number;
  notes: string;
}

export interface CatalogImportReport {
  version: number;
  generatedAt: string;
  totalPublicScores: number;
  alphaTabVerifiedCount?: number;
  alphaTabFailedCount?: number;
  datasets: DatasetReportEntry[];
  chordsDb?: {
    keys: number;
    suffixes: number;
    totalChords: number;
    totalVoicings: number;
  } | null;
  errorCount: number;
  recentErrors: Array<{
    dataset?: string;
    item?: string;
    id?: string;
    title?: string;
    error: string;
  }>;
}
