import type {
  CertificationConfig,
  QuestionAttempt,
  QuestionFilter,
  TestConfig,
  TestResult,
  TestSession,
} from '@/types/test-session';
import { describe, expect, it } from 'vitest';

describe('test Session Data Models', () => {
  describe('testConfig', () => {
    it('should have correct default structure', () => {
      const config: TestConfig = {
        certificationId: 'test-cert',
        questionCount: 10,
        filter: 'all',
        timeLimit: 60,
        shuffleQuestions: false,
        showExplanations: true,
      };

      expect(config.certificationId).toBe('test-cert');
      expect(config.questionCount).toBe(10);
      expect(config.filter).toBe('all');
      expect(config.timeLimit).toBe(60);
      expect(config.shuffleQuestions).toBe(false);
      expect(config.showExplanations).toBe(true);
    });

    it('should support all question filter types', () => {
      const filters: QuestionFilter[] = [
        'all',
        'new',
        'new-and-repeated',
        'repeated',
        'correct',
        'incorrect',
      ];

      filters.forEach((filter) => {
        const config: TestConfig = {
          certificationId: 'test-cert',
          questionCount: 10,
          filter,
          timeLimit: 60,
          shuffleQuestions: false,
          showExplanations: true,
        };

        expect(config.filter).toBe(filter);
      });
    });
  });

  describe('testSession', () => {
    it('should create a valid test session', () => {
      const session: TestSession = {
        id: 'test-session-1',
        certificationId: 'lpi-linux-essentials',
        questions: [],
        currentQuestionIndex: 0,
        answers: {},
        startTime: new Date('2025-08-16T10:00:00Z'),
        timeLimit: 3600,
        config: {
          certificationId: 'lpi-linux-essentials',
          questionCount: 40,
          filter: 'new',
          timeLimit: 3600,
          shuffleQuestions: true,
          showExplanations: false,
        },
        status: 'active',
      };

      expect(session.id).toBe('test-session-1');
      expect(session.status).toBe('active');
      expect(session.currentQuestionIndex).toBe(0);
      expect(session.answers).toEqual({});
      expect(session.config.shuffleQuestions).toBe(true);
    });

    it('should support all session statuses', () => {
      const statuses = ['active', 'completed', 'paused'] as const;

      statuses.forEach((status) => {
        const session: TestSession = {
          id: 'test-session-1',
          certificationId: 'test-cert',
          questions: [],
          currentQuestionIndex: 0,
          answers: {},
          startTime: new Date(),
          config: {
            certificationId: 'test-cert',
            questionCount: 10,
            filter: 'all',
            timeLimit: 60,
            shuffleQuestions: false,
            showExplanations: true,
          },
          status,
        };

        expect(session.status).toBe(status);
      });
    });
  });

  describe('questionAttempt', () => {
    it('should create a valid question attempt', () => {
      const attempt: QuestionAttempt = {
        questionHash: 'abc123',
        selectedAnswer: 'a',
        isCorrect: true,
        timeSpent: 45,
        attemptDate: new Date('2025-08-16T10:00:00Z'),
      };

      expect(attempt.questionHash).toBe('abc123');
      expect(attempt.selectedAnswer).toBe('a');
      expect(attempt.isCorrect).toBe(true);
      expect(attempt.timeSpent).toBe(45);
      expect(attempt.attemptDate).toBeInstanceOf(Date);
    });

    it('should handle incorrect answers', () => {
      const attempt: QuestionAttempt = {
        questionHash: 'abc123',
        selectedAnswer: 'b',
        isCorrect: false,
        timeSpent: 120,
        attemptDate: new Date(),
      };

      expect(attempt.isCorrect).toBe(false);
    });
  });

  describe('testResult', () => {
    it('should create a valid test result', () => {
      const result: TestResult = {
        sessionId: 'session-123',
        certificationId: 'lpi-linux-essentials',
        score: 85,
        totalQuestions: 40,
        correctAnswers: 34,
        timeSpent: 3200,
        attempts: [],
        completedAt: new Date('2025-08-16T11:00:00Z'),
        passed: true,
      };

      expect(result.score).toBe(85);
      expect(result.totalQuestions).toBe(40);
      expect(result.correctAnswers).toBe(34);
      expect(result.passed).toBe(true);
      expect(result.timeSpent).toBe(3200);
    });

    it('should calculate pass/fail correctly', () => {
      const passingResult: TestResult = {
        sessionId: 'session-123',
        certificationId: 'test-cert',
        score: 75,
        totalQuestions: 40,
        correctAnswers: 30,
        timeSpent: 3000,
        attempts: [],
        completedAt: new Date(),
        passed: true,
      };

      const failingResult: TestResult = {
        sessionId: 'session-124',
        certificationId: 'test-cert',
        score: 65,
        totalQuestions: 40,
        correctAnswers: 26,
        timeSpent: 3500,
        attempts: [],
        completedAt: new Date(),
        passed: false,
      };

      expect(passingResult.passed).toBe(true);
      expect(failingResult.passed).toBe(false);
    });
  });

  describe('certificationConfig', () => {
    it('should define certification configuration', () => {
      const config: CertificationConfig = {
        id: 'lpi-linux-essentials',
        title: 'LPI Linux Essentials',
        description: 'Test description',
        image: '/test.jpg',
        url: 'https://example.com',
        passingScore: 70,
        defaultQuestionCount: 40,
        defaultTimeLimit: 3600,
        topics: ['Linux Basics', 'Command Line', 'File System'],
      };

      expect(config.id).toBe('lpi-linux-essentials');
      expect(config.passingScore).toBe(70);
      expect(config.defaultQuestionCount).toBe(40);
      expect(config.topics).toHaveLength(3);
    });
  });
});
