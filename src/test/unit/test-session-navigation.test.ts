import type { CertificationQuestionWithHash } from '@/types';
import type { TestSession } from '@/types/test-session';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TestSessionNavigation from '@/components/test-session-navigation.vue';

// Mock test session data
const mockQuestions: CertificationQuestionWithHash[] = [
  {
    question: 'What is Linux?',
    options: { a: 'OS', b: 'App', c: 'Game', d: 'Tool' },
    answer: 'a',
    hash: 'question-1',
  },
  {
    question: 'What is bash?',
    options: { a: 'Language', b: 'Shell', c: 'OS', d: 'Editor' },
    answer: 'b',
    hash: 'question-2',
  },
  {
    question: 'What is vim?',
    options: { a: 'OS', b: 'Shell', c: 'Editor', d: 'Language' },
    answer: 'c',
    hash: 'question-3',
  },
];

const mockTestSession: TestSession = {
  id: 'test-session-1',
  certificationId: 'lpi-linux-essentials',
  questions: mockQuestions,
  currentQuestionIndex: 0,
  answers: {},
  startTime: new Date(),
  config: {
    certificationId: 'lpi-linux-essentials',
    questionCount: 3,
    filter: 'all',
    timeLimit: 1800,
    shuffleQuestions: false,
    showExplanations: false,
  },
  status: 'active',
};

