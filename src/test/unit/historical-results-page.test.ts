import type { TestResult } from '@/types/test-session';
import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

import { useHistoricalResults } from '@/composables/use-historical-results';
import HistoricalResultsPage from '@/pages/historical-results.vue';

// Mock the composable
vi.mock('@/composables/use-historical-results');
const mockUseHistoricalResults = vi.mocked(useHistoricalResults);

vi.mock('@/composables/use-historical-results', () => ({
  useHistoricalResults: () => mockHistoricalResults,
}));

// Mock the certifications composable
vi.mock('@/composables/use-certifications', () => ({
  useCertifications: () => ({
    certifications: vi.fn(() => [
      {
        id: 'lpi-linux-essentials',
        title: 'LPI Linux Essentials',
        description: 'Basic Linux knowledge',
      },
      {
        id: 'aws-cloud-practitioner',
        title: 'AWS Cloud Practitioner',
        description: 'Basic AWS knowledge',
      },
    ]),
  }),
}));

describe('historicalResultsPage component', () => {
  const mockResults: TestResult[] = [
    {
      sessionId: 'session-1',
      certificationId: 'lpi-linux-essentials',
      score: 85,
      totalQuestions: 20,
      correctAnswers: 17,
      timeSpent: 1800000, // 30 minutes
      attempts: [],
      completedAt: new Date('2025-09-08T10:30:00Z'),
      passed: true,
    },
    {
      sessionId: 'session-2',
      certificationId: 'aws-cloud-practitioner',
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

    // Set up mock data
    const mockTestResults: TestResult[] = [
      {
        sessionId: 'session-1',
        certificationId: 'lpi-linux-essentials',
        score: 85,
        totalQuestions: 10,
        correctAnswers: 8.5,
        timeSpent: 600,
        attempts: [],
        completedAt: new Date('2024-01-15'),
        passed: true,
      },
      {
        sessionId: 'session-2',
        certificationId: 'comptia-a-plus',
        score: 65,
        totalQuestions: 8,
        correctAnswers: 5.2,
        timeSpent: 480,
        attempts: [],
        completedAt: new Date('2024-01-10'),
        passed: false,
      },
    ];

    // Set reactive values
    mockResults.value = mockTestResults;
    mockFilteredResults.value = mockTestResults;
    mockCertificationTypes.value = ['lpi-linux-essentials', 'comptia-a-plus'];

    mockHistoricalResults.getOverallStats.mockReturnValue({
      totalTests: 2,
      averageScore: 75,
      passRate: 50,
      totalTimeSpent: 3000000,
      averageTimePerTest: 1500000,
    });
  });

  describe('page structure', () => {
    it('should render the page with correct title', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="page-title"]').text()).toBe('Test History & Analytics');
    });

    it('should display overall statistics', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="total-tests"]').text()).toBe('2');
      expect(wrapper.find('[data-testid="average-score"]').text()).toBe('75%');
      expect(wrapper.find('[data-testid="pass-rate"]').text()).toBe('50%');
    });

    it('should show empty state when no results exist', () => {
      mockResults.value = [];
      mockFilteredResults.value = [];
      mockHistoricalResults.getOverallStats.mockReturnValue({
        totalTests: 0,
        averageScore: 0,
        passRate: 0,
        totalTimeSpent: 0,
        averageTimePerTest: 0,
      });

      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="empty-state"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="empty-state"]').text()).toContain('No test results found');
    });
  });

  describe('filtering functionality', () => {
    it('should provide certification filter dropdown', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const certificationFilter = wrapper.find('[data-testid="certification-filter"]');
      expect(certificationFilter.exists()).toBe(true);

      await certificationFilter.setValue('lpi-linux-essentials');
      expect(mockHistoricalResults.filterByCertification).toHaveBeenCalledWith('lpi-linux-essentials');
    });

    it('should provide date range filters', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const startDate = wrapper.find('[data-testid="start-date"]');
      const endDate = wrapper.find('[data-testid="end-date"]');

      expect(startDate.exists()).toBe(true);
      expect(endDate.exists()).toBe(true);

      await startDate.setValue('2025-09-01');
      await endDate.setValue('2025-09-10');

      // Simulate filter application
      await wrapper.find('[data-testid="apply-date-filter"]').trigger('click');
      expect(mockHistoricalResults.filterByDateRange).toHaveBeenCalled();
    });

    it('should filter by pass/fail status', async () => {
      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="filter-passed"]').trigger('click');
      expect(mockHistoricalResults.filterByPassStatus).toHaveBeenCalledWith(true);

      await wrapper.find('[data-testid="filter-failed"]').trigger('click');
      expect(mockHistoricalResults.filterByPassStatus).toHaveBeenCalledWith(false);
    });

    it('should clear all filters', async () => {
      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="clear-filters"]').trigger('click');
      expect(mockHistoricalResults.clearFilters).toHaveBeenCalled();
    });
  });

  describe('sorting functionality', () => {
    it('should sort by date', async () => {
      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="sort-by-date"]').trigger('click');
      expect(mockHistoricalResults.sortBy).toHaveBeenCalledWith('date', 'desc');
    });

    it('should sort by score', async () => {
      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="sort-by-score"]').trigger('click');
      expect(mockHistoricalResults.sortBy).toHaveBeenCalledWith('score', 'desc');
    });

    it('should toggle sort direction', async () => {
      const wrapper = mount(HistoricalResultsPage);

      // First click - descending
      await wrapper.find('[data-testid="sort-by-date"]').trigger('click');
      expect(mockHistoricalResults.sortBy).toHaveBeenCalledWith('date', 'desc');

      // Second click - ascending
      await wrapper.find('[data-testid="sort-by-date"]').trigger('click');
      expect(mockHistoricalResults.sortBy).toHaveBeenCalledWith('date', 'asc');
    });
  });

  describe('results display', () => {
    it('should display results in a table format', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="results-table"]').exists()).toBe(true);
      expect(wrapper.findAll('[data-testid^="result-row-"]')).toHaveLength(2);
    });

    it('should show essential information for each result', () => {
      const wrapper = mount(HistoricalResultsPage);

      const firstRow = wrapper.find('[data-testid="result-row-0"]');
      expect(firstRow.find('[data-testid="result-certification"]').text()).toContain('LPI Linux Essentials');
      expect(firstRow.find('[data-testid="result-score"]').text()).toBe('85%');
      expect(firstRow.find('[data-testid="result-status"]').text()).toBe('Passed');
      expect(firstRow.find('[data-testid="result-date"]').exists()).toBe(true);
    });

    it('should provide action buttons for each result', () => {
      const wrapper = mount(HistoricalResultsPage);

      const firstRow = wrapper.find('[data-testid="result-row-0"]');
      expect(firstRow.find('[data-testid="view-details"]').exists()).toBe(true);
      expect(firstRow.find('[data-testid="delete-result"]').exists()).toBe(true);
    });

    it('should handle result deletion', async () => {
      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="delete-result"]').trigger('click');

      // Should show confirmation dialog
      expect(wrapper.find('[data-testid="delete-confirmation"]').exists()).toBe(true);

      // Confirm deletion
      await wrapper.find('[data-testid="confirm-delete"]').trigger('click');
      expect(mockHistoricalResults.deleteResult).toHaveBeenCalledWith('session-1');
    });
  });

  describe('export functionality', () => {
    it('should provide export options', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="export-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="export-json"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="export-csv"]').exists()).toBe(true);
    });

    it('should export results in JSON format', async () => {
      mockHistoricalResults.exportResults.mockReturnValue('{"test": "data"}');

      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="export-json"]').trigger('click');
      expect(mockHistoricalResults.exportResults).toHaveBeenCalledWith('json');
    });

    it('should export results in CSV format', async () => {
      mockHistoricalResults.exportResults.mockReturnValue('header1,header2\nvalue1,value2');

      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="export-csv"]').trigger('click');
      expect(mockHistoricalResults.exportResults).toHaveBeenCalledWith('csv');
    });
  });

  describe('analytics dashboard', () => {
    it('should display progress charts when enabled', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="analytics-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="progress-chart"]').exists()).toBe(true);
    });

    it('should show certification-specific statistics', async () => {
      mockHistoricalResults.getCertificationStats.mockReturnValue({
        totalTests: 1,
        averageScore: 85,
        passRate: 100,
        bestScore: 85,
        latestScore: 85,
      });

      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="certification-filter"]').setValue('lpi-linux-essentials');

      expect(wrapper.find('[data-testid="certification-stats"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="cert-average-score"]').text()).toBe('85%');
      expect(wrapper.find('[data-testid="cert-best-score"]').text()).toBe('85%');
    });

    it('should display progress over time', () => {
      mockHistoricalResults.getProgressOverTime.mockReturnValue([
        { date: new Date('2025-09-01'), score: 70, passed: false },
        { date: new Date('2025-09-08'), score: 85, passed: true },
      ]);

      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="progress-timeline"]').exists()).toBe(true);
    });
  });

  describe('error handling', () => {
    it('should display error message when results fail to load', () => {
      mockHistoricalResults.error.mockReturnValue('Failed to load results');

      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="error-message"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="error-message"]').text()).toContain('Failed to load results');
    });

    it('should provide retry functionality', async () => {
      mockHistoricalResults.error.mockReturnValue('Network error');

      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="retry-button"]').exists()).toBe(true);

      // Retry should clear error and reload
      await wrapper.find('[data-testid="retry-button"]').trigger('click');
      expect(wrapper.emitted('retry')).toBeTruthy();
    });
  });

  describe('accessibility', () => {
    it('should have proper ARIA labels and roles', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[role="main"]').exists()).toBe(true);
      expect(wrapper.find('[aria-label="Test results table"]').exists()).toBe(true);
      expect(wrapper.find('[aria-label="Filter options"]').exists()).toBe(true);
    });

    it('should support keyboard navigation', () => {
      const wrapper = mount(HistoricalResultsPage);

      const table = wrapper.find('[data-testid="results-table"]');
      expect(table.attributes('tabindex')).toBe('0');
    });

    it('should announce dynamic content changes', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[aria-live="polite"]').exists()).toBe(true);
    });
  });
});
