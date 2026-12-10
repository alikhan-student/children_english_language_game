export type TopicId = 'all' | 'animals' | 'fruits' | 'colors' | 'nature';
export type GameMode = 'match' | 'missing' | 'scramble' | 'mix';
export type ActiveView = 'home' | 'play' | 'wordbook' | 'python';

export interface WordEntry {
  word: string;
  topic: Exclude<TopicId, 'all'>;
  emoji: string;
  clue: string;
  example: string;
  tip: string;
}

export interface GameQuestion {
  mode: 'match' | 'missing' | 'scramble';
  word: string;
  topic: Exclude<TopicId, 'all'>;
  emoji: string;
  clue: string;
  example: string;
  tip: string;
  choices?: string[];
  masked_letters?: string[];
  hidden_index?: number;
  missing_letter?: string;
  scrambled_letters?: string[];
}

export interface CheckAnswerResult {
  correct: boolean;
  message: string;
  word: string;
  example: string;
}

export interface PlayerProgress {
  totalStars: number;
  roundsPlayed: number;
  bestStreak: number;
  masteredWords: string[];
}

export interface TopicCardMeta {
  id: Exclude<TopicId, 'all'>;
  title: string;
  subtitle: string;
  wordCount: number;
  ageRange: string;
  imagePath: string;
}
