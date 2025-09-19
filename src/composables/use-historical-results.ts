import type { TestResult } from '@/types/test-session';
import { computed, ref } from 'vue';

import { useLocalStorage } from './use-local-storage';

export function useHistoricalResults() {
  const localStorage = useLocalStorage();
  const allResults = ref<TestResult[]>([]);
  const error = ref<string | null>(null);
  const activeFilters = ref({
    certificationId: null as string | null,
    dateRange: null as { start: Date; end: Date } | null,
    passStatus: null as boolean | null,
  });
  const sortConfig = ref({
    field: 'date' as 'date' | 'score',
    direction: 'desc' as 'asc' | 'desc',
  });

  const results = computed(() => {
    let filtered = [...allResults.value];

    // Apply filters
    if (activeFilters.value.certificationId) {
      filtered = filtered.filter(r => r.certificationId === activeFilters.value.certificationId);
    }

    if (activeFilters.value.dateRange) {
      const { start, end } = activeFilters.value.dateRange;
      filtered = filtered.filter((r) => {
        const resultDate = new Date(r.completedAt);
        return resultDate >= start && resultDate <= end;
      });
    }

    if (activeFilters.value.passStatus !== null) {
      filtered = filtered.filter(r => r.passed === activeFilters.value.passStatus);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: number;
      let bValue: number;

      if (sortConfig.value.field === 'date') {
        aValue = new Date(a.completedAt).getTime();
        bValue = new Date(b.completedAt).getTime();
      }
      else {
        aValue = a.score;
        bValue = b.score;
      }

      if (sortConfig.value.direction === 'asc') {
        return aValue - bValue;
      }
      else {
        return bValue - aValue;
      }
    });

    return filtered;
  });

  // Load results from localStorage
  const loadResults = (): void => {
    try {
      const stored = localStorage.getTestResults();
      allResults.value = stored;
      error.value = null;
    }
    catch (err) {
      error.value = `Failed to load historical results: ${err instanceof Error ? err.message : 'Unknown error'}`;
      allResults.value = [];
    }
  };

  // Filter functions
  const filterByCertification = (certificationId: string): void => {
    activeFilters.value.certificationId = certificationId;
  };

  const filterByDateRange = (startDate: Date, endDate: Date): void => {
    activeFilters.value.dateRange = { start: startDate, end: endDate };
  };

  const filterByPassStatus = (passed: boolean): void => {
    activeFilters.value.passStatus = passed;
  };

  const clearFilters = (): void => {
    activeFilters.value = {
      certificationId: null,
      dateRange: null,
      passStatus: null,
    };
  };

  // Sort functions
  const sortBy = (field: 'date' | 'score', direction: 'asc' | 'desc'): void => {
    sortConfig.value = { field, direction };
  };

  // Statistics functions
  const getOverallStats = () => {
    const testResults = results.value;
    const totalTests = testResults.length;

    if (totalTests === 0) {
      return {
        totalTests: 0,
        averageScore: 0,
        passRate: 0,
        totalTimeSpent: 0,
        averageTimePerTest: 0,
      };
    }

    const totalScore = testResults.reduce((sum, result) => sum + result.score, 0);
    const passedTests = testResults.filter(result => result.passed).length;
    const totalTimeSpent = testResults.reduce((sum, result) => sum + result.timeSpent, 0);

    return {
      totalTests,
      averageScore: Math.round(totalScore / totalTests),
      passRate: Math.round((passedTests / totalTests) * 100),
      totalTimeSpent,
      averageTimePerTest: Math.round(totalTimeSpent / totalTests),
    };
  };

  const getCertificationStats = (certificationId: string) => {
    const certResults = allResults.value.filter(r => r.certificationId === certificationId);
    const totalTests = certResults.length;

    if (totalTests === 0) {
      return {
        totalTests: 0,
        averageScore: 0,
        passRate: 0,
        bestScore: 0,
        latestScore: 0,
      };
    }

    const totalScore = certResults.reduce((sum, result) => sum + result.score, 0);
    const passedTests = certResults.filter(result => result.passed).length;
    const bestScore = Math.max(...certResults.map(r => r.score));
    const latestResult = certResults.sort((a, b) =>
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    )[0];

    return {
      totalTests,
      averageScore: Math.round(totalScore / totalTests),
      passRate: Math.round((passedTests / totalTests) * 100),
      bestScore,
      latestScore: latestResult.score,
    };
  };

  const getProgressOverTime = (certificationId: string) => {
    return allResults.value
      .filter(r => r.certificationId === certificationId)
      .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
      .map(r => ({
        date: r.completedAt,
        score: r.score,
        passed: r.passed,
      }));
  };

  // Export functions
  const exportResults = (format: 'json' | 'csv'): string => {
    const exportData = results.value;

    if (format === 'json') {
      return JSON.stringify(exportData, null, 2);
    }

    // CSV format
    const headers = [
      'sessionId',
      'certificationId',
      'score',
      'totalQuestions',
      'correctAnswers',
      'timeSpent',
      'completedAt',
      'passed',
    ];

    const csvData = exportData.map(result => [
      result.sessionId,
      result.certificationId,
      result.score.toString(),
      result.totalQuestions.toString(),
      result.correctAnswers.toString(),
      result.timeSpent.toString(),
      result.completedAt.toISOString(),
      result.passed.toString(),
    ]);

    return [headers, ...csvData].map(row => row.join(',')).join('\n');
  };

  // Data management functions
  const deleteResult = (sessionId: string): void => {
    const deleted = localStorage.deleteTestResult(sessionId);
    if (deleted) {
      // Reload the results to reflect the deletion
      loadResults();
    }
  };

  const clearAllResults = (): void => {
    allResults.value = [];
    // Note: This only clears the local state.
    // To clear from localStorage, use localStorage.clearAllData()
  };

  // Initialize
  loadResults();

  return {
    results,
    error,
    // Filtering
    filterByCertification,
    filterByDateRange,
    filterByPassStatus,
    clearFilters,
    // Sorting
    sortBy,
    // Statistics
    getOverallStats,
    getCertificationStats,
    getProgressOverTime,
    // Export
    exportResults,
    // Data management
    deleteResult,
    clearAllResults,
  };
}
