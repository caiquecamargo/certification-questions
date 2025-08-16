<template>
  <section class="max-w-4xl mx-auto p-6">
    <!-- Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">
        {{ type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) }}
      </h1>
      <p class="text-gray-600">
        Practice exam questions
      </p>
    </div>

    <!-- Configuration Form -->
    <div v-if="!testSession" class="mb-8">
      <TestConfigurationForm
        :certification-id="type"
        @start-test="handleStartTest"
      />
    </div>

    <!-- Test Session -->
    <div v-else-if="testSession">
      <TestSessionNavigation
        :session="testSession"
        @next="handleNext"
        @previous="handlePrevious"
        @answer-selected="handleAnswerSelected"
      />

      <!-- Complete Test Button -->
      <div v-if="isLastQuestion" class="mt-8 text-center">
        <button
          type="button"
          class="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          @click="handleCompleteTest"
        >
          Complete Test
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      <p class="mt-2 text-gray-600">
        Loading test session...
      </p>
    </div>

    <!-- Error State -->
    <div v-if="error" class="bg-red-50 border border-red-200 rounded-md p-4">
      <div class="flex">
        <div class="flex-shrink-0">
          <svg class="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
          </svg>
        </div>
        <div class="ml-3">
          <h3 class="text-sm font-medium text-red-800">
            Error
          </h3>
          <div class="mt-2 text-sm text-red-700">
            {{ error }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { TestConfig } from '@/types/test-session';
import { computed } from 'vue';
import TestConfigurationForm from '@/components/test-configuration-form.vue';
import TestSessionNavigation from '@/components/test-session-navigation.vue';
import { useTestSession } from '@/composables/use-test-session';
import { CertificationTypes } from '@/types/enums';

const { type = CertificationTypes.LPI_LINUX_ESSENTIALS } = defineProps<{
  type?: CertificationTypes;
}>();

definePage({
  name: 'certifications',
  props: true,
});

// Test session management
const {
  session: testSession,
  isLoading,
  error,
  canNavigateNext,
  canNavigatePrevious,
  createSession,
  navigateNext,
  navigatePrevious,
  selectAnswer,
  completeSession,
} = useTestSession();

// Computed properties
const isLastQuestion = computed(() => {
  if (!testSession.value) {
    return false;
  }
  return testSession.value.currentQuestionIndex === testSession.value.questions.length - 1;
});

// Event handlers
async function handleStartTest(config: TestConfig) {
  try {
    await createSession(config);
  }
  catch (err) {
    console.error('Failed to start test:', err);
  }
}

function handleNext() {
  if (canNavigateNext.value) {
    navigateNext();
  }
}

function handlePrevious() {
  if (canNavigatePrevious.value) {
    navigatePrevious();
  }
}

function handleAnswerSelected(questionHash: string, answer: string) {
  selectAnswer(questionHash, answer);
}

function handleCompleteTest() {
  completeSession();
  // TODO: Navigate to results page
  console.log('Test completed!', testSession.value);
}
</script>
