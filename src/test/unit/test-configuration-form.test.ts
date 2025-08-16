import type { QuestionFilter } from '@/types/test-session';

import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

import TestConfigurationForm from '@/components/test-configuration-form.vue';

// Mock the test configuration composable
const mockConfig = ref({
  certificationId: 'lpi-linux-essentials',
  questionCount: 20,
  timeLimit: 1800, // 30 minutes
  filter: 'all' as QuestionFilter,
  shuffleQuestions: true,
  showExplanations: true,
});
const mockLoading = ref(false);
const mockError = ref(false);
const mockIsValidConfig = ref(true);
const mockValidationErrors = ref<string[]>([]);
const mockUpdateQuestionCount = vi.fn();
const mockUpdateTimeLimit = vi.fn();
const mockUpdateFilter = vi.fn();
const mockUpdateShuffleQuestions = vi.fn();
const mockUpdateShowExplanations = vi.fn();
const mockResetToDefaults = vi.fn();

// Mock the composable
vi.mock('@/composables/use-test-configuration', () => ({
  useTestConfiguration: vi.fn(() => ({
    config: mockConfig,
    loading: mockLoading,
    error: mockError,
    isValidConfig: mockIsValidConfig,
    validationErrors: mockValidationErrors,
    updateQuestionCount: mockUpdateQuestionCount,
    updateTimeLimit: mockUpdateTimeLimit,
    updateFilter: mockUpdateFilter,
    updateShuffleQuestions: mockUpdateShuffleQuestions,
    updateShowExplanations: mockUpdateShowExplanations,
    resetToDefaults: mockResetToDefaults,
  })),
}));

