<template>
  <div class="test-session-navigation" tabindex="0" @keydown="handleKeyDown">
    <!-- Progress Bar -->
    <div class="mb-6">
      <div class="flex justify-between items-center mb-2">
        <span
          data-testid="question-counter"
          class="text-sm font-medium text-gray-700"
          :aria-label="`Question ${currentQuestionNumber} of ${session.questions.length}`"
        >
          Question {{ currentQuestionNumber }} of {{ session.questions.length }}
        </span>
        <span
          data-testid="progress-indicator"
          class="text-sm text-gray-500"
          aria-live="polite"
        >
          {{ currentQuestionNumber }} of {{ session.questions.length }}
        </span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-2">
        <div
          data-testid="progress-bar"
          class="bg-primary h-2 rounded-full transition-all duration-300"
          :style="{ width: `${progressPercentage}%` }"
        />
      </div>
    </div>

    <!-- Current Question -->
    <div data-testid="current-question" class="mb-8">
      <CQuestion
        :question="currentQuestion"
        :selected-answer="selectedAnswer"
        @selected="handleAnswerSelected"
      />
    </div>

    <!-- Navigation Controls -->
    <div class="flex justify-between items-center">
      <button
        data-testid="previous-button"
        type="button"
        class="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="isFirstQuestion"
        aria-label="Previous question"
        @click="handlePrevious"
      >
        <svg class="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        Previous
      </button>

      <button
        data-testid="next-button"
        type="button"
        class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="isLastQuestion"
        aria-label="Next question"
        @click="handleNext"
      >
        Next
        <svg class="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TestSession } from '@/types/test-session';
import { computed } from 'vue';
import CQuestion from './c-question.vue';

const props = defineProps<{
  session: TestSession;
}>();

const emit = defineEmits<{
  next: [];
  previous: [];
  answerSelected: [questionHash: string, answer: string];
}>();

// Computed properties
const currentQuestion = computed(() => {
  return props.session.questions[props.session.currentQuestionIndex];
});

const currentQuestionNumber = computed(() => {
  return props.session.currentQuestionIndex + 1;
});

const progressPercentage = computed(() => {
  return (currentQuestionNumber.value / props.session.questions.length) * 100;
});

const isFirstQuestion = computed(() => {
  return props.session.currentQuestionIndex === 0;
});

const isLastQuestion = computed(() => {
  return props.session.currentQuestionIndex === props.session.questions.length - 1;
});

const selectedAnswer = computed(() => {
  if (!currentQuestion.value) {
    return undefined;
  }
  return props.session.answers[currentQuestion.value.hash];
});

// Event handlers
function handleNext() {
  if (!isLastQuestion.value) {
    emit('next');
  }
}

function handlePrevious() {
  if (!isFirstQuestion.value) {
    emit('previous');
  }
}

function handleAnswerSelected(answer: string) {
  if (currentQuestion.value) {
    emit('answerSelected', currentQuestion.value.hash, answer);
  }
}

function handleKeyDown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowRight':
      event.preventDefault();
      handleNext();
      break;
    case 'ArrowLeft':
      event.preventDefault();
      handlePrevious();
      break;
  }
}
</script>
