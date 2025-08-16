import type { QuestionFilter, TestConfig } from '@/types/test-session';

import { computed, ref } from 'vue';

import { useLocalStorage } from '@/composables/use-local-storage';

export function useTestConfiguration(certificationId: string) {
  const { getUserPreferences, saveUserPreferences } = useLocalStorage();
  
  // State
  const loading = ref(true);
  const error = ref(false);
  
  // Default configuration
  const defaultConfig: TestConfig = {
    certificationId,
    questionCount: 20,
    questionFilter: 'all',
    timeLimit: 1800, // 30 minutes in seconds
    simulationMode: false,
    filter: 'all',
    shuffleQuestions: true,
    showExplanations: true,
  };
  
  const config = ref<TestConfig>({ ...defaultConfig });
  
  // Validation
  const validationErrors = computed(() => {
    const errors: string[] = [];
    
    // Validate question count
    if (config.value.questionCount < 1) {
      errors.push('Question count must be at least 1');
    }
    if (config.value.questionCount > 100) {
      errors.push('Question count cannot exceed 100');
    }
    
    // Validate time limit (in seconds)
    if (config.value.timeLimit < 300) { // 5 minutes
      errors.push('Time limit must be at least 5 minutes');
    }
    if (config.value.timeLimit > 10800) { // 3 hours
      errors.push('Time limit cannot exceed 3 hours');
    }
    
    return errors;
  });
  
  const isValidConfig = computed(() => validationErrors.value.length === 0);
  
  // Initialize configuration
  const initialize = async () => {
    try {
      loading.value = true;
      error.value = false;
      
      const preferences = await getUserPreferences();
      if (preferences?.testConfigurations?.[certificationId]) {
        config.value = { ...preferences.testConfigurations[certificationId] };
      }
    }
    catch (err) {
      console.error('Failed to load test configuration:', err);
      error.value = true;
      // Keep default config on error
    }
    finally {
      loading.value = false;
    }
  };
  
  // Save configuration to localStorage
  const saveConfiguration = async () => {
    try {
      const preferences = await getUserPreferences() || {};
      if (!preferences.testConfigurations) {
        preferences.testConfigurations = {};
      }
      
      preferences.testConfigurations[certificationId] = { ...config.value };
      await saveUserPreferences(preferences);
    }
    catch (err) {
      console.error('Failed to save test configuration:', err);
      error.value = true;
    }
  };
  
  // Update methods
  const updateQuestionCount = async (count: number) => {
    config.value.questionCount = count;
    await saveConfiguration();
  };
  
  const updateTimeLimit = async (timeInSeconds: number) => {
    config.value.timeLimit = timeInSeconds;
    await saveConfiguration();
  };
  
  const updateFilter = async (filter: QuestionFilter) => {
    config.value.filter = filter;
    await saveConfiguration();
  };
  
  const updateShuffleQuestions = async (shuffle: boolean) => {
    config.value.shuffleQuestions = shuffle;
    await saveConfiguration();
  };
  
  const updateShowExplanations = async (show: boolean) => {
    config.value.showExplanations = show;
    await saveConfiguration();
  };
  
  const resetToDefaults = async () => {
    config.value = { ...defaultConfig };
    await saveConfiguration();
  };
  
  // Initialize on creation
  initialize();
  
  return {
    // State
    config,
    loading,
    error,
    
    // Validation
    isValidConfig,
    validationErrors,
    
    // Actions
    updateQuestionCount,
    updateTimeLimit,
    updateFilter,
    updateShuffleQuestions,
    updateShowExplanations,
    resetToDefaults,
  };
}
