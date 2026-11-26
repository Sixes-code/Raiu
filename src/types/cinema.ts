export type FilmCategory = 'Fiction' | 'Documentaire' | 'Animation';

export type CameraMove = 'zoom-in' | 'pan-right' | 'pan-left' | 'zoom-out';

export interface TrailerScene {
  id: string;
  startSec: number;
  endSec: number;
  caption: string;
  subcaption: string;
  mood: string;
  cameraMove: CameraMove;
}

export interface AudioProfile {
  baseFreq: number;
  chord: number[];
  tempoBpm: number;
}

export interface Film {
  id: string;
  slug: string;
  title: string;
  director: string;
  directorBio: string;
  country: string;
  year: number;
  durationMin: number;
  trailerDurationSec: number;
  category: FilmCategory;
  language: string;
  aspectRatio: string;
  cast: string[];
  synopsis: string;
  directorNote: string;
  stillUrl: string;
  votes: number;
  views: number;
  audioProfile: AudioProfile;
  trailerScenes: TrailerScene[];
}

export interface RankedFilm extends Film {
  rank: number;
  sharePercentage: number;
  isPopular: boolean;
}

export interface CategoryBreakdown {
  category: FilmCategory;
  filmCount: number;
  totalVotes: number;
  sharePercentage: number;
}

export interface CompetitionSnapshot {
  edition: string;
  totalVotes: number;
  totalViews: number;
  totalFilms: number;
  countriesCount: number;
  averageVotes: number;
  votingOpen: boolean;
  lastUpdatedAt: string;
  films: RankedFilm[];
  popularFilms: RankedFilm[];
  categoryBreakdown: CategoryBreakdown[];
}

export interface StreamManifest {
  filmId: string;
  title: string;
  director: string;
  country: string;
  stillUrl: string;
  durationSec: number;
  watermarkCode: string;
  expiresAt: string;
  audioProfile: AudioProfile;
  scenes: TrailerScene[];
}

export type AppView = 'selection' | 'popular' | 'dashboard' | 'results' | 'film';
