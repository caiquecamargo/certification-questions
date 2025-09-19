import type { TestResult, TestSession } from '@/types/test-session';
import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import TestSessionResults from '@/components/TestSessionResults.vue';

// Mock the historical results composable
vi.mock('@/composables/use-historical-results', () => ({
  useHistoricalResults: () => ({
    results: vi.fn(() => []),
    getCertificationStats: vi.fn(() => ({
      totalTests: 5,
      averageScore: 78,
      passRate: 80,
      bestScore: 95,
      latestScore: 85,
    })),
    getProgressOverTime: vi.fn(() => [
      { date: new Date('2025-09-01'), score: 70, passed: false },
      { date: new Date('2025-09-05'), score: 85, passed: true },
    ]),
  }),
}));

// Mock the certifications composable
vi.mock('@/composables/use-certifications', () => ({
  useCertifications: () => ({
    getCertificationById: vi.fn((id: string) => ({
      id,
      title: 'LPI Linux Essentials',
      passingScore: 70,
    })),
  }),
}));

describe('testSessionResults component - Phase 3 features', () => {
  const mockSession: TestSession = {
    id: 'test-session-1',
    certificationId: 'lpi-linux-essentials',
    questions: [
      {
        question: 'What is Linux?',
        options: {
          a: 'An operating system',
          b: 'A programming language',
          c: 'A database',
          d: 'A web browser',
        },
        answer: 'a',
        hash: 'hash-1',
      },
      {
        question: 'What does CLI stand for?',
        options: {
          a: 'Computer Language Interface',
          b: 'Command Line Interface',
          c: 'Central Logic Interface',
          d: 'Client Language Interface',
        },
        answer: 'b',
        hash: 'hash-2',
      },
    ],
    currentQuestionIndex: 0,
    answers: {
      'hash-1': 'a',
      'hash-2': 'c',
    },
    startTime: new Date('2025-09-09T10:00:00Z'),
    endTime: new Date('2025-09-09T10:30:00Z'),
    timeLimit: 2400000, // 40 minutes
    config: {
      certificationId: 'lpi-linux-essentials',
      questionCount: 2,
      filter: 'all',
      timeLimit: 2400000,
      shuffleQuestions: false,
      showExplanations: true,
    },
    status: 'completed',
  };

  const mockResult: TestResult = {
    sessionId: 'test-session-1',
    certificationId: 'lpi-linux-essentials',
    score: 50,
    totalQuestions: 2,
    correctAnswers: 1,
    timeSpent: 1800000, // 30 minutes
    attempts: [
      {
        questionHash: 'hash-1',
        selectedAnswer: 'a',
        isCorrect: true,
        timeSpent: 900000, // 15 minutes
        attemptDate: new Date('2025-09-09T10:15:00Z'),
      },
      {
        questionHash: 'hash-2',
        selectedAnswer: 'c',
        isCorrect: false,
        timeSpent: 900000, // 15 minutes
        attemptDate: new Date('2025-09-09T10:30:00Z'),
      },
    ],
    completedAt: new Date('2025-09-09T10:30:00Z'),
    passed: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('enhanced results display', () => {
    it('should show detailed performance metrics', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
        },
      });

      // Check basic score display
      expect(wrapper.find('[data-testid="score-display"]').text()).toBe('50%');
      expect(wrapper.find('[data-testid="pass-fail-status"]').text()).toBe('Failed');

      // Check detailed metrics
      expect(wrapper.find('[data-testid="total-questions"]').text()).toBe('2');
      expect(wrapper.find('[data-testid="correct-answers"]').text()).toBe('1');
      expect(wrapper.find('[data-testid="incorrect-answers"]').text()).toBe('1');
    });

    it('should display time analysis', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
        },
      });

      expect(wrapper.find('[data-testid="time-spent"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="avg-time-per-question"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="completion-rate"]').exists()).toBe(true);
    });

    it('should show historical comparison when available', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showHistoricalComparison: true,
        },
      });

      expect(wrapper.find('[data-testid="historical-stats"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="average-score"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="best-score"]').exists()).toBe(true);
    });
  });

  describe('question-by-question review', () => {
    it('should display review section when enabled', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showQuestionReview: true,
        },
      });

      expect(wrapper.find('[data-testid="question-review-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="review-question-0"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="review-question-1"]').exists()).toBe(true);
    });

    it('should show correct/incorrect status for each question', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showQuestionReview: true,
        },
      });

      // First question (correct)
      const question1 = wrapper.find('[data-testid="review-question-0"]');
      expect(question1.find('[data-testid="question-status"]').classes()).toContain('correct');

      // Second question (incorrect)
      const question2 = wrapper.find('[data-testid="review-question-1"]');
      expect(question2.find('[data-testid="question-status"]').classes()).toContain('incorrect');
    });

    it('should display selected and correct answers', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showQuestionReview: true,
        },
      });

      // Check first question
      const question1 = wrapper.find('[data-testid="review-question-0"]');
      expect(question1.find('[data-testid="selected-answer"]').text()).toContain('a');
      expect(question1.find('[data-testid="correct-answer"]').text()).toContain('a');

      // Check second question
      const question2 = wrapper.find('[data-testid="review-question-1"]');
      expect(question2.find('[data-testid="selected-answer"]').text()).toContain('c');
      expect(question2.find('[data-testid="correct-answer"]').text()).toContain('b');
    });

    it('should show time spent per question', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showQuestionReview: true,
        },
      });

      expect(wrapper.find('[data-testid="question-time-0"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="question-time-1"]').exists()).toBe(true);
    });

    it('should filter questions by status', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showQuestionReview: true,
        },
      });

      // Show only incorrect questions
      await wrapper.find('[data-testid="filter-incorrect"]').trigger('click');

      expect(wrapper.find('[data-testid="review-question-0"]').exists()).toBe(false);
      expect(wrapper.find('[data-testid="review-question-1"]').exists()).toBe(true);

      // Show only correct questions
      await wrapper.find('[data-testid="filter-correct"]').trigger('click');

      expect(wrapper.find('[data-testid="review-question-0"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="review-question-1"]').exists()).toBe(false);
    });
  });

  describe('export functionality', () => {
    it('should provide export options', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showExportOptions: true,
        },
      });

      expect(wrapper.find('[data-testid="export-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="export-pdf"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="export-json"]').exists()).toBe(true);
    });

    it('should emit export events', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showExportOptions: true,
        },
      });

      await wrapper.find('[data-testid="export-pdf"]').trigger('click');
      expect(wrapper.emitted('export')).toBeTruthy();
      expect(wrapper.emitted('export')![0]).toEqual(['pdf']);

      await wrapper.find('[data-testid="export-json"]').trigger('click');
      expect(wrapper.emitted('export')![1]).toEqual(['json']);
    });
  });

  describe('progress tracking', () => {
    it('should display progress chart when enabled', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showProgressChart: true,
        },
      });

      expect(wrapper.find('[data-testid="progress-chart"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="progress-trend"]').exists()).toBe(true);
    });

    it('should show improvement indicators', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showProgressChart: true,
        },
      });

      expect(wrapper.find('[data-testid="improvement-indicator"]').exists()).toBe(true);
    });
  });

  describe('action buttons', () => {
    it('should provide retry options for failed tests', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
        },
      });

      expect(wrapper.find('[data-testid="retry-test"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="retry-incorrect"]').exists()).toBe(true);
    });

    it('should emit retry events', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
        },
      });

      await wrapper.find('[data-testid="retry-test"]').trigger('click');
      expect(wrapper.emitted('retry')).toBeTruthy();
      expect(wrapper.emitted('retry')![0]).toEqual(['all']);

      await wrapper.find('[data-testid="retry-incorrect"]').trigger('click');
      expect(wrapper.emitted('retry')![1]).toEqual(['incorrect']);
    });

    it('should allow navigation back to certification selection', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
        },
      });

      await wrapper.find('[data-testid="back-to-certifications"]').trigger('click');
      expect(wrapper.emitted('navigate')).toBeTruthy();
      expect(wrapper.emitted('navigate')![0]).toEqual(['certifications']);
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
        },
      });

      expect(wrapper.find('[role="main"]').exists()).toBe(true);
      expect(wrapper.find('[aria-label="Test results summary"]').exists()).toBe(true);
      expect(wrapper.find('[aria-describedby="score-description"]').exists()).toBe(true);
    });

    it('should support keyboard navigation', async () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
          showQuestionReview: true,
        },
      });

      // Focus should be manageable with keyboard
      const firstButton = wrapper.find('button');
      if (firstButton.exists()) {
        await firstButton.trigger('focus');
        expect(document.activeElement).toBe(firstButton.element);
      }
    });

    it('should announce status changes to screen readers', () => {
      const wrapper = mount(TestSessionResults, {
        props: {
          session: mockSession,
          result: mockResult,
        },
      });

      expect(wrapper.find('[aria-live="polite"]').exists()).toBe(true);
    });
  });
});
