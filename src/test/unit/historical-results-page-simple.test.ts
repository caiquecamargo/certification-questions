import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

import HistoricalResultsPage from '@/pages/historical-results.vue';

// Mock the composable first
const mockUseHistoricalResults = vi.fn(() => ({
  results: ref([]),
  filteredResults: ref([]),
  error: ref(null),
  loading: ref(false),
  statistics: ref({
    totalTests: 0,
    averageScore: 0,
    passRate: 0,
    totalQuestions: 0,
    correctAnswers: 0,
    recentTestsCount: 0,
  }),
  certificationTypes: ref([]),
  sortDirection: ref('desc'),
  sortBy: ref('date'),
  filters: ref({
    certification: '',
    dateFrom: '',
    dateTo: '',
    passOnly: false,
  }),
  filterByCertification: vi.fn(),
  filterByDateRange: vi.fn(),
  filterByPassOnly: vi.fn(),
  filterByPassStatus: vi.fn(),
  sortResults: vi.fn(),
  exportResults: vi.fn(),
  clearFilters: vi.fn(),
  loadResults: vi.fn(),
  getOverallStats: vi.fn(() => ({
    totalTests: 0,
    averageScore: 0,
    passRate: 0,
    totalTimeSpent: 0,
    averageTimePerTest: 0,
  })),
  getCertificationStats: vi.fn(),
  getProgressOverTime: vi.fn(),
  deleteResult: vi.fn(),
}));

vi.mock('@/composables/use-historical-results', () => ({
  useHistoricalResults: mockUseHistoricalResults,
}));

describe('historicalResultsPage component - basic test', () => {
  it('should mount successfully', () => {
    const wrapper = mount(HistoricalResultsPage);
    expect(wrapper.exists()).toBe(true);
  });

  it('should render the page title', () => {
    const wrapper = mount(HistoricalResultsPage);
    expect(wrapper.find('[data-testid="page-title"]').text()).toBe('Test History & Analytics');
  });
});
