<template>
  <div
    role="main"
    class="max-w-7xl mx-auto p-6 space-y-6"
    aria-label="Test history and analytics"
  >
    <!-- Page Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between">
      <h1
        data-testid="page-title"
        class="text-3xl font-bold text-gray-900"
      >
        Test History & Analytics
      </h1>

      <!-- Export Options -->
      <div
        data-testid="export-section"
        class="mt-4 sm:mt-0 flex gap-2"
      >
        <button
          data-testid="export-json"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          @click="handleExport('json')"
        >
          Export JSON
        </button>
        <button
          data-testid="export-csv"
          class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
          @click="handleExport('csv')"
        >
          Export CSV
        </button>
      </div>
    </div>

    <!-- Error State -->
    <div
      v-if="error"
      data-testid="error-message"
      class="bg-red-50 border border-red-200 rounded-lg p-4"
    >
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <svg class="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
          <span class="text-red-800">{{ error }}</span>
        </div>
        <button
          data-testid="retry-button"
          class="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          @click="$emit('retry')"
        >
          Retry
        </button>
      </div>
    </div>

    <!-- Overall Statistics -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div class="bg-white rounded-lg shadow p-6 text-center">
        <div
          data-testid="total-tests"
          class="text-3xl font-bold text-blue-600"
        >
          {{ overallStats.totalTests }}
        </div>
        <div class="text-sm text-gray-600 mt-1">
          Total Tests
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 text-center">
        <div
          data-testid="average-score"
          class="text-3xl font-bold text-green-600"
        >
          {{ overallStats.averageScore }}%
        </div>
        <div class="text-sm text-gray-600 mt-1">
          Average Score
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 text-center">
        <div
          data-testid="pass-rate"
          class="text-3xl font-bold text-purple-600"
        >
          {{ overallStats.passRate }}%
        </div>
        <div class="text-sm text-gray-600 mt-1">
          Pass Rate
        </div>
      </div>

      <div class="bg-white rounded-lg shadow p-6 text-center">
        <div class="text-3xl font-bold text-indigo-600">
          {{ formatTime(overallStats.averageTimePerTest) }}
        </div>
        <div class="text-sm text-gray-600 mt-1">
          Avg Test Time
        </div>
      </div>
    </div>

    <!-- Filters and Controls -->
    <div
      class="bg-white rounded-lg shadow p-6"
      aria-label="Filter options"
    >
      <h2 class="text-lg font-semibold text-gray-900 mb-4">
        Filter & Sort Results
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Certification Filter -->
        <div>
          <label
            for="certification-filter"
            class="block text-sm font-medium text-gray-700 mb-1"
          >
            Certification
          </label>
          <select
            id="certification-filter"
            v-model="selectedCertification"
            data-testid="certification-filter"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            @change="handleCertificationFilter"
          >
            <option value="">
              All Certifications
            </option>
            <option
              v-for="cert in certifications"
              :key="cert.id"
              :value="cert.id"
            >
              {{ cert.title }}
            </option>
          </select>
        </div>

        <!-- Date Range Filters -->
        <div>
          <label
            for="start-date"
            class="block text-sm font-medium text-gray-700 mb-1"
          >
            Start Date
          </label>
          <input
            id="start-date"
            v-model="startDate"
            data-testid="start-date"
            type="date"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
        </div>

        <div>
          <label
            for="end-date"
            class="block text-sm font-medium text-gray-700 mb-1"
          >
            End Date
          </label>
          <input
            id="end-date"
            v-model="endDate"
            data-testid="end-date"
            type="date"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
        </div>

        <!-- Apply Date Filter Button -->
        <div class="flex items-end">
          <button
            data-testid="apply-date-filter"
            class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            @click="handleDateFilter"
          >
            Apply Date Filter
          </button>
        </div>
      </div>

      <!-- Status and Sort Filters -->
      <div class="mt-4 flex flex-wrap gap-2">
        <button
          data-testid="filter-passed"
          class="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm hover:bg-green-200"
          :class="{ 'bg-green-600 text-white': passFilter === true }"
          @click="handlePassFilter(true)"
        >
          Passed Only
        </button>

        <button
          data-testid="filter-failed"
          class="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm hover:bg-red-200"
          :class="{ 'bg-red-600 text-white': passFilter === false }"
          @click="handlePassFilter(false)"
        >
          Failed Only
        </button>

        <button
          data-testid="sort-by-date"
          class="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm hover:bg-gray-200"
          :class="{ 'bg-gray-600 text-white': sortField === 'date' }"
          @click="handleSort('date')"
        >
          Sort by Date {{ sortField === 'date' ? (sortDirection === 'desc' ? '↓' : '↑') : '' }}
        </button>

        <button
          data-testid="sort-by-score"
          class="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm hover:bg-gray-200"
          :class="{ 'bg-gray-600 text-white': sortField === 'score' }"
          @click="handleSort('score')"
        >
          Sort by Score {{ sortField === 'score' ? (sortDirection === 'desc' ? '↓' : '↑') : '' }}
        </button>

        <button
          data-testid="clear-filters"
          class="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm hover:bg-orange-200"
          @click="handleClearFilters"
        >
          Clear All Filters
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-if="!error && results.length === 0"
      data-testid="empty-state"
      class="bg-white rounded-lg shadow p-12 text-center"
    >
      <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      <h3 class="mt-4 text-lg font-medium text-gray-900">
        No test results found
      </h3>
      <p class="mt-2 text-gray-500">
        Start taking certification tests to see your progress and analytics here.
      </p>
    </div>

    <!-- Results Table -->
    <div
      v-else-if="!error"
      class="bg-white rounded-lg shadow overflow-hidden"
    >
      <div
        data-testid="results-table"
        tabindex="0"
        role="table"
        aria-label="Test results table"
        class="min-w-full divide-y divide-gray-200"
      >
        <!-- Table Header -->
        <div class="bg-gray-50 px-6 py-3">
          <div class="grid grid-cols-6 gap-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            <div>Certification</div>
            <div>Score</div>
            <div>Status</div>
            <div>Questions</div>
            <div>Date</div>
            <div>Actions</div>
          </div>
        </div>

        <!-- Table Body -->
        <div class="bg-white divide-y divide-gray-200">
          <div
            v-for="(result, index) in results"
            :key="result.sessionId"
            :data-testid="`result-row-${index}`"
            class="px-6 py-4 hover:bg-gray-50"
          >
            <div class="grid grid-cols-6 gap-4 items-center">
              <!-- Certification -->
              <div
                data-testid="result-certification"
                class="font-medium text-gray-900"
              >
                {{ getCertificationTitle(result.certificationId) }}
              </div>

              <!-- Score -->
              <div
                data-testid="result-score"
                class="text-2xl font-bold"
                :class="result.passed ? 'text-green-600' : 'text-red-600'"
              >
                {{ result.score }}%
              </div>

              <!-- Status -->
              <div>
                <span
                  data-testid="result-status"
                  class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                  :class="result.passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
                >
                  {{ result.passed ? 'Passed' : 'Failed' }}
                </span>
              </div>

              <!-- Questions -->
              <div class="text-sm text-gray-600">
                {{ result.correctAnswers }}/{{ result.totalQuestions }}
              </div>

              <!-- Date -->
              <div
                data-testid="result-date"
                class="text-sm text-gray-600"
              >
                {{ formatDate(result.completedAt) }}
              </div>

              <!-- Actions -->
              <div class="flex gap-2">
                <button
                  data-testid="view-details"
                  class="px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm hover:bg-blue-200"
                  @click="viewDetails(result)"
                >
                  View Details
                </button>
                <button
                  data-testid="delete-result"
                  class="px-3 py-1 bg-red-100 text-red-800 rounded text-sm hover:bg-red-200"
                  @click="confirmDelete(result.sessionId)"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Analytics Section -->
    <div
      v-if="selectedCertification && !error"
      data-testid="analytics-section"
      class="bg-white rounded-lg shadow p-6"
    >
      <h2 class="text-lg font-semibold text-gray-900 mb-4">
        {{ getCertificationTitle(selectedCertification) }} Analytics
      </h2>

      <!-- Certification-specific stats -->
      <div
        data-testid="certification-stats"
        class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
      >
        <div class="text-center">
          <div
            data-testid="cert-average-score"
            class="text-2xl font-bold text-blue-600"
          >
            {{ certificationStats.averageScore }}%
          </div>
          <div class="text-sm text-gray-600">
            Average Score
          </div>
        </div>

        <div class="text-center">
          <div
            data-testid="cert-best-score"
            class="text-2xl font-bold text-green-600"
          >
            {{ certificationStats.bestScore }}%
          </div>
          <div class="text-sm text-gray-600">
            Best Score
          </div>
        </div>

        <div class="text-center">
          <div class="text-2xl font-bold text-purple-600">
            {{ certificationStats.totalTests }}
          </div>
          <div class="text-sm text-gray-600">
            Total Attempts
          </div>
        </div>

        <div class="text-center">
          <div class="text-2xl font-bold text-indigo-600">
            {{ certificationStats.passRate }}%
          </div>
          <div class="text-sm text-gray-600">
            Pass Rate
          </div>
        </div>
      </div>

      <!-- Progress Chart Placeholder -->
      <div
        data-testid="progress-chart"
        class="h-64 bg-gray-100 rounded-lg flex items-center justify-center"
      >
        <div class="text-gray-500">
          Progress Chart (Coming Soon)
        </div>
      </div>

      <!-- Progress Timeline -->
      <div
        data-testid="progress-timeline"
        class="mt-6"
      >
        <h3 class="text-md font-medium text-gray-900 mb-3">
          Progress Over Time
        </h3>
        <div class="space-y-2">
          <div
            v-for="(progress, index) in progressOverTime"
            :key="index"
            class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div class="text-sm text-gray-600">
              {{ formatDate(progress.date) }}
            </div>
            <div class="flex items-center gap-2">
              <span
                class="text-lg font-semibold"
                :class="progress.passed ? 'text-green-600' : 'text-red-600'"
              >
                {{ progress.score }}%
              </span>
              <span
                class="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                :class="progress.passed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'"
              >
                {{ progress.passed ? 'Passed' : 'Failed' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="showDeleteConfirmation"
      data-testid="delete-confirmation"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="cancelDelete"
    >
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h3 class="text-lg font-medium text-gray-900 mb-4">
          Confirm Deletion
        </h3>
        <p class="text-gray-600 mb-6">
          Are you sure you want to delete this test result? This action cannot be undone.
        </p>
        <div class="flex gap-3 justify-end">
          <button
            class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            @click="cancelDelete"
          >
            Cancel
          </button>
          <button
            data-testid="confirm-delete"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            @click="executeDelete"
          >
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Live announcements for screen readers -->
    <div
      aria-live="polite"
      aria-atomic="true"
      class="sr-only"
    >
      {{ liveAnnouncement }}
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CertificationConfig, TestResult } from '@/types/test-session';
import { computed, onMounted, ref, watch } from 'vue';

import { useCertificationsConfig } from '@/composables/use-certifications-config';
import { useHistoricalResults } from '@/composables/use-historical-results';

// Emit for parent component communication
defineEmits<{
  retry: [];
}>();

// Composables
const {
  results,
  error,
  filterByCertification,
  filterByDateRange,
  filterByPassStatus,
  clearFilters,
  sortBy,
  getOverallStats,
  getCertificationStats,
  getProgressOverTime,
  exportResults,
  deleteResult,
} = useHistoricalResults();

const { getCertifications } = useCertificationsConfig();

// Reactive state
const certifications = ref<CertificationConfig[]>([]);
const selectedCertification = ref<string>('');
const startDate = ref<string>('');
const endDate = ref<string>('');
const passFilter = ref<boolean | null>(null);
const sortField = ref<'date' | 'score'>('date');
const sortDirection = ref<'asc' | 'desc'>('desc');
const showDeleteConfirmation = ref(false);
const deleteSessionId = ref<string>('');
const liveAnnouncement = ref<string>('');

// Load certifications on mount
onMounted(async () => {
  try {
    certifications.value = await getCertifications();
  } catch (error) {
    console.error('Failed to load certifications:', error);
  }
});

// Computed properties
const overallStats = computed(() => getOverallStats());

const certificationStats = computed(() => {
  if (!selectedCertification.value) {
    return {
      totalTests: 0,
      averageScore: 0,
      passRate: 0,
      bestScore: 0,
      latestScore: 0,
    };
  }
  return getCertificationStats(selectedCertification.value);
});

const progressOverTime = computed(() => {
  if (!selectedCertification.value) {
    return [];
  }
  return getProgressOverTime(selectedCertification.value);
});

// Helper functions
function getCertificationTitle(certificationId: string): string {
  const cert = certifications.value.find(c => c.id === certificationId);
  return cert?.title || certificationId;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

function formatTime(milliseconds: number): string {
  const minutes = Math.floor(milliseconds / 60000);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  }
  return `${minutes}m`;
}

// Event handlers
function handleCertificationFilter(): void {
  if (selectedCertification.value) {
    filterByCertification(selectedCertification.value);
    liveAnnouncement.value = `Filtered results for ${getCertificationTitle(selectedCertification.value)}`;
  } else {
    clearFilters();
    liveAnnouncement.value = 'Showing all certification results';
  }
}

function handleDateFilter(): void {
  if (startDate.value && endDate.value) {
    const start = new Date(startDate.value);
    const end = new Date(endDate.value);
    filterByDateRange(start, end);
    liveAnnouncement.value = `Filtered results from ${startDate.value} to ${endDate.value}`;
  }
}

function handlePassFilter(passed: boolean): void {
  if (passFilter.value === passed) {
    passFilter.value = null;
    clearFilters();
    liveAnnouncement.value = 'Showing all results';
  } else {
    passFilter.value = passed;
    filterByPassStatus(passed);
    liveAnnouncement.value = `Showing only ${passed ? 'passed' : 'failed'} results`;
  }
}

function handleSort(field: 'date' | 'score'): void {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'desc' ? 'asc' : 'desc';
  } else {
    sortField.value = field;
    sortDirection.value = 'desc';
  }

  sortBy(sortField.value, sortDirection.value);
  liveAnnouncement.value = `Sorted by ${field} in ${sortDirection.value}ending order`;
}

