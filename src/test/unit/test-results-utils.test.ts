import type { TestSession } from '@/types/test-session';

import { describe, expect, it } from 'vitest';

import { calculateTestResults, formatDuration, getTestStatus } from '@/utils/test-results';

const mockTestSession: TestSession = {
  id: 'test-session-1',
  certificationId: 'lpi-linux-essentials',
  config: {
    certificationId: 'lpi-linux-essentials',
    questionCount: 5,
    timeLimit: 300, // 5 minutes
    shuffleQuestions: true,
    showExplanations: false,
    filter: 'all',
  },
  questions: [
    {
      hash: 'q1',
      question: 'What is Linux?',
      options: { a: 'OS', b: 'Software', c: 'Both', d: 'None' },
      answer: 'c',
    },
    {
      hash: 'q2',
      question: 'What is bash?',
      options: { a: 'Shell', b: 'Editor', c: 'Compiler', d: 'Database' },
      answer: 'a',
    },
    {
      hash: 'q3',
      question: 'What is grep?',
      options: { a: 'Editor', b: 'Search tool', c: 'Compiler', d: 'Database' },
      answer: 'b',
    },
    {
      hash: 'q4',
      question: 'What is sudo?',
      options: { a: 'User', b: 'Command', c: 'File', d: 'Directory' },
      answer: 'b',
    },
    {
      hash: 'q5',
      question: 'What is vim?',
      options: { a: 'Editor', b: 'Shell', c: 'Compiler', d: 'Database' },
      answer: 'a',
    },
  ],
  answers: {
    q1: 'c', // Correct
    q2: 'a', // Correct
    q3: 'a', // Incorrect
    q4: 'b', // Correct
    q5: 'b', // Incorrect
  },
  currentQuestionIndex: 4,
  startTime: new Date('2024-01-01T10:00:00.000Z'),
  endTime: new Date('2024-01-01T10:04:30.000Z'), // 4.5 minutes
  status: 'completed',
};

describe('calculateTestResults', () => {
  it('should calculate correct score and statistics', () => {
    const results = calculateTestResults(mockTestSession);

    expect(results.score).toBe(60); // 3 out of 5 correct = 60%
    expect(results.correctAnswers).toBe(3);
    expect(results.totalQuestions).toBe(5);
    expect(results.answeredQuestions).toBe(5);
    expect(results.completionRate).toBe(100);
  });

  it('should calculate time spent correctly', () => {
    const results = calculateTestResults(mockTestSession);

    expect(results.timeSpentMs).toBe(270000); // 4.5 minutes = 270000ms
    expect(results.timeSpentFormatted).toBe('4m 30s');
  });

  it('should handle incomplete sessions', () => {
    const incompleteSession = {
      ...mockTestSession,
      answers: {
        q1: 'c',
        q2: 'a',
        // Only 2 out of 5 questions answered
      },
      status: 'active' as const,
    };

    const results = calculateTestResults(incompleteSession);

    expect(results.score).toBe(40); // 2 out of 5 total = 40%
    expect(results.correctAnswers).toBe(2);
    expect(results.answeredQuestions).toBe(2);
    expect(results.completionRate).toBe(40);
  });

  it('should handle session with no answers', () => {
    const emptySession = {
      ...mockTestSession,
      answers: {},
    };

    const results = calculateTestResults(emptySession);

    expect(results.score).toBe(0);
    expect(results.correctAnswers).toBe(0);
    expect(results.answeredQuestions).toBe(0);
    expect(results.completionRate).toBe(0);
  });

  it('should calculate average time per question', () => {
    const results = calculateTestResults(mockTestSession);

    expect(results.avgTimePerQuestionMs).toBe(54000); // 270000ms / 5 questions = 54000ms
    expect(results.avgTimePerQuestionFormatted).toBe('54s');
  });

  it('should handle ongoing session without end time', () => {
    const ongoingSession = {
      ...mockTestSession,
      endTime: undefined,
      status: 'active' as const,
    };

    const results = calculateTestResults(ongoingSession);

    expect(results.timeSpentMs).toBe(0);
    expect(results.timeSpentFormatted).toBe('In progress');
    expect(results.avgTimePerQuestionMs).toBe(0);
  });

  it('should calculate time efficiency when time limit is set', () => {
    const results = calculateTestResults(mockTestSession);

    // 270000ms used out of 300000ms allowed = 90%
    expect(results.timeEfficiency).toBe(90);
  });

  it('should handle session without time limit', () => {
    const sessionWithoutTimeLimit = {
      ...mockTestSession,
      config: {
        ...mockTestSession.config,
        timeLimit: 0,
      },
    };

    const results = calculateTestResults(sessionWithoutTimeLimit);

    expect(results.timeEfficiency).toBe(0);
  });

  it('should identify question-level results correctly', () => {
    const results = calculateTestResults(mockTestSession);

    expect(results.questionResults).toHaveLength(5);
    expect(results.questionResults[0]).toEqual({
      questionHash: 'q1',
      userAnswer: 'c',
      correctAnswer: 'c',
      isCorrect: true,
    });
    expect(results.questionResults[2]).toEqual({
      questionHash: 'q3',
      userAnswer: 'a',
      correctAnswer: 'b',
      isCorrect: false,
    });
  });

  it('should handle unanswered questions in question results', () => {
    const partialSession = {
      ...mockTestSession,
      answers: {
        q1: 'c',
        q3: 'b',
        // q2, q4, q5 not answered
      },
    };

    const results = calculateTestResults(partialSession);

    expect(results.questionResults).toHaveLength(5);
    expect(results.questionResults[1]).toEqual({
      questionHash: 'q2',
      userAnswer: undefined,
      correctAnswer: 'a',
      isCorrect: false,
    });
  });
});

