import type { QuestionAttempt, TestConfig, TestResult } from '@/types/test-session';

export interface UserPreferences {
  darkMode: boolean;
  defaultQuestionCount: number;
  showTimer: boolean;
  autoSave: boolean;
  testConfigurations?: Record<string, TestConfig>;
}

const STORAGE_KEYS = {
  ATTEMPTS: 'certification-questions:attempts',
  RESULTS: 'certification-questions:results',
  PREFERENCES: 'certification-questions:preferences',
} as const;

const DEFAULT_PREFERENCES: UserPreferences = {
  darkMode: false,
  defaultQuestionCount: 10,
  showTimer: true,
  autoSave: true,
};

export function useLocalStorage() {
  const saveQuestionAttempt = (attempt: QuestionAttempt): void => {
    try {
      const existingAttempts = getAllQuestionAttempts();
      const updatedAttempts = [...existingAttempts, attempt];

      localStorage.setItem(
        STORAGE_KEYS.ATTEMPTS,
        JSON.stringify(updatedAttempts),
      );
    }
    catch (error) {
      console.warn('Failed to save question attempt:', error);
    }
  };

  const getQuestionAttempts = (questionHash?: string): QuestionAttempt[] => {
    const allAttempts = getAllQuestionAttempts();

    if (!questionHash) {
      return allAttempts;
    }

    return allAttempts.filter(attempt => attempt.questionHash === questionHash);
  };

  const getAllQuestionAttempts = (): QuestionAttempt[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ATTEMPTS);
      if (!stored) {
        return [];
      }

      const parsed = JSON.parse(stored);
      return parsed.map((attempt: any) => ({
        ...attempt,
        attemptDate: new Date(attempt.attemptDate),
      }));
    }
    catch (error) {
      console.warn('Failed to load question attempts:', error);
      return [];
    }
  };

  const saveTestResult = (result: TestResult): void => {
    try {
      const existingResults = getTestResults();
      const updatedResults = [...existingResults, result];

      localStorage.setItem(
        STORAGE_KEYS.RESULTS,
        JSON.stringify(updatedResults),
      );
    }
    catch (error) {
      console.warn('Failed to save test result:', error);
    }
  };

  const getTestResults = (certificationId?: string): TestResult[] => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.RESULTS);
      if (!stored) {
        return [];
      }

      const parsed = JSON.parse(stored);
      const results = parsed.map((result: any) => ({
        ...result,
        completedAt: new Date(result.completedAt),
        attempts: result.attempts.map((attempt: any) => ({
          ...attempt,
          attemptDate: new Date(attempt.attemptDate),
        })),
      }));

      if (!certificationId) {
        return results;
      }

      return results.filter((result: TestResult) => result.certificationId === certificationId);
    }
    catch (error) {
      console.warn('Failed to load test results:', error);
      return [];
    }
  };

  const saveUserPreferences = (preferences: UserPreferences): void => {
    try {
      localStorage.setItem(
        STORAGE_KEYS.PREFERENCES,
        JSON.stringify(preferences),
      );
    }
    catch (error) {
      console.warn('Failed to save user preferences:', error);
    }
  };

  const getUserPreferences = (): UserPreferences => {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      if (!stored) {
        return DEFAULT_PREFERENCES;
      }

      const parsed = JSON.parse(stored);
      return { ...DEFAULT_PREFERENCES, ...parsed };
    }
    catch (error) {
      console.warn('Failed to load user preferences:', error);
      return DEFAULT_PREFERENCES;
    }
  };

  const deleteTestResult = (sessionId: string): boolean => {
    try {
      const existingResults = getTestResults();
      const updatedResults = existingResults.filter(result => result.sessionId !== sessionId);

      if (existingResults.length === updatedResults.length) {
        return false; // No result found with that sessionId
      }

      localStorage.setItem(
        STORAGE_KEYS.RESULTS,
        JSON.stringify(updatedResults),
      );

      return true;
    }
    catch (error) {
      console.warn('Failed to delete test result:', error);
      return false;
    }
  };

  const clearAllData = (): void => {
    try {
      Object.values(STORAGE_KEYS).forEach((key) => {
        localStorage.removeItem(key);
      });
    }
    catch (error) {
      console.warn('Failed to clear data:', error);
    }
  };

  return {
    saveQuestionAttempt,
    getQuestionAttempts,
    getAllQuestionAttempts,
    saveTestResult,
    getTestResults,
    deleteTestResult,
    saveUserPreferences,
    getUserPreferences,
    clearAllData,
  };
}