describe('testConfigurationForm component', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Reset mock states to defaults
    mockConfig.value = {
      certificationId: 'lpi-linux-essentials',
      questionCount: 20,
      timeLimit: 1800, // 30 minutes
      filter: 'all' as QuestionFilter,
      shuffleQuestions: true,
      showExplanations: true,
    };
    mockLoading.value = false;
    mockError.value = false;
    mockIsValidConfig.value = true;
    mockValidationErrors.value = [];
  });

  describe('component rendering', () => {
    it('should render the form with all configuration sections', () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      expect(wrapper.find('[data-testid="test-config-form"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="question-count-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="time-limit-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="question-filter-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="options-section"]').exists()).toBe(true);
    });

    it('should display current configuration values', () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const questionCountInput = wrapper.find('[data-testid="question-count-input"]');
      const timeLimitInput = wrapper.find('[data-testid="time-limit-input"]');

      expect((questionCountInput.element as HTMLInputElement).value).toBe('20');
      expect((timeLimitInput.element as HTMLInputElement).value).toBe('30'); // 1800 seconds = 30 minutes
    });

    it('should show loading state when configuration is loading', () => {
      mockLoading.value = true;

      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      expect(wrapper.find('[data-testid="loading-state"]').exists()).toBe(true);
    });

    it('should show error state when configuration loading fails', () => {
      mockError.value = true;

      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      expect(wrapper.find('[data-testid="error-state"]').exists()).toBe(true);
    });
  });

  describe('question count configuration', () => {
    it('should update question count when input changes', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const questionCountInput = wrapper.find('[data-testid="question-count-input"]');
      await questionCountInput.setValue('30');

      expect(mockUpdateQuestionCount).toHaveBeenCalledWith(30);
    });

    it('should show question count validation errors', () => {
      mockIsValidConfig.value = false;
      mockValidationErrors.value = ['Question count must be at least 1'];

      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      expect(wrapper.find('[data-testid="validation-error"]').text()).toContain('Question count must be at least 1');
    });

    it('should provide preset question count options', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const presetButtons = wrapper.findAll('[data-testid^="preset-questions-"]');
      expect(presetButtons.length).toBeGreaterThan(0);

      // Click on 50 questions preset
      const preset50 = wrapper.find('[data-testid="preset-questions-50"]');
      await preset50.trigger('click');

      expect(mockUpdateQuestionCount).toHaveBeenCalledWith(50);
    });
  });

  describe('time limit configuration', () => {
    it('should update time limit when input changes', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const timeLimitInput = wrapper.find('[data-testid="time-limit-input"]');
      await timeLimitInput.setValue('45'); // 45 minutes

      expect(mockUpdateTimeLimit).toHaveBeenCalledWith(2700); // 45 * 60 seconds
    });

    it('should provide preset time limit options', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const preset60 = wrapper.find('[data-testid="preset-time-60"]');
      await preset60.trigger('click');

      expect(mockUpdateTimeLimit).toHaveBeenCalledWith(3600); // 60 minutes = 3600 seconds
    });

    it('should show time in human readable format', () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      expect(wrapper.find('[data-testid="time-display"]').text()).toContain('30 minutes');
    });
  });

  describe('question filter configuration', () => {
    it('should update filter when radio button changes', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const newQuestionsRadio = wrapper.find('[data-testid="filter-new"]');
      await newQuestionsRadio.setValue(true);

      expect(mockUpdateFilter).toHaveBeenCalledWith('new');
    });

    it('should show all filter options', () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const filterOptions = ['all', 'new', 'repeated', 'correct', 'incorrect'];

      filterOptions.forEach((filter) => {
        expect(wrapper.find(`[data-testid="filter-${filter}"]`).exists()).toBe(true);
      });
    });

    it('should show filter descriptions', () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      expect(wrapper.find('[data-testid="filter-description-new"]').text()).toContain('questions you haven\'t answered');
      expect(wrapper.find('[data-testid="filter-description-repeated"]').text()).toContain('Questions you\'ve answered before');
    });
  });

  describe('additional options', () => {
    it('should update shuffle questions setting', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      // Wait for component to mount and render
      await wrapper.vm.$nextTick();

      const shuffleCheckbox = wrapper.find('[data-testid="shuffle-questions-checkbox"]');

      // Change the checked value and trigger the change event
      await shuffleCheckbox.setValue(false);
      await shuffleCheckbox.trigger('change');
      await wrapper.vm.$nextTick();

      expect(mockUpdateShuffleQuestions).toHaveBeenCalledWith(false);
    });

    it('should update show explanations setting', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const explanationsCheckbox = wrapper.find('[data-testid="show-explanations-checkbox"]');
      await explanationsCheckbox.setValue(false);

      expect(mockUpdateShowExplanations).toHaveBeenCalledWith(false);
    });
  });

  describe('form actions', () => {
    it('should reset configuration to defaults when reset button is clicked', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const resetButton = wrapper.find('[data-testid="reset-button"]');
      await resetButton.trigger('click');

      expect(mockResetToDefaults).toHaveBeenCalled();
    });

    it('should emit start-test event when start button is clicked', async () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      // Wait for component to mount and render
      await wrapper.vm.$nextTick();

      // Find the form and trigger submit
      const form = wrapper.find('form');
      await form.trigger('submit');
      await wrapper.vm.$nextTick();

      expect(wrapper.emitted('startTest')).toBeTruthy();
      expect(wrapper.emitted('startTest')?.[0]).toEqual([{
        certificationId: 'lpi-linux-essentials',
        questionCount: 20,
        timeLimit: 1800,
        filter: 'all',
        shuffleQuestions: true,
        showExplanations: true,
      }]);
    });

    it('should disable start button when configuration is invalid', () => {
      mockIsValidConfig.value = false;

      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const startButton = wrapper.find('[data-testid="start-test-button"]');
      expect(startButton.attributes('disabled')).toBeDefined();
    });
  });

  describe('accessibility', () => {
    it('should have proper form labels and descriptions', () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      expect(wrapper.find('label[for="question-count"]').exists()).toBe(true);
      expect(wrapper.find('label[for="time-limit"]').exists()).toBe(true);
      // Check for radio button labels
      expect(wrapper.find('input[type="radio"]').exists()).toBe(true);
    });

    it('should be keyboard navigable', () => {
      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const formElements = wrapper.findAll('input, button, select');
      formElements.forEach((element) => {
        expect(element.attributes('tabindex')).not.toBe('-1');
      });
    });

    it('should announce validation errors to screen readers', () => {
      mockIsValidConfig.value = false;
      mockValidationErrors.value = ['Question count must be at least 1'];

      const wrapper = mount(TestConfigurationForm, {
        props: {
          certificationId: 'lpi-linux-essentials',
        },
      });

      const errorElement = wrapper.find('[role="alert"]');
      expect(errorElement.exists()).toBe(true);
    });
  });
});
