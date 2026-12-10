export type TopicId =
  | 'all'
  | 'home'
  | 'family'
  | 'school'
  | 'actions'
  | 'body'
  | 'food'
  | 'animals'
  | 'nature'
  | 'clothes'
  | 'places';

export type GameMode =
  | 'match'
  | 'missing'
  | 'scramble'
  | 'listen'
  | 'sentence'
  | 'urdu_en'
  | 'flash'
  | 'memory'
  | 'mix';

export type QuestionMode =
  | 'match'
  | 'missing'
  | 'scramble'
  | 'listen'
  | 'sentence'
  | 'urdu_en'
  | 'flash';

export type RoundCount = 6 | 10 | 15;

export type ActiveView = 'home' | 'play' | 'buddy' | 'wordbook' | 'python';

export interface BuddyMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  audioBase64?: string;
}

export interface WordEntry {
  word: string;
  topic: Exclude<TopicId, 'all'>;
  emoji: string;
  urdu: string;
  clue: string;
  example: string;
  tip: string;
}

export interface GameQuestion {
  mode: QuestionMode;
  word: string;
  topic: Exclude<TopicId, 'all'>;
  emoji: string;
  urdu: string;
  clue: string;
  example: string;
  tip: string;
  choices?: string[];
  masked_letters?: string[];
  hidden_index?: number;
  missing_letter?: string;
  scrambled_letters?: string[];
  blanked_sentence?: string;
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
  imagePath?: string;
  accentBg: string;
  accentText: string;
  iconName:
    | 'home'
    | 'users'
    | 'book'
    | 'footprints'
    | 'heart'
    | 'apple'
    | 'paw'
    | 'sun'
    | 'shirt'
    | 'compass';
}
