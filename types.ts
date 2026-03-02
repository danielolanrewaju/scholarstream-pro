
export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}

export interface SearchResult {
  id: string;
  query: string;
  answer: string;
  simplifiedAnswer?: string;
  summary?: string;
  diagramCode?: string;
  sources: { title: string; url: string }[];
  timestamp: number;
  feedback?: 'up' | 'down';
}

export interface TopicTheme {
  primary: string;
  secondary: string;
  mood: string;
}

export interface Citation {
  id: string;
  title: string;
  authors: string;
  date: string;
  publisher: string;
  url: string;
  type: 'website' | 'journal' | 'book';
  timestamp: number;
}

export interface PaperAnalysis {
  id: string;
  fileName: string;
  summary: string;
  keyConcepts: string[];
  relatedPapers: string[];
  timestamp: number;
  feedback?: 'up' | 'down';
}

export interface Flashcard {
  question: string;
  answer: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapStep {
  title: string;
  description: string;
  duration: string;
  concepts: string[];
}

export interface GameData {
  paragraph: string; 
  correctWords: string[];
  distractors: string[];
  explanation: string;
}

export interface UserProgress {
  quizzes: Record<string, { highScore: number; totalQuestions: number }>; 
  flashcardsMastered: string[]; 
  roadmaps: Record<string, number[]>; 
  gamesWon: number;
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  ERROR = 'ERROR',
  SUCCESS = 'SUCCESS'
}

export type View = 'research' | 'flashcards' | 'notes' | 'tutor' | 'quiz' | 'visualizer' | 'roadmap' | 'focus' | 'games' | 'citations' | 'papers' | 'visuals';
