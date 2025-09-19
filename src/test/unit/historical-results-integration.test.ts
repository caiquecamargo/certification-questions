import type { TestConfig } from '@/types/test-session';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useHistoricalResults } from '@/composables/use-historical-results';
import { useTestSession } from '@/composables/use-test-session';

// Mock the certifications data
vi.mock('@/composables/use-certifications', () => ({
  useCertifications: () => ({
    get: vi.fn().mockResolvedValue([
      {
        question: 'Test question 1?',
        options: { a: 'Option A', b: 'Option B', c: 'Option C', d: 'Option D' },
        answer: 'a',
        hash: 'hash1',
      },
      {
        question: 'Test question 2?',
        options: { a: 'Option A', b: 'Option B', c: 'Option C', d: 'Option D' },
        answer: 'b',
        hash: 'hash2',
      },
    ]),
  }),
}));

describe('historical Results Integration', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('should save test results and make them available in historical results', async () => {
    // Create a test session
    const testSession = useTestSession();

    const config: TestConfig = {
      certificationId: 'test-certification',
      questionCount: 2,
      filter: 'all',
      timeLimit: 1800,
      shuffleQuestions: false,
      showExplanations: true,
    };

    // Start a test session
    await testSession.createSession(config);

    expect(testSession.session.value).toBeTruthy();
    expect(testSession.session.value?.questions).toHaveLength(2);

    // Answer the questions
    if (testSession.session.value) {
      testSession.selectAnswer('hash1', 'a'); // Correct answer
      testSession.selectAnswer('hash2', 'c'); // Incorrect answer
    }

    // Complete and submit the test
    testSession.completeSession();
    const results = testSession.submitTest();

    expect(results).toBeTruthy();
    expect(results?.score).toBe(50); // 1 out of 2 correct = 50%

    // Now check if the historical results can retrieve this data
    const historicalResults = useHistoricalResults();

    // The results should be available
    expect(historicalResults.results.value).toHaveLength(1);

    const savedResult = historicalResults.results.value[0];
    expect(savedResult.certificationId).toBe('test-certification');
    expect(savedResult.score).toBe(50);
    expect(savedResult.totalQuestions).toBe(2);
    expect(savedResult.correctAnswers).toBe(1);
    expect(savedResult.passed).toBe(false); // 50% < 70% passing threshold
    expect(savedResult.attempts).toHaveLength(2);
  });

  it('should allow filtering historical results by certification', async () => {
    // Create multiple test sessions for different certifications
    const testSession = useTestSession();

    // First test for certification A
    const configA: TestConfig = {
      certificationId: 'cert-a',
      questionCount: 2,
      filter: 'all',
      timeLimit: 1800,
      shuffleQuestions: false,
      showExplanations: true,
    };

    await testSession.createSession(configA);
    testSession.selectAnswer('hash1', 'a');
    testSession.selectAnswer('hash2', 'b');
    testSession.completeSession();
    testSession.submitTest();

    // Second test for certification B
    const configB: TestConfig = {
      certificationId: 'cert-b',
      questionCount: 2,
      filter: 'all',
      timeLimit: 1800,
      shuffleQuestions: false,
      showExplanations: true,
    };

    await testSession.createSession(configB);
    testSession.selectAnswer('hash1', 'a');
    testSession.selectAnswer('hash2', 'b');
    testSession.completeSession();
    testSession.submitTest();

    // Check historical results
    const historicalResults = useHistoricalResults();

    // Should have 2 results total
    expect(historicalResults.results.value).toHaveLength(2);

    // Filter by certification A
    historicalResults.filterByCertification('cert-a');
    expect(historicalResults.results.value).toHaveLength(1);
    expect(historicalResults.results.value[0].certificationId).toBe('cert-a');

    // Filter by certification B
    historicalResults.filterByCertification('cert-b');
    expect(historicalResults.results.value).toHaveLength(1);
    expect(historicalResults.results.value[0].certificationId).toBe('cert-b');

    // Clear filters
    historicalResults.clearFilters();
    expect(historicalResults.results.value).toHaveLength(2);
  });

  it('should calculate correct statistics from historical results', async () => {
    // Create test sessions with known results
    const testSession = useTestSession();
    const config: TestConfig = {
      certificationId: 'test-cert',
      questionCount: 2,
      filter: 'all',
      timeLimit: 1800,
      shuffleQuestions: false,
      showExplanations: true,
    };

    // First test: 100% score
    await testSession.createSession(config);
    testSession.selectAnswer('hash1', 'a'); // Correct
    testSession.selectAnswer('hash2', 'b'); // Correct
    testSession.completeSession();
    testSession.submitTest();

    // Second test: 0% score
    await testSession.createSession(config);
    testSession.selectAnswer('hash1', 'b'); // Incorrect
    testSession.selectAnswer('hash2', 'a'); // Incorrect
    testSession.completeSession();
    testSession.submitTest();

    // Check statistics
    const historicalResults = useHistoricalResults();
    const stats = historicalResults.getOverallStats();

    expect(stats.totalTests).toBe(2);
    expect(stats.averageScore).toBe(50); // (100 + 0) / 2 = 50
    expect(stats.passRate).toBe(50); // 1 passed out of 2 = 50%
    expect(typeof stats.totalTimeSpent).toBe('number'); // Should be a number
    expect(typeof stats.averageTimePerTest).toBe('number'); // Should be a number
  });
});
