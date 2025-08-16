import type { CertificationQuestionWithHash } from '@/types';

export type QuestionFilter
  = | 'all'
    | 'new'
    | 'new-and-repeated'
    | 'repeated'
    | 'correct'
    | 'incorrect';

export type SessionStatus = 'active' | 'completed' | 'paused';

export interface TestConfig {
  certificationId: string;
  questionCount: number;
  questionFilter: QuestionFilter;
  timeLimit: number;
  simulationMode: boolean;
  filter: QuestionFilter;
  shuffleQuestions: boolean;
  showExplanations: boolean;
}

export interface TestSession {
  id: string;
  certificationId: string;
  questions: CertificationQuestionWithHash[];
  currentQuestionIndex: number;
  answers: Record<string, string>;
  startTime: Date;
  endTime?: Date;
  timeLimit?: number;
  config: TestConfig;
  status: SessionStatus;
}

export interface QuestionAttempt {
  questionHash: string;
  selectedAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
  attemptDate: Date;
}

export interface TestResult {
  sessionId: string;
  certificationId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number;
  attempts: QuestionAttempt[];
  completedAt: Date;
  passed: boolean;
}

export interface CertificationConfig {
  id: string;
  title: string;
  description: string;
  image: string;
  url: string;
  passingScore: number;
  defaultQuestionCount: number;
  defaultTimeLimit: number;
  topics: string[];
}
