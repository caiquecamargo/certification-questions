import type { TestSession } from '@/types/test-session';

export interface QuestionResult {
  questionHash: string;
  userAnswer: string | undefined;
  correctAnswer: string;
  isCorrect: boolean;
}

export interface TestResults {
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  answeredQuestions: number;
  completionRate: number;
  timeSpentMs: number;
  timeSpentFormatted: string;
  avgTimePerQuestionMs: number;
  avgTimePerQuestionFormatted: string;
  timeEfficiency: number;
  questionResults: QuestionResult[];
}

export interface TestStatus {
  passed: boolean;
  status: 'PASSED' | 'FAILED';
  statusClass: 'status-pass' | 'status-fail';
}

/**
 * Calculate comprehensive test results from a test session
 */
export function calculateTestResults(session: TestSession): TestResults {
  const totalQuestions = session.questions.length;
  const answeredQuestions = Object.keys(session.answers).length;

  // Calculate correct answers
  let correctAnswers = 0;
  const questionResults: QuestionResult[] = [];

  for (const question of session.questions) {
    const userAnswer = session.answers[question.hash];
    const isCorrect = userAnswer === question.answer;

    if (isCorrect) {
      correctAnswers++;
    }

    questionResults.push({
      questionHash: question.hash,
      userAnswer,
      correctAnswer: question.answer,
      isCorrect,
    });
  }

  // Calculate time metrics
  const timeSpentMs = session.endTime
    ? new Date(session.endTime).getTime() - new Date(session.startTime).getTime()
    : 0;

  const avgTimePerQuestionMs = answeredQuestions > 0 ? timeSpentMs / answeredQuestions : 0;

  // Calculate time efficiency (percentage of time limit used)
  const timeEfficiency = session.config.timeLimit && session.endTime
    ? Math.round((timeSpentMs / (session.config.timeLimit * 1000)) * 100)
    : 0;

  return {
    score: totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0,
    correctAnswers,
    totalQuestions,
    answeredQuestions,
    completionRate: totalQuestions > 0 ? Math.round((answeredQuestions / totalQuestions) * 100) : 0,
    timeSpentMs,
    timeSpentFormatted: session.endTime ? formatDuration(timeSpentMs) : 'In progress',
    avgTimePerQuestionMs,
    avgTimePerQuestionFormatted: avgTimePerQuestionMs > 0 ? formatDuration(avgTimePerQuestionMs) : '0s',
    timeEfficiency,
    questionResults,
  };
}

/**
 * Format duration in milliseconds to human-readable string
 */
export function formatDuration(durationMs: number): string {
  if (durationMs <= 0)
    return '0s';

  const totalSeconds = Math.floor(durationMs / 1000);

  if (totalSeconds < 60) {
    return `${totalSeconds}s`;
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes < 60) {
    return `${minutes}m ${seconds}s`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m ${seconds}s`;
}

/**
 * Determine test pass/fail status based on score and threshold
 */
export function getTestStatus(score: number, passThreshold: number = 70): TestStatus {
  const passed = score >= passThreshold;

  return {
    passed,
    status: passed ? 'PASSED' : 'FAILED',
    statusClass: passed ? 'status-pass' : 'status-fail',
  };
}

/**
 * Calculate score color class based on performance
 */
export function getScoreColorClass(score: number): string {
  if (score >= 80)
    return 'text-green-600';
  if (score >= 60)
    return 'text-yellow-600';
  return 'text-red-600';
}

/**
 * Get performance level description
 */
export function getPerformanceLevel(score: number): {
  level: string;
  description: string;
  color: string;
} {
  if (score >= 90) {
    return {
      level: 'Excellent',
      description: 'Outstanding performance',
      color: 'text-green-700',
    };
  }
  if (score >= 80) {
    return {
      level: 'Good',
      description: 'Strong understanding',
      color: 'text-green-600',
    };
  }
  if (score >= 70) {
    return {
      level: 'Satisfactory',
      description: 'Adequate knowledge',
      color: 'text-yellow-600',
    };
  }
  if (score >= 60) {
    return {
      level: 'Needs Improvement',
      description: 'Some gaps in knowledge',
      color: 'text-orange-600',
    };
  }
  return {
    level: 'Unsatisfactory',
    description: 'Significant study needed',
    color: 'text-red-600',
  };
}

/**
 * Format time for display (e.g., "10:30 AM")
 */
export function formatTime(date: Date | string | undefined): string {
  if (!date)
    return 'N/A';

  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Calculate percentile ranking for a score
 */
export function calculatePercentile(score: number, allScores: number[]): number {
  if (allScores.length === 0)
    return 0;

  const belowCount = allScores.filter(s => s < score).length;
  const equalCount = allScores.filter(s => s === score).length;

  // Use average of min and max percentile for ties
  const minPercentile = (belowCount / allScores.length) * 100;
  const maxPercentile = ((belowCount + equalCount) / allScores.length) * 100;

  return Math.round((minPercentile + maxPercentile) / 2);
}
