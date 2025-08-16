import type { QuestionFilter } from '@/types/test-session';

import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock the local storage composable
const mockGetUserPreferences = vi.fn();
const mockSaveUserPreferences = vi.fn();

vi.mock('@/composables/use-local-storage', () => ({
  useLocalStorage: () => ({
    getUserPreferences: mockGetUserPreferences,
    saveUserPreferences: mockSaveUserPreferences,
  }),
}));

// eslint-disable-next-line import/first -- Need to import after mock
import { useTestConfiguration } from '@/composables/use-test-configuration';

describe('useTestConfiguration composable', () => {
  beforeEach(async () => {
    vi.clearAllMocks();

    // Default mock returns
    mockGetUserPreferences.mockResolvedValue(null);
    mockSaveUserPreferences.mockResolvedValue(undefined);
  });

  describe('initialization', () => {
    it('should initialize with default configuration', async () => {
      const { config, loading, _initPromise } = useTestConfiguration('lpi-linux-essentials');

      // Wait for initialization
      await _initPromise;

      expect(loading.value).toBe(false);
      expect(config.value).toEqual({
        certificationId: 'lpi-linux-essentials',
        questionCount: 20,
        timeLimit: 1800, // 30 minutes
        filter: 'all',
        shuffleQuestions: true,
        showExplanations: true,
      });
    });

    it('should load saved configuration from localStorage', async () => {
      const savedConfig = {
        certificationId: 'lpi-linux-essentials',
        questionCount: 30,
        timeLimit: 2400,
        filter: 'new' as QuestionFilter,
        shuffleQuestions: false,
        showExplanations: false,
      };

      mockGetUserPreferences.mockResolvedValue({
        testConfigurations: {
          'lpi-linux-essentials': savedConfig,
        },
      });

      const { config, loading, _initPromise } = useTestConfiguration('lpi-linux-essentials');

      // Wait for initialization
      await _initPromise;

      expect(loading.value).toBe(false);
      expect(config.value).toEqual(savedConfig);
    });

    it('should handle localStorage errors gracefully', async () => {
      mockGetUserPreferences.mockRejectedValue(new Error('Storage error'));

      const { config, loading, error, _initPromise } = useTestConfiguration('lpi-linux-essentials');

      // Wait for initialization
      await _initPromise;

      expect(loading.value).toBe(false);
      expect(error.value).toBe(true);
      expect(config.value.certificationId).toBe('lpi-linux-essentials'); // Should use defaults
    });
  });

  describe('configuration updates', () => {
    it('should update question count', async () => {
      const { config, updateQuestionCount, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      await updateQuestionCount(50);

      expect(config.value.questionCount).toBe(50);
      expect(mockSaveUserPreferences).toHaveBeenCalled();
    });

    it('should update time limit', async () => {
      const { config, updateTimeLimit, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      await updateTimeLimit(3600); // 60 minutes

      expect(config.value.timeLimit).toBe(3600);
      expect(mockSaveUserPreferences).toHaveBeenCalled();
    });

    it('should update question filter', async () => {
      const { config, updateFilter, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      await updateFilter('new');

      expect(config.value.filter).toBe('new');
      expect(mockSaveUserPreferences).toHaveBeenCalled();
    });

    it('should update shuffle questions setting', async () => {
      const { config, updateShuffleQuestions, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      await updateShuffleQuestions(false);

      expect(config.value.shuffleQuestions).toBe(false);
      expect(mockSaveUserPreferences).toHaveBeenCalled();
    });

    it('should update show explanations setting', async () => {
      const { config, updateShowExplanations, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      await updateShowExplanations(false);

      expect(config.value.showExplanations).toBe(false);
      expect(mockSaveUserPreferences).toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    it('should validate question count within limits', async () => {
      const testConfig = useTestConfiguration('lpi-linux-essentials');
      const { updateQuestionCount, isValidConfig, validationErrors, _initPromise } = testConfig;
      await _initPromise; // Wait for initialization

      await updateQuestionCount(25);
      expect(isValidConfig.value).toBe(true);
      expect(validationErrors.value).toEqual([]);
    });

    it('should reject question count below minimum', async () => {
      const testConfig = useTestConfiguration('lpi-linux-essentials');
      const { updateQuestionCount, isValidConfig, validationErrors, _initPromise } = testConfig;
      await _initPromise; // Wait for initialization

      await updateQuestionCount(0);

      expect(isValidConfig.value).toBe(false);
      expect(validationErrors.value).toContain('Question count must be at least 1');
    });

    it('should reject question count above maximum', async () => {
      const testConfig = useTestConfiguration('lpi-linux-essentials');
      const { updateQuestionCount, isValidConfig, validationErrors, _initPromise } = testConfig;
      await _initPromise; // Wait for initialization

      await updateQuestionCount(200);

      expect(isValidConfig.value).toBe(false);
      expect(validationErrors.value).toContain('Question count cannot exceed 100');
    });

    it('should validate time limit within reasonable bounds', async () => {
      const testConfig = useTestConfiguration('lpi-linux-essentials');
      const { updateTimeLimit, isValidConfig, validationErrors, _initPromise } = testConfig;
      await _initPromise; // Wait for initialization

      // Test minimum time limit (too low)
      await updateTimeLimit(30); // 30 seconds
      expect(isValidConfig.value).toBe(false);
      expect(validationErrors.value).toContain('Time limit must be at least 5 minutes');

      // Test maximum time limit (too high)
      await updateTimeLimit(14400); // 4 hours
      expect(isValidConfig.value).toBe(false);
      expect(validationErrors.value).toContain('Time limit cannot exceed 3 hours');
    });
  });

  describe('persistence', () => {
    it('should save configuration to localStorage on updates', async () => {
      const { updateQuestionCount, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      await updateQuestionCount(40);

      expect(mockSaveUserPreferences).toHaveBeenCalledWith({
        testConfigurations: {
          'lpi-linux-essentials': expect.objectContaining({
            questionCount: 40,
          }),
        },
      });
    });

    it('should handle save errors gracefully', async () => {
      mockSaveUserPreferences.mockRejectedValue(new Error('Save failed'));

      const { updateQuestionCount, error, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      await updateQuestionCount(40);

      expect(error.value).toBe(true);
    });
  });

  describe('reset functionality', () => {
    it('should reset configuration to defaults', async () => {
      const { config, updateQuestionCount, resetToDefaults, _initPromise } = useTestConfiguration('lpi-linux-essentials');
      await _initPromise; // Wait for initialization

      // Modify config
      await updateQuestionCount(50);
      expect(config.value.questionCount).toBe(50);

      // Reset
      await resetToDefaults();

      expect(config.value.questionCount).toBe(20); // Default value
      expect(mockSaveUserPreferences).toHaveBeenCalled();
    });
  });
});
