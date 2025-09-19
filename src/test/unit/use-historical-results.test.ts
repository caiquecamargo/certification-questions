import type { TestResult } from '@/types/test-session';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useHistoricalResults } from '@/composables/use-historical-results';

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
  writable: true,
});

describe('useHistoricalResults composable', () => {
  const mockResults: TestResult[] = [
    {
      sessionId: 'session-1',
      certificationId: 'lpi-linux-essentials',
      score: 85,
      totalQuestions: 20,
      correctAnswers: 17,
      timeSpent: 1800000, // 30 minutes
      attempts: [
        {
          questionHash: 'hash-1',
          selectedAnswer: 'a',
          isCorrect: true,
          timeSpent: 45000, // 45 seconds
          attemptDate: new Date('2025-09-08T10:00:00Z'),
        },
        {
          questionHash: 'hash-2',
          selectedAnswer: 'b',
          isCorrect: false,
          timeSpent: 60000, // 1 minute
          attemptDate: new Date('2025-09-08T10:01:00Z'),
        },
      ],
      completedAt: new Date('2025-09-08T10:30:00Z'),
      passed: true,
    },
    {
      sessionId: 'session-2',
      certificationId: 'lpi-linux-essentials',
      score: 65,
      totalQuestions: 15,
      correctAnswers: 10,
      timeSpent: 1200000, // 20 minutes
      attempts: [],
      completedAt: new Date('2025-09-07T14:30:00Z'),
      passed: false,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('data loading', () => {
    it('should load all historical results', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));

      const { results, error } = useHistoricalResults();

      expect(error.value).toBe(null);
      expect(results.value).toHaveLength(2);
      expect(results.value[0].sessionId).toBe('session-1');
    });

    it('should handle empty localStorage', () => {
      mockLocalStorage.getItem.mockReturnValue(null);

      const { results, error } = useHistoricalResults();

      expect(results.value).toEqual([]);
      expect(error.value).toBe(null);
    });

    it('should handle corrupted localStorage data', () => {
      mockLocalStorage.getItem.mockReturnValue('invalid-json');

      const { results, error } = useHistoricalResults();

      expect(results.value).toEqual([]);
      expect(error.value).toContain('Failed to load historical results');
    });
  });

  describe('filtering', () => {
    beforeEach(() => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));
    });

    it('should filter results by certification', () => {
      const { results, filterByCertification } = useHistoricalResults();

      filterByCertification('lpi-linux-essentials');

      expect(results.value).toHaveLength(2);
      expect(results.value.every((r: TestResult) => r.certificationId === 'lpi-linux-essentials')).toBe(true);
    });

    it('should filter results by date range', () => {
      const { results, filterByDateRange } = useHistoricalResults();

      const startDate = new Date('2025-09-08T00:00:00Z');
      const endDate = new Date('2025-09-08T23:59:59Z');

      filterByDateRange(startDate, endDate);

      expect(results.value).toHaveLength(1);
      expect(results.value[0].sessionId).toBe('session-1');
    });

    it('should filter results by pass/fail status', () => {
      const { results, filterByPassStatus } = useHistoricalResults();

      filterByPassStatus(true);

      expect(results.value).toHaveLength(1);
      expect(results.value[0].passed).toBe(true);
    });

    it('should clear all filters', () => {
      const { results, filterByCertification, clearFilters } = useHistoricalResults();

      filterByCertification('non-existent-cert');
      expect(results.value).toHaveLength(0);

      clearFilters();
      expect(results.value).toHaveLength(2);
    });
  });

  describe('sorting', () => {
    beforeEach(() => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));
    });

    it('should sort results by date (newest first)', () => {
      const { results, sortBy } = useHistoricalResults();

      sortBy('date', 'desc');

      expect(results.value[0].sessionId).toBe('session-1'); // 2025-09-08
      expect(results.value[1].sessionId).toBe('session-2'); // 2025-09-07
    });

    it('should sort results by date (oldest first)', () => {
      const { results, sortBy } = useHistoricalResults();

      sortBy('date', 'asc');

      expect(results.value[0].sessionId).toBe('session-2'); // 2025-09-07
      expect(results.value[1].sessionId).toBe('session-1'); // 2025-09-08
    });

    it('should sort results by score (highest first)', () => {
      const { results, sortBy } = useHistoricalResults();

      sortBy('score', 'desc');

      expect(results.value[0].score).toBe(85);
      expect(results.value[1].score).toBe(65);
    });

    it('should sort results by score (lowest first)', () => {
      const { results, sortBy } = useHistoricalResults();

      sortBy('score', 'asc');

      expect(results.value[0].score).toBe(65);
      expect(results.value[1].score).toBe(85);
    });
  });

  describe('statistics calculation', () => {
    beforeEach(() => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));
    });

    it('should calculate overall statistics', () => {
      const { getOverallStats } = useHistoricalResults();

      const stats = getOverallStats();

      expect(stats.totalTests).toBe(2);
      expect(stats.averageScore).toBe(75); // (85 + 65) / 2
      expect(stats.passRate).toBe(50); // 1 passed out of 2
      expect(stats.totalTimeSpent).toBe(3000000); // 1800000 + 1200000
      expect(stats.averageTimePerTest).toBe(1500000); // 3000000 / 2
    });

    it('should calculate certification-specific statistics', () => {
      const { getCertificationStats } = useHistoricalResults();

      const stats = getCertificationStats('lpi-linux-essentials');

      expect(stats.totalTests).toBe(2);
      expect(stats.averageScore).toBe(75);
      expect(stats.passRate).toBe(50);
    });

    it('should calculate progress over time', () => {
      const { getProgressOverTime } = useHistoricalResults();

      const progress = getProgressOverTime('lpi-linux-essentials');

      expect(progress).toHaveLength(2);
      expect(progress[0].score).toBe(65); // First attempt (older)
      expect(progress[1].score).toBe(85); // Second attempt (newer)
    });
  });

  describe('data export', () => {
    beforeEach(() => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));
    });

    it('should export results as JSON', () => {
      const { exportResults } = useHistoricalResults();

      const exported = exportResults('json');

      expect(exported).toContain('"sessionId": "session-1"');
      expect(exported).toContain('"sessionId": "session-2"');
    });

    it('should export results as CSV', () => {
      const { exportResults } = useHistoricalResults();

      const exported = exportResults('csv');

      expect(exported).toContain('sessionId,certificationId,score,totalQuestions');
      expect(exported).toContain('session-1,lpi-linux-essentials,85,20');
      expect(exported).toContain('session-2,lpi-linux-essentials,65,15');
    });
  });

  describe('data management', () => {
    it('should delete specific result', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));

      const { results, deleteResult } = useHistoricalResults();

      deleteResult('session-1');

      expect(results.value).toHaveLength(1);
      expect(results.value[0].sessionId).toBe('session-2');
      expect(mockLocalStorage.setItem).toHaveBeenCalled();
    });

    it('should clear all results', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));

      const { results, clearAllResults } = useHistoricalResults();

      clearAllResults();

      expect(results.value).toHaveLength(0);
      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        expect.any(String),
        JSON.stringify([]),
      );
    });
  });

  describe('error handling', () => {
    it('should handle localStorage access errors', () => {
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      const { results, error } = useHistoricalResults();

      expect(results.value).toEqual([]);
      expect(error.value).toContain('Failed to load historical results');
    });

    it('should handle localStorage save errors', () => {
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify(mockResults));
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });

      const { deleteResult, error } = useHistoricalResults();

      deleteResult('session-1');

      expect(error.value).toContain('Failed to update results');
    });
  });
});
