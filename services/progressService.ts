
import { UserProgress } from "../types";

const PROGRESS_KEY = 'scholarstream_user_progress';

const defaultProgress: UserProgress = {
  quizzes: {},
  flashcardsMastered: [],
  roadmaps: {},
  gamesWon: 0
};

export const getProgress = (): UserProgress => {
  const stored = localStorage.getItem(PROGRESS_KEY);
  if (!stored) return defaultProgress;
  try {
    return JSON.parse(stored);
  } catch {
    return defaultProgress;
  }
};

export const saveProgress = (progress: UserProgress) => {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
};

export const updateQuizScore = (topic: string, score: number, total: number) => {
  const progress = getProgress();
  const current = progress.quizzes[topic] || { highScore: 0, totalQuestions: total };
  if (score > current.highScore) {
    progress.quizzes[topic] = { highScore: score, totalQuestions: total };
    saveProgress(progress);
  }
};

export const toggleRoadmapStage = (topic: string, index: number) => {
  const progress = getProgress();
  const stages = progress.roadmaps[topic] || [];
  if (stages.includes(index)) {
    progress.roadmaps[topic] = stages.filter(i => i !== index);
  } else {
    progress.roadmaps[topic] = [...stages, index];
  }
  saveProgress(progress);
  return progress.roadmaps[topic];
};

export const markFlashcardMastered = (question: string) => {
  const progress = getProgress();
  if (!progress.flashcardsMastered.includes(question)) {
    progress.flashcardsMastered.push(question);
    saveProgress(progress);
  }
};

export const incrementGamesWon = () => {
  const progress = getProgress();
  progress.gamesWon += 1;
  saveProgress(progress);
};
