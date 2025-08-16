import type { QuestionAttempt, TestResult } from '@/types/test-session';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from '@/composables/use-local-storage';

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('useLocalStorage composable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('question attempts storage', () => {
    it('should save question attempt to localStorage', () => {
      const { saveQuestionAttempt } = useLocalStorage();

      const attempt: QuestionAttempt = {
        questionHash: 'abc123',
        selectedAnswer: 'a',
        isCorrect: true,
        timeSpent: 45,
        attemptDate: new Date('2025-08-16T10:00:00Z'),
      };

      saveQuestionAttempt(attempt);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'certification-questions:attempts',
        expect.stringContaining('abc123'),
      );
    });

    it('should retrieve question attempts from localStorage', () => {
      const mockAttempts = [
        {
          questionHash: 'abc123',
          selectedAnswer: 'a',
          isCorrect: true,
          timeSpent: 45,
          attemptDate: '2025-08-16T10:00:00.000Z',
        },
      ];

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockAttempts));

      const { getQuestionAttempts } = useLocalStorage();
      const attempts = getQuestionAttempts('abc123');

      expect(localStorageMock.getItem).toHaveBeenCalledWith('certification-questions:attempts');
      expect(attempts).toHaveLength(1);
      expect(attempts[0].questionHash).toBe('abc123');
    });

    it('should return empty array when no attempts exist', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const { getQuestionAttempts } = useLocalStorage();
      const attempts = getQuestionAttempts('nonexistent');

      expect(attempts).toEqual([]);
    });

    it('should filter attempts by question hash', () => {
      const mockAttempts = [
        {
          questionHash: 'abc123',
          selectedAnswer: 'a',
          isCorrect: true,
          timeSpent: 45,
          attemptDate: '2025-08-16T10:00:00.000Z',
        },
        {
          questionHash: 'def456',
          selectedAnswer: 'b',
          isCorrect: false,
          timeSpent: 60,
          attemptDate: '2025-08-16T10:05:00.000Z',
        },
      ];

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockAttempts));

      const { getQuestionAttempts } = useLocalStorage();
      const attempts = getQuestionAttempts('abc123');

      expect(attempts).toHaveLength(1);
      expect(attempts[0].questionHash).toBe('abc123');
    });
  });

  describe('test results storage', () => {
    it('should save test result to localStorage', () => {
      const { saveTestResult } = useLocalStorage();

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

      saveTestResult(result);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'certification-questions:results',
        expect.stringContaining('session-123'),
      );
    });

    it('should retrieve test results from localStorage', () => {
      const mockResults = [
        {
          sessionId: 'session-123',
          certificationId: 'lpi-linux-essentials',
          score: 85,
          totalQuestions: 40,
          correctAnswers: 34,
          timeSpent: 3200,
          attempts: [],
          completedAt: '2025-08-16T11:00:00.000Z',
          passed: true,
        },
      ];

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockResults));

      const { getTestResults } = useLocalStorage();
      const results = getTestResults();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('certification-questions:results');
      expect(results).toHaveLength(1);
      expect(results[0].sessionId).toBe('session-123');
    });

    it('should filter results by certification ID', () => {
      const mockResults = [
        {
          sessionId: 'session-123',
          certificationId: 'lpi-linux-essentials',
          score: 85,
          totalQuestions: 40,
          correctAnswers: 34,
          timeSpent: 3200,
          attempts: [],
          completedAt: '2025-08-16T11:00:00.000Z',
          passed: true,
        },
        {
          sessionId: 'session-124',
          certificationId: 'aws-cloud-practitioner',
          score: 75,
          totalQuestions: 50,
          correctAnswers: 38,
          timeSpent: 3600,
          attempts: [],
          completedAt: '2025-08-16T12:00:00.000Z',
          passed: true,
        },
      ];

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockResults));

      const { getTestResults } = useLocalStorage();
      const results = getTestResults('lpi-linux-essentials');

      expect(results).toHaveLength(1);
      expect(results[0].certificationId).toBe('lpi-linux-essentials');
    });
  });

  describe('user preferences storage', () => {
    it('should save user preferences', () => {
      const { saveUserPreferences } = useLocalStorage();

      const preferences = {
        darkMode: true,
        defaultQuestionCount: 20,
        showTimer: true,
        autoSave: true,
      };

      saveUserPreferences(preferences);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'certification-questions:preferences',
        JSON.stringify(preferences),
      );
    });

    it('should retrieve user preferences', () => {
      const mockPreferences = {
        darkMode: true,
        defaultQuestionCount: 20,
        showTimer: true,
        autoSave: true,
      };

      localStorageMock.getItem.mockReturnValue(JSON.stringify(mockPreferences));

      const { getUserPreferences } = useLocalStorage();
      const preferences = getUserPreferences();

      expect(localStorageMock.getItem).toHaveBeenCalledWith('certification-questions:preferences');
      expect(preferences.darkMode).toBe(true);
      expect(preferences.defaultQuestionCount).toBe(20);
    });

    it('should return default preferences when none exist', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const { getUserPreferences } = useLocalStorage();
      const preferences = getUserPreferences();

      expect(preferences.darkMode).toBe(false);
      expect(preferences.defaultQuestionCount).toBe(10);
      expect(preferences.showTimer).toBe(true);
      expect(preferences.autoSave).toBe(true);
    });
  });

  describe('error handling', () => {
    it('should handle localStorage quota exceeded error', () => {
      const { saveTestResult } = useLocalStorage();

      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });

      const result: TestResult = {
        sessionId: 'session-123',
        certificationId: 'test',
        score: 85,
        totalQuestions: 40,
        correctAnswers: 34,
        timeSpent: 3200,
        attempts: [],
        completedAt: new Date(),
        passed: true,
      };

      expect(() => saveTestResult(result)).not.toThrow();
    });

    it('should handle corrupted localStorage data', () => {
      localStorageMock.getItem.mockReturnValue('invalid-json');

      const { getTestResults } = useLocalStorage();
      const results = getTestResults();

      expect(results).toEqual([]);
    });
  });
});