function handleClearFilters(): void {
  selectedCertification.value = '';
  startDate.value = '';
  endDate.value = '';
  passFilter.value = null;
  clearFilters();
  liveAnnouncement.value = 'All filters cleared';
}

function handleExport(format: 'json' | 'csv'): void {
  const data = exportResults(format);

  // Create download
  const blob = new Blob([data], {
    type: format === 'json' ? 'application/json' : 'text/csv',
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `test-results.${format}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  liveAnnouncement.value = `Results exported as ${format.toUpperCase()}`;
}

function viewDetails(result: TestResult): void {
  // Navigate to detailed view (implement based on routing needs)
  console.log('View details for:', result.sessionId);
}

function confirmDelete(sessionId: string): void {
  deleteSessionId.value = sessionId;
  showDeleteConfirmation.value = true;
}

function cancelDelete(): void {
  showDeleteConfirmation.value = false;
  deleteSessionId.value = '';
}

function executeDelete(): void {
  deleteResult(deleteSessionId.value);
  showDeleteConfirmation.value = false;
  deleteSessionId.value = '';
  liveAnnouncement.value = 'Test result deleted';
}

// Watch for certification stats updates
watch(selectedCertification, () => {
  if (selectedCertification.value) {
    // Update certification-specific analytics
    getCertificationStats(selectedCertification.value);
  }
});
</script>
