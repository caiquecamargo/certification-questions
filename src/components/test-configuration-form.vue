<template>
  <div data-testid="test-config-form" class="max-w-4xl mx-auto p-6 space-y-8">
    <!-- Loading State -->
    <div v-if="loading" data-testid="loading-state" class="flex justify-center items-center py-12">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      <span class="ml-3 text-gray-600">Loading configuration...</span>
    </div>

    <!-- Error State -->
    <div v-else-if="error" data-testid="error-state" class="text-center py-12">
      <div class="text-red-600 mb-4">
        <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <h2 class="text-lg font-medium text-gray-900 mb-2">
        Failed to load configuration
      </h2>
      <p class="text-gray-600">
        Please try refreshing the page
      </p>
    </div>

    <!-- Configuration Form -->
    <form v-else class="space-y-8" @submit.prevent="handleStartTest">
      <!-- Header -->
      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-900">
          Test Configuration
        </h1>
        <p class="mt-2 text-gray-600">
          Customize your test settings for optimal practice
        </p>
      </div>

      <!-- Validation Errors -->
      <div v-if="!isValidConfig && validationErrors.length > 0" role="alert" class="bg-red-50 border border-red-200 rounded-md p-4">
        <div class="flex">
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
          <div class="ml-3">
            <h3 class="text-sm font-medium text-red-800">
              Please fix the following issues:
            </h3>
            <ul class="mt-2 text-sm text-red-700 list-disc list-inside">
              <li v-for="validationError in validationErrors" :key="validationError" data-testid="validation-error">
                {{ validationError }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Question Count Section -->
      <section data-testid="question-count-section" class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <label for="question-count" class="text-lg font-medium text-gray-900">
              Number of Questions
            </label>
            <p class="text-sm text-gray-600">
              Choose how many questions you want to practice
            </p>
          </div>
        </div>

        <div class="space-y-4">
          <!-- Question Count Input -->
          <div class="flex items-center space-x-4">
            <input
              id="question-count"
              data-testid="question-count-input"
              type="number"
              min="1"
              max="100"
              class="block w-24 rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
              :value="config?.questionCount"
              @input="handleQuestionCountChange"
            >
            <span class="text-gray-700">questions</span>
          </div>

          <!-- Preset Options -->
          <div class="flex flex-wrap gap-2">
            <button
              v-for="preset in questionPresets"
              :key="preset"
              :data-testid="`preset-questions-${preset}`"
              type="button"
              class="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              :class="{ 'bg-primary text-white': config?.questionCount === preset }"
              @click="updateQuestionCount(preset)"
            >
              {{ preset }}
            </button>
          </div>
        </div>
      </section>

      <!-- Time Limit Section -->
      <section data-testid="time-limit-section" class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="flex items-center justify-between mb-4">
          <div>
            <label for="time-limit" class="text-lg font-medium text-gray-900">
              Time Limit
            </label>
            <p class="text-sm text-gray-600">
              Set how long you want to spend on the test
            </p>
          </div>
          <div data-testid="time-display" class="text-sm text-gray-500">
            {{ formatTime(config?.timeLimit || 0) }}
          </div>
        </div>

        <div class="space-y-4">
          <!-- Time Limit Input -->
          <div class="flex items-center space-x-4">
            <input
              id="time-limit"
              data-testid="time-limit-input"
              type="number"
              min="5"
              max="180"
              class="block w-24 rounded-md border-gray-300 shadow-sm focus:border-primary focus:ring-primary sm:text-sm"
              :value="Math.round((config?.timeLimit || 0) / 60)"
              @input="handleTimeLimitChange"
            >
            <span class="text-gray-700">minutes</span>
          </div>

          <!-- Preset Time Options -->
          <div class="flex flex-wrap gap-2">
            <button
              v-for="preset in timePresets"
              :key="preset"
              :data-testid="`preset-time-${preset}`"
              type="button"
              class="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              :class="{ 'bg-primary text-white': config?.timeLimit === preset * 60 }"
              @click="updateTimeLimit(preset * 60)"
            >
              {{ preset }}m
            </button>
          </div>
        </div>
      </section>

      <!-- Question Filter Section -->
      <section data-testid="question-filter-section" class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="mb-4">
          <h3 class="text-lg font-medium text-gray-900">
            Question Selection
          </h3>
          <p class="text-sm text-gray-600">
            Choose which questions to include in your test
          </p>
        </div>

        <div class="space-y-4">
          <div
            v-for="filterOption in filterOptions"
            :key="filterOption.value"
            class="flex items-start space-x-3"
          >
            <input
              :id="`filter-${filterOption.value}`"
              :data-testid="`filter-${filterOption.value}`"
              :value="filterOption.value"
              :checked="config?.filter === filterOption.value"
              name="question-filter"
              type="radio"
              class="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
              @change="handleFilterChange"
            >
            <div class="flex-1">
              <label :for="`filter-${filterOption.value}`" class="text-sm font-medium text-gray-900">
                {{ filterOption.label }}
              </label>
              <p :data-testid="`filter-description-${filterOption.value}`" class="text-sm text-gray-600">
                {{ filterOption.description }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Additional Options Section -->
      <section data-testid="options-section" class="bg-white rounded-lg border border-gray-200 p-6">
        <div class="mb-4">
          <h3 class="text-lg font-medium text-gray-900">
            Additional Options
          </h3>
          <p class="text-sm text-gray-600">
            Customize your test experience
          </p>
        </div>

        <div class="space-y-4">
          <!-- Shuffle Questions -->
          <div class="flex items-center">
            <input
              id="shuffle-questions"
              data-testid="shuffle-questions-checkbox"
              type="checkbox"
              class="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
              :checked="config?.shuffleQuestions"
              @change="handleShuffleChange"
            >
            <label for="shuffle-questions" class="ml-3 text-sm text-gray-900">
              Shuffle question order
            </label>
          </div>

          <!-- Show Explanations -->
          <div class="flex items-center">
            <input
              id="show-explanations"
              data-testid="show-explanations-checkbox"
              type="checkbox"
              class="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
              :checked="config?.showExplanations"
              @change="handleExplanationsChange"
            >
            <label for="show-explanations" class="ml-3 text-sm text-gray-900">
              Show explanations after each question
            </label>
          </div>
        </div>
      </section>

      <!-- Form Actions -->
      <div class="flex justify-between items-center pt-6">
        <button
          data-testid="reset-button"
          type="button"
          class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          @click="resetToDefaults"
        >
          Reset to Defaults
        </button>

        <button
          data-testid="start-test-button"
          :disabled="!isValidConfig"
          type="submit"
          class="px-6 py-3 text-base font-medium text-white bg-primary rounded-md hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Start Test
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import type { QuestionFilter, TestConfig } from '@/types/test-session';

import { useTestConfiguration } from '@/composables/use-test-configuration';

// Props
interface Props {
  certificationId: string;
}

// Emits
interface Emits {
  startTest: [config: TestConfig];
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// Composables
const {
  config,
  loading,
  error,
  isValidConfig,
  validationErrors,
  updateQuestionCount,
  updateTimeLimit,
  updateFilter,
  updateShuffleQuestions,
  updateShowExplanations,
  resetToDefaults,
} = useTestConfiguration(props.certificationId);

// Presets
const questionPresets = [10, 20, 30, 50, 75, 100];
const timePresets = [15, 30, 45, 60, 90, 120];

// Filter options
const filterOptions = [
  {
    value: 'all' as QuestionFilter,
    label: 'All Questions',
    description: 'Practice with all available questions',
  },
  {
    value: 'new' as QuestionFilter,
    label: 'New Questions Only',
    description: 'Only questions you haven\'t answered before',
  },
  {
    value: 'repeated' as QuestionFilter,
    label: 'Repeated Questions',
    description: 'Questions you\'ve answered before',
  },
  {
    value: 'correct' as QuestionFilter,
    label: 'Previously Correct',
    description: 'Questions you answered correctly before',
  },
  {
    value: 'incorrect' as QuestionFilter,
    label: 'Previously Incorrect',
    description: 'Questions you answered incorrectly before',
  },
];

// Methods
function handleQuestionCountChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const count = Number.parseInt(target.value, 10);
  if (!Number.isNaN(count)) {
    updateQuestionCount(count);
  }
}

function handleTimeLimitChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const minutes = Number.parseInt(target.value, 10);
  if (!Number.isNaN(minutes)) {
    updateTimeLimit(minutes * 60); // Convert to seconds
  }
}

function handleFilterChange(event: Event) {
  const target = event.target as HTMLInputElement;
  updateFilter(target.value as QuestionFilter);
}

function handleShuffleChange(event: Event) {
  const target = event.target as HTMLInputElement;
  updateShuffleQuestions(target.checked);
}

function handleExplanationsChange(event: Event) {
  const target = event.target as HTMLInputElement;
  updateShowExplanations(target.checked);
}

function handleStartTest() {
  if (config.value && isValidConfig.value) {
    emit('startTest', config.value);
  }
}

function formatTime(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} minutes`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0
    ? `${hours}h ${remainingMinutes}m`
    : `${hours} hour${hours === 1 ? '' : 's'}`;
}
</script>
