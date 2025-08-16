import type { TestSession } from '@/types/test-session';
import { mount } from '@vue/test-utils';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import TestSessionResults from '@/components/TestSessionResults.vue';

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

describe('testSessionResults', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T10:05:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('component rendering', () => {
    it('should render results summary', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[data-testid="results-summary"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="score-display"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="pass-fail-status"]').exists()).toBe(true);
    });

    it('should display correct score percentage', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      // 3 out of 5 correct = 60%
      expect(wrapper.find('[data-testid="score-display"]').text()).toContain('60%');
    });

    it('should show pass status when score meets threshold', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          passThreshold: 50, // 50% passing threshold
        },
      });

      expect(wrapper.find('[data-testid="pass-fail-status"]').classes()).toContain('status-pass');
      expect(wrapper.find('[data-testid="pass-fail-status"]').text()).toContain('PASSED');
    });

    it('should show fail status when score below threshold', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          passThreshold: 80, // 80% passing threshold
        },
      });

      expect(wrapper.find('[data-testid="pass-fail-status"]').classes()).toContain('status-fail');
      expect(wrapper.find('[data-testid="pass-fail-status"]').text()).toContain('FAILED');
    });

    it('should display time spent on test', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[data-testid="time-spent"]').text()).toContain('4m 30s');
    });

    it('should show question breakdown', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[data-testid="questions-summary"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="correct-count"]').text()).toContain('3');
      expect(wrapper.find('[data-testid="incorrect-count"]').text()).toContain('2');
      expect(wrapper.find('[data-testid="total-count"]').text()).toContain('5');
    });
  });

  describe('question review', () => {
    it('should display all questions with answers', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showQuestionReview: true,
        },
      });

      const questionItems = wrapper.findAll('[data-testid="question-review-item"]');
      expect(questionItems).toHaveLength(5);
    });

    it('should mark correct answers with success styling', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showQuestionReview: true,
        },
      });

      const correctItems = wrapper.findAll('[data-testid="question-review-item"].answer-correct');
      expect(correctItems).toHaveLength(3); // q1, q2, q4
    });

    it('should mark incorrect answers with error styling', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showQuestionReview: true,
        },
      });

      const incorrectItems = wrapper.findAll('[data-testid="question-review-item"].answer-incorrect');
      expect(incorrectItems).toHaveLength(2); // q3, q5
    });

    it('should show explanations when enabled', () => {
      const sessionWithExplanations = {
        ...mockTestSession,
        config: {
          ...mockTestSession.config,
          showExplanations: true,
        },
      };

      const wrapper = mount(TestSessionResults, {
        props: {
          session: sessionWithExplanations,
          showQuestionReview: true,
        },
      });

      expect(wrapper.findAll('[data-testid="question-explanation"]')).toHaveLength(5);
    });

    it('should hide explanations when disabled', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showQuestionReview: true,
        },
      });

      expect(wrapper.findAll('[data-testid="question-explanation"]')).toHaveLength(0);
    });

    it('should highlight correct answer for incorrect responses', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showQuestionReview: true,
        },
      });

      // Check question 3 (incorrect answer)
      const q3Item = wrapper.findAll('[data-testid="question-review-item"]')[2];
      expect(q3Item.find('[data-testid="correct-answer"]').exists()).toBe(true);
      expect(q3Item.find('[data-testid="user-answer"]').classes()).toContain('answer-incorrect');
    });
  });

  describe('statistics display', () => {
    it('should calculate and display accuracy percentage', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[data-testid="accuracy-percentage"]').text()).toContain('60%');
    });

    it('should show average time per question', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      // 4.5 minutes / 5 questions = 54 seconds per question
      expect(wrapper.find('[data-testid="avg-time-per-question"]').text()).toContain('54s');
    });

    it('should display completion rate', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[data-testid="completion-rate"]').text()).toContain('100%');
    });

    it('should handle incomplete sessions', () => {
      const incompleteSession = {
        ...mockTestSession,
        answers: {
          q1: 'c',
          q2: 'a',
          // q3, q4, q5 not answered
        },
        status: 'active' as const,
      };

      const wrapper = mount(TestSessionResults, {
        props: {
          session: incompleteSession,
        },
      });

      expect(wrapper.find('[data-testid="completion-rate"]').text()).toContain('40%'); // 2/5 answered
    });
  });

  describe('action buttons', () => {
    it('should emit retake-test event when retake button clicked', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      await wrapper.find('[data-testid="retake-test-btn"]').trigger('click');
      expect(wrapper.emitted('retakeTest')).toBeDefined();
    });

    it('should emit save-results event when save button clicked', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showSaveButton: true,
        },
      });

      await wrapper.find('[data-testid="save-results-btn"]').trigger('click');
      expect(wrapper.emitted('saveResults')).toBeDefined();
      expect(wrapper.emitted('saveResults')![0][0]).toEqual(mockTestSession);
    });

    it('should emit share-results event when share button clicked', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showShareButton: true,
        },
      });

      await wrapper.find('[data-testid="share-results-btn"]').trigger('click');
      expect(wrapper.emitted('shareResults')).toBeDefined();
    });

    it('should navigate back to home when home button clicked', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      await wrapper.find('[data-testid="back-to-home-btn"]').trigger('click');
      expect(wrapper.emitted('backToHome')).toBeDefined();
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[role="main"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="results-summary"]').attributes('aria-label')).toBeDefined();
      expect(wrapper.find('[data-testid="score-display"]').attributes('aria-describedby')).toBeDefined();
    });

    it('should announce results to screen readers', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      expect(wrapper.find('[aria-live="polite"]').exists()).toBe(true);
    });

    it('should have keyboard-accessible action buttons', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
        },
      });

      const buttons = wrapper.findAll('button');
      buttons.forEach((button) => {
        expect(button.attributes('tabindex')).not.toBe('-1');
      });
    });
  });

  describe('edge cases', () => {
    it('should handle session with no answers', () => {
      const emptySession = {
        ...mockTestSession,
        answers: {},
      };

      const wrapper = mount(TestSessionResults, {
        props: {
          session: emptySession,
        },
      });

      expect(wrapper.find('[data-testid="score-display"]').text()).toContain('0%');
      expect(wrapper.find('[data-testid="correct-count"]').text()).toContain('0');
    });

    it('should handle session with no end time', () => {
      const ongoingSession = {
        ...mockTestSession,
        endTime: undefined,
        status: 'active' as const,
      };

      const wrapper = mount(TestSessionResults, {
        props: {
          session: ongoingSession,
        },
      });

      expect(wrapper.find('[data-testid="time-spent"]').text()).toContain('In progress');
    });

    it('should calculate score correctly with partial answers', () => {
      const partialSession = {
        ...mockTestSession,
        answers: {
          q1: 'c', // Correct
          q3: 'b', // Correct
          // q2, q4, q5 not answered
        },
      };

      const wrapper = mount(TestSessionResults, {
        props: {
          session: partialSession,
        },
      });

      // 2 correct out of 5 total = 40%
      expect(wrapper.find('[data-testid="score-display"]').text()).toContain('40%');
    });

    it('should handle very short test duration', () => {
      const quickSession = {
        ...mockTestSession,
        startTime: new Date('2024-01-01T10:00:00.000Z'),
        endTime: new Date('2024-01-01T10:00:15.000Z'), // 15 seconds
      };

      const wrapper = mount(TestSessionResults, {
        props: {
          session: quickSession,
        },
      });

      expect(wrapper.find('[data-testid="time-spent"]').text()).toContain('15s');
    });
  });

  describe('performance metrics', () => {
    it('should display detailed timing information', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showDetailedMetrics: true,
        },
      });

      expect(wrapper.find('[data-testid="start-time"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="end-time"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="total-duration"]').exists()).toBe(true);
    });

    it('should show time efficiency rating', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockTestSession,
          showDetailedMetrics: true,
        },
      });

      // Session took 4.5 minutes out of 5 minutes allowed = 90% of time used
      expect(wrapper.find('[data-testid="time-efficiency"]').exists()).toBe(true);
    });
  });
});
