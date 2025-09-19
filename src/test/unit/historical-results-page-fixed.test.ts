import type { TestResult } from '@/types/test-session';
import { mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

import { useHistoricalResults } from '@/composables/use-historical-results';
import HistoricalResultsPage from '@/pages/historical-results.vue';

// Mock the composable
vi.mock('@/composables/use-historical-results');
const mockUseHistoricalResults = vi.mocked(useHistoricalResults);

describe('historicalResultsPage component', () => {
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

  // Create mock refs
  const mockResults = ref(mockTestResults);
  const mockFilteredResults = ref(mockTestResults);
  const mockError = ref<string | null>(null);
  const mockLoading = ref(false);
  const mockStatistics = ref({
    totalTests: 2,
    averageScore: 75,
    passRate: 50,
    totalQuestions: 18,
    correctAnswers: 13.7,
    recentTestsCount: 2,
  });
  const mockCertificationTypes = ref(['lpi-linux-essentials', 'comptia-a-plus']);
  const mockSortDirection = ref<'asc' | 'desc'>('desc');
  const mockSortBy = ref<'date' | 'score'>('date');
  const mockFilters = ref({
    certification: '',
    dateFrom: '',
    dateTo: '',
    passOnly: false,
  });

  // Mock functions
  const mockFunctions = {
    filterByCertification: vi.fn(),
    filterByDateRange: vi.fn(),
    filterByPassOnly: vi.fn(),
    filterByPassStatus: vi.fn(),
    sortResults: vi.fn(),
    exportResults: vi.fn(),
    clearFilters: vi.fn(),
    loadResults: vi.fn(),
    getOverallStats: vi.fn(),
    getCertificationStats: vi.fn(),
    getProgressOverTime: vi.fn(),
    deleteResult: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();

    // Reset all ref values
    mockResults.value = mockTestResults;
    mockFilteredResults.value = mockTestResults;
    mockError.value = null;
    mockLoading.value = false;
    mockStatistics.value = {
      totalTests: 2,
      averageScore: 75,
      passRate: 50,
      totalQuestions: 18,
      correctAnswers: 13.7,
      recentTestsCount: 2,
    };
    mockCertificationTypes.value = ['lpi-linux-essentials', 'comptia-a-plus'];
    mockSortDirection.value = 'desc';
    mockSortBy.value = 'date';
    mockFilters.value = {
      certification: '',
      dateFrom: '',
      dateTo: '',
      passOnly: false,
    };

    // Mock the composable return
    mockUseHistoricalResults.mockReturnValue({
      results: mockResults,
      filteredResults: mockFilteredResults,
      error: mockError,
      loading: mockLoading,
      statistics: mockStatistics,
      certificationTypes: mockCertificationTypes,
      sortDirection: mockSortDirection,
      sortBy: mockSortBy,
      filters: mockFilters,
      ...mockFunctions,
    });

    mockFunctions.getOverallStats.mockReturnValue({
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

      expect(wrapper.find('[data-testid="overall-stats"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="total-tests"]').text()).toBe('2');
      expect(wrapper.find('[data-testid="average-score"]').text()).toBe('75%');
      expect(wrapper.find('[data-testid="pass-rate"]').text()).toBe('50%');
    });

    it('should show empty state when no results exist', () => {
      mockResults.value = [];
      mockFilteredResults.value = [];
      mockFunctions.getOverallStats.mockReturnValue({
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
      expect(mockFunctions.filterByCertification).toHaveBeenCalledWith('lpi-linux-essentials');
    });

    it('should provide date range filters', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="date-from-filter"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="date-to-filter"]').exists()).toBe(true);
    });

    it('should filter by pass/fail status', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const passOnlyFilter = wrapper.find('[data-testid="pass-only-filter"]');
      expect(passOnlyFilter.exists()).toBe(true);

      await passOnlyFilter.setChecked(true);
      expect(mockFunctions.filterByPassStatus).toHaveBeenCalledWith(true);

      await passOnlyFilter.setChecked(false);
      expect(mockFunctions.filterByPassStatus).toHaveBeenCalledWith(false);
    });

    it('should clear all filters', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const clearButton = wrapper.find('[data-testid="clear-filters"]');
      expect(clearButton.exists()).toBe(true);

      await clearButton.trigger('click');
      expect(mockFunctions.clearFilters).toHaveBeenCalled();
    });
  });

  describe('sorting functionality', () => {
    it('should sort by date', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const sortByDateButton = wrapper.find('[data-testid="sort-by-date"]');
      expect(sortByDateButton.exists()).toBe(true);

      await sortByDateButton.trigger('click');
      expect(mockFunctions.sortResults).toHaveBeenCalledWith('date', 'desc');
    });

    it('should sort by score', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const sortByScoreButton = wrapper.find('[data-testid="sort-by-score"]');
      expect(sortByScoreButton.exists()).toBe(true);

      await sortByScoreButton.trigger('click');
      expect(mockFunctions.sortResults).toHaveBeenCalledWith('score', 'desc');
    });

    it('should toggle sort direction', async () => {
      const wrapper = mount(HistoricalResultsPage);

      // First click should sort desc
      const sortButton = wrapper.find('[data-testid="sort-by-date"]');
      await sortButton.trigger('click');
      expect(mockFunctions.sortResults).toHaveBeenCalledWith('date', 'desc');

      // Update mock to simulate direction change
      mockSortDirection.value = 'asc';
      await wrapper.vm.$nextTick();

      // Second click should sort asc
      await sortButton.trigger('click');
      expect(mockFunctions.sortResults).toHaveBeenCalledWith('date', 'asc');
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

      const firstRow = wrapper.find('[data-testid="result-row-session-1"]');
      expect(firstRow.exists()).toBe(true);
      expect(firstRow.find('[data-testid="result-certification"]').text()).toBe('lpi-linux-essentials');
      expect(firstRow.find('[data-testid="result-score"]').text()).toBe('85%');
      expect(firstRow.find('[data-testid="result-status"]').text()).toBe('Passed');
    });

    it('should provide action buttons for each result', () => {
      const wrapper = mount(HistoricalResultsPage);

      const firstRow = wrapper.find('[data-testid="result-row-session-1"]');
      expect(firstRow.find('[data-testid="view-details-session-1"]').exists()).toBe(true);
      expect(firstRow.find('[data-testid="delete-result-session-1"]').exists()).toBe(true);
    });

    it('should handle result deletion', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const deleteButton = wrapper.find('[data-testid="delete-result-session-1"]');
      await deleteButton.trigger('click');

      expect(mockFunctions.deleteResult).toHaveBeenCalledWith('session-1');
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
      const wrapper = mount(HistoricalResultsPage);

      const exportJsonButton = wrapper.find('[data-testid="export-json"]');
      await exportJsonButton.trigger('click');

      expect(mockFunctions.exportResults).toHaveBeenCalledWith('json');
    });

    it('should export results in CSV format', async () => {
      const wrapper = mount(HistoricalResultsPage);

      const exportCsvButton = wrapper.find('[data-testid="export-csv"]');
      await exportCsvButton.trigger('click');

      expect(mockFunctions.exportResults).toHaveBeenCalledWith('csv');
    });
  });

  describe('analytics dashboard', () => {
    it('should display progress charts when enabled', () => {
      mockFunctions.getCertificationStats.mockReturnValue({
        lpi: { averageScore: 85, bestScore: 90, totalAttempts: 3 },
        comptia: { averageScore: 70, bestScore: 75, totalAttempts: 2 },
      });

      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="analytics-section"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="progress-chart"]').exists()).toBe(true);
    });

    it('should show certification-specific statistics', async () => {
      mockFunctions.getCertificationStats.mockReturnValue({
        'lpi-linux-essentials': { averageScore: 85, bestScore: 90, totalAttempts: 3 },
      });

      const wrapper = mount(HistoricalResultsPage);

      await wrapper.find('[data-testid="certification-filter"]').setValue('lpi-linux-essentials');

      expect(wrapper.find('[data-testid="certification-stats"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="cert-average-score"]').text()).toBe('85%');
      expect(wrapper.find('[data-testid="cert-best-score"]').text()).toBe('85%');
    });

    it('should display progress over time', () => {
      mockFunctions.getProgressOverTime.mockReturnValue([
        { date: '2024-01-10', score: 65 },
        { date: '2024-01-15', score: 85 },
      ]);

      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="progress-timeline"]').exists()).toBe(true);
    });
  });

  describe('error handling', () => {
    it('should display error message when results fail to load', () => {
      mockError.value = 'Failed to load results';

      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[data-testid="error-message"]').exists()).toBe(true);
      expect(wrapper.find('[data-testid="error-message"]').text()).toContain('Failed to load results');
    });

    it('should provide retry functionality', async () => {
      mockError.value = 'Network error';

      const wrapper = mount(HistoricalResultsPage);

      const retryButton = wrapper.find('[data-testid="retry-button"]');
      expect(retryButton.exists()).toBe(true);

      await retryButton.trigger('click');
      expect(mockFunctions.loadResults).toHaveBeenCalled();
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

      const sortButtons = wrapper.findAll('[data-testid^="sort-by-"]');
      sortButtons.forEach((button) => {
        expect(button.attributes('tabindex')).toBe('0');
      });
    });

    it('should announce dynamic content changes', () => {
      const wrapper = mount(HistoricalResultsPage);

      expect(wrapper.find('[aria-live="polite"]').exists()).toBe(true);
    });
  });
});