describe('formatDuration', () => {
  it('should format seconds correctly', () => {
    expect(formatDuration(30000)).toBe('30s'); // 30 seconds
    expect(formatDuration(59000)).toBe('59s'); // 59 seconds
  });

  it('should format minutes and seconds correctly', () => {
    expect(formatDuration(60000)).toBe('1m 0s'); // 1 minute
    expect(formatDuration(90000)).toBe('1m 30s'); // 1 minute 30 seconds
    expect(formatDuration(3599000)).toBe('59m 59s'); // 59 minutes 59 seconds
  });

  it('should format hours, minutes and seconds correctly', () => {
    expect(formatDuration(3600000)).toBe('1h 0m 0s'); // 1 hour
    expect(formatDuration(3661000)).toBe('1h 1m 1s'); // 1 hour 1 minute 1 second
    expect(formatDuration(7323000)).toBe('2h 2m 3s'); // 2 hours 2 minutes 3 seconds
  });

  it('should handle zero duration', () => {
    expect(formatDuration(0)).toBe('0s');
  });

  it('should handle negative duration', () => {
    expect(formatDuration(-1000)).toBe('0s');
  });

  it('should handle very large durations', () => {
    expect(formatDuration(36610000)).toBe('10h 10m 10s'); // 10 hours 10 minutes 10 seconds
  });
});

describe('getTestStatus', () => {
  it('should return passed status when score meets threshold', () => {
    const status = getTestStatus(75, 70); // 75% score with 70% threshold
    expect(status.passed).toBe(true);
    expect(status.status).toBe('PASSED');
    expect(status.statusClass).toBe('status-pass');
  });

  it('should return failed status when score below threshold', () => {
    const status = getTestStatus(65, 70); // 65% score with 70% threshold
    expect(status.passed).toBe(false);
    expect(status.status).toBe('FAILED');
    expect(status.statusClass).toBe('status-fail');
  });

  it('should return passed status when score exactly meets threshold', () => {
    const status = getTestStatus(70, 70); // Exact threshold
    expect(status.passed).toBe(true);
    expect(status.status).toBe('PASSED');
    expect(status.statusClass).toBe('status-pass');
  });

  it('should handle zero score', () => {
    const status = getTestStatus(0, 50);
    expect(status.passed).toBe(false);
    expect(status.status).toBe('FAILED');
  });

  it('should handle perfect score', () => {
    const status = getTestStatus(100, 80);
    expect(status.passed).toBe(true);
    expect(status.status).toBe('PASSED');
  });

  it('should use default threshold when not provided', () => {
    const status = getTestStatus(75); // Should use 70% default threshold
    expect(status.passed).toBe(true);
    expect(status.status).toBe('PASSED');
  });

  it('should handle edge case with very low threshold', () => {
    const status = getTestStatus(1, 0);
    expect(status.passed).toBe(true);
    expect(status.status).toBe('PASSED');
  });

  it('should handle edge case with very high threshold', () => {
    const status = getTestStatus(99, 100);
    expect(status.passed).toBe(false);
    expect(status.status).toBe('FAILED');
  });
});