describe('testSessionNavigation', () => {
  describe('component rendering', () => {
    it('should render the current question', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[data-testid="current-question"]').exists()).toBe(true);
      expect(wrapper.text()).toContain('What is Linux?');
    });

    it('should show progress indicator', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const progressIndicator = wrapper.find('[data-testid="progress-indicator"]');
      expect(progressIndicator.exists()).toBe(true);
      expect(progressIndicator.text()).toContain('1 of 3');
    });

    it('should show question counter', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const questionCounter = wrapper.find('[data-testid="question-counter"]');
      expect(questionCounter.exists()).toBe(true);
      expect(questionCounter.text()).toContain('Question 1 of 3');
    });
  });

  describe('navigation controls', () => {
    it('should disable previous button on first question', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const previousButton = wrapper.find('[data-testid="previous-button"]');
      expect(previousButton.exists()).toBe(true);
      expect(previousButton.attributes('disabled')).toBeDefined();
    });

    it('should enable next button when not on last question', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const nextButton = wrapper.find('[data-testid="next-button"]');
      expect(nextButton.exists()).toBe(true);
      expect(nextButton.attributes('disabled')).toBeUndefined();
    });

    it('should disable next button on last question', () => {
      const sessionOnLastQuestion = {
        ...mockTestSession,
        currentQuestionIndex: 2, // Last question (0-indexed)
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionOnLastQuestion,
        },
      });

      const nextButton = wrapper.find('[data-testid="next-button"]');
      expect(nextButton.attributes('disabled')).toBeDefined();
    });

    it('should enable previous button when not on first question', () => {
      const sessionOnSecondQuestion = {
        ...mockTestSession,
        currentQuestionIndex: 1,
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionOnSecondQuestion,
        },
      });

      const previousButton = wrapper.find('[data-testid="previous-button"]');
      expect(previousButton.attributes('disabled')).toBeUndefined();
    });
  });

  describe('navigation events', () => {
    it('should emit next event when next button is clicked', async () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const nextButton = wrapper.find('[data-testid="next-button"]');
      await nextButton.trigger('click');

      expect(wrapper.emitted('next')).toBeTruthy();
      expect(wrapper.emitted('next')).toHaveLength(1);
    });

    it('should emit previous event when previous button is clicked', async () => {
      const sessionOnSecondQuestion = {
        ...mockTestSession,
        currentQuestionIndex: 1,
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionOnSecondQuestion,
        },
      });

      const previousButton = wrapper.find('[data-testid="previous-button"]');
      await previousButton.trigger('click');

      expect(wrapper.emitted('previous')).toBeTruthy();
      expect(wrapper.emitted('previous')).toHaveLength(1);
    });

    it('should emit answer-selected event when answer is selected', async () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      // Simulate answer selection from CQuestion component
      const questionComponent = wrapper.findComponent({ name: 'CQuestion' });
      await questionComponent.vm.$emit('selected', 'a');

      expect(wrapper.emitted('answerSelected')).toBeTruthy();
      expect(wrapper.emitted('answerSelected')?.[0]).toEqual(['question-1', 'a']);
    });
  });

  describe('answer persistence', () => {
    it('should show previously selected answer when navigating back', () => {
      const sessionWithAnswers = {
        ...mockTestSession,
        currentQuestionIndex: 0,
        answers: {
          'question-1': 'a',
          'question-2': 'b',
        },
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionWithAnswers,
        },
      });

      // Check that the question component receives the selected answer
      const questionComponent = wrapper.findComponent({ name: 'CQuestion' });
      expect(questionComponent.props('selectedAnswer')).toBe('a');
    });

    it('should not show any selected answer for unanswered questions', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const questionComponent = wrapper.findComponent({ name: 'CQuestion' });
      expect(questionComponent.props('selectedAnswer')).toBeUndefined();
    });
  });

  describe('progress bar', () => {
    it('should show correct progress percentage', () => {
      const sessionWithProgress = {
        ...mockTestSession,
        currentQuestionIndex: 1, // Second question (0-indexed)
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionWithProgress,
        },
      });

      const progressBar = wrapper.find('[data-testid="progress-bar"]');
      expect(progressBar.exists()).toBe(true);

      // Should be 66.67% (2 of 3 questions viewed)
      const progressPercentage = (2 / 3) * 100;
      expect(progressBar.attributes('style')).toContain(`width: ${progressPercentage}%`);
    });

    it('should show 100% progress on last question', () => {
      const sessionOnLastQuestion = {
        ...mockTestSession,
        currentQuestionIndex: 2,
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionOnLastQuestion,
        },
      });

      const progressBar = wrapper.find('[data-testid="progress-bar"]');
      expect(progressBar.attributes('style')).toContain('width: 100%');
    });
  });

  describe('keyboard navigation', () => {
    it('should navigate next on arrow right key', async () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      await wrapper.trigger('keydown', { key: 'ArrowRight' });

      expect(wrapper.emitted('next')).toBeTruthy();
    });

    it('should navigate previous on arrow left key', async () => {
      const sessionOnSecondQuestion = {
        ...mockTestSession,
        currentQuestionIndex: 1,
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionOnSecondQuestion,
        },
      });

      await wrapper.trigger('keydown', { key: 'ArrowLeft' });

      expect(wrapper.emitted('previous')).toBeTruthy();
    });

    it('should not navigate next on last question with arrow right', async () => {
      const sessionOnLastQuestion = {
        ...mockTestSession,
        currentQuestionIndex: 2,
      };

      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: sessionOnLastQuestion,
        },
      });

      await wrapper.trigger('keydown', { key: 'ArrowRight' });

      expect(wrapper.emitted('next')).toBeFalsy();
    });

    it('should not navigate previous on first question with arrow left', async () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      await wrapper.trigger('keydown', { key: 'ArrowLeft' });

      expect(wrapper.emitted('previous')).toBeFalsy();
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA labels for navigation buttons', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const nextButton = wrapper.find('[data-testid="next-button"]');
      const previousButton = wrapper.find('[data-testid="previous-button"]');

      expect(nextButton.attributes('aria-label')).toBe('Next question');
      expect(previousButton.attributes('aria-label')).toBe('Previous question');
    });

    it('should have proper ARIA live region for progress updates', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const progressIndicator = wrapper.find('[data-testid="progress-indicator"]');
      expect(progressIndicator.attributes('aria-live')).toBe('polite');
    });

    it('should announce current question number to screen readers', () => {
      const wrapper = mount(TestSessionNavigation, {
        props: {
          session: mockTestSession,
        },
      });

      const questionCounter = wrapper.find('[data-testid="question-counter"]');
      expect(questionCounter.attributes('aria-label')).toContain('Question 1 of 3');
    });
  });
});
