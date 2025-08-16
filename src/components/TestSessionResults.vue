<template>
  <div
    role="main"
    class="max-w-4xl mx-auto p-6 space-y-6"
    aria-label="Test session results"
  >
    <!-- Results Summary -->
    <div
      data-testid="results-summary"
      class="bg-white rounded-lg shadow-lg p-6 text-center"
      aria-label="Test results summary"
    >
      <h1 class="text-3xl font-bold text-gray-800 mb-4">
        Test Results
      </h1>

      <!-- Score Display -->
      <div
        data-testid="score-display"
        class="text-6xl font-bold mb-4"
        :class="scoreColorClass"
        aria-describedby="score-description"
      >
        {{ scorePercentage }}%
      </div>

      <!-- Pass/Fail Status -->
      <div
        data-testid="pass-fail-status"
        class="inline-block px-6 py-3 rounded-full text-white font-bold text-xl mb-4"
        :class="statusClass"
      >
        {{ statusText }}
      </div>

      <!-- Time Spent -->
      <div
        data-testid="time-spent"
        class="text-lg text-gray-600 mb-4"
      >
        Time: {{ timeSpentFormatted }}
      </div>

      <!-- Questions Summary -->
      <div
        data-testid="questions-summary"
        class="grid grid-cols-3 gap-4 max-w-md mx-auto"
      >
        <div class="text-center">
          <div
            data-testid="correct-count"
            class="text-2xl font-bold text-green-600"
          >
            {{ correctAnswers }}
          </div>
          <div class="text-sm text-gray-600">
            Correct
          </div>
        </div>
        <div class="text-center">
          <div
            data-testid="incorrect-count"
            class="text-2xl font-bold text-red-600"
          >
            {{ incorrectAnswers }}
          </div>
          <div class="text-sm text-gray-600">
            Incorrect
          </div>
        </div>
        <div class="text-center">
          <div
            data-testid="total-count"
            class="text-2xl font-bold text-gray-800"
          >
            {{ totalQuestions }}
          </div>
          <div class="text-sm text-gray-600">
            Total
          </div>
        </div>
      </div>
    </div>

    <!-- Statistics -->
    <div class="bg-white rounded-lg shadow-lg p-6">
      <h2 class="text-xl font-bold text-gray-800 mb-4">
        Statistics
      </h2>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="text-center p-4 bg-gray-50 rounded-lg">
          <div
            data-testid="accuracy-percentage"
            class="text-2xl font-bold text-blue-600"
          >
            {{ scorePercentage }}%
          </div>
          <div class="text-sm text-gray-600">
            Accuracy
          </div>
        </div>
        <div class="text-center p-4 bg-gray-50 rounded-lg">
          <div
            data-testid="avg-time-per-question"
            class="text-2xl font-bold text-purple-600"
          >
            {{ averageTimePerQuestion }}
          </div>
          <div class="text-sm text-gray-600">
            Avg per Question
          </div>
        </div>
        <div class="text-center p-4 bg-gray-50 rounded-lg">
          <div
            data-testid="completion-rate"
            class="text-2xl font-bold text-indigo-600"
          >
            {{ completionRate }}%
          </div>
          <div class="text-sm text-gray-600">
            Completion
          </div>
        </div>
      </div>

      <!-- Detailed Metrics (optional) -->
      <div
        v-if="showDetailedMetrics"
        class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div class="text-center p-4 bg-gray-50 rounded-lg">
          <div
            data-testid="start-time"
            class="text-lg font-semibold text-gray-800"
          >
            {{ formatTime(session.startTime) }}
          </div>
          <div class="text-sm text-gray-600">
            Start Time
          </div>
        </div>
        <div class="text-center p-4 bg-gray-50 rounded-lg">
          <div
            data-testid="end-time"
            class="text-lg font-semibold text-gray-800"
          >
            {{ formatTime(session.endTime) }}
          </div>
          <div class="text-sm text-gray-600">
            End Time
          </div>
        </div>
        <div class="text-center p-4 bg-gray-50 rounded-lg">
          <div
            data-testid="total-duration"
            class="text-lg font-semibold text-gray-800"
          >
            {{ timeSpentFormatted }}
          </div>
          <div class="text-sm text-gray-600">
            Total Duration
          </div>
        </div>
        <div
          v-if="session.config.timeLimit"
          class="text-center p-4 bg-gray-50 rounded-lg md:col-span-3"
        >
          <div
            data-testid="time-efficiency"
            class="text-lg font-semibold text-gray-800"
          >
            {{ timeEfficiency }}%
          </div>
          <div class="text-sm text-gray-600">
            Time Used
          </div>
        </div>
      </div>
    </div>

    <!-- Question Review -->
    <div
      v-if="showQuestionReview"
      class="bg-white rounded-lg shadow-lg p-6"
    >
      <h2 class="text-xl font-bold text-gray-800 mb-4">
        Question Review
      </h2>
      <div class="space-y-4">
        <div
          v-for="(question, index) in session.questions"
          :key="question.hash"
          data-testid="question-review-item"
          class="border rounded-lg p-4"
          :class="getQuestionReviewClass(question.hash)"
        >
          <div class="flex items-start justify-between mb-2">
            <h3 class="font-semibold text-gray-800">
              Question {{ index + 1 }}
            </h3>
            <div class="flex items-center space-x-2">
              <span
                v-if="isQuestionCorrect(question.hash)"
                class="inline-block w-4 h-4 bg-green-500 rounded-full"
                title="Correct"
              />
              <span
                v-else
                class="inline-block w-4 h-4 bg-red-500 rounded-full"
                title="Incorrect"
              />
            </div>
          </div>

          <p class="text-gray-700 mb-3">
            {{ question.question }}
          </p>

          <div class="space-y-2">
            <div
              v-for="(optionText, optionKey) in question.options"
              :key="optionKey"
              class="flex items-center space-x-2"
            >
              <span
                class="inline-block w-4 h-4 rounded-full border-2"
                :class="getOptionClass(question.hash, optionKey, question.answer)"
              />
              <span
                :class="getOptionTextClass(question.hash, optionKey, question.answer)"
              >
                {{ optionKey.toUpperCase() }}: {{ optionText }}
              </span>
            </div>
          </div>

          <!-- User Answer vs Correct Answer -->
          <div
            v-if="!isQuestionCorrect(question.hash)"
            class="mt-3 p-3 bg-red-50 rounded"
          >
            <div
              data-testid="user-answer"
              class="text-sm answer-incorrect"
            >
              <strong>Your answer:</strong> {{ getUserAnswerDisplay(question.hash) }}
            </div>
            <div
              data-testid="correct-answer"
              class="text-sm text-green-700"
            >
              <strong>Correct answer:</strong> {{ getCorrectAnswerDisplay(question) }}
            </div>
          </div>

          <!-- Explanation -->
          <div
            v-if="session.config.showExplanations"
            data-testid="question-explanation"
            class="mt-3 p-3 bg-blue-50 rounded"
          >
            <p class="text-sm text-blue-800">
              <strong>Explanation:</strong> {{ getQuestionExplanation(question) }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Action Buttons -->
    <div class="flex flex-wrap justify-center gap-4">
      <button
        data-testid="retake-test-btn"
        class="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
        @click="$emit('retakeTest')"
      >
        Retake Test
      </button>

      <button
        v-if="showSaveButton"
        data-testid="save-results-btn"
        class="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
        @click="$emit('saveResults', session)"
      >
        Save Results
      </button>

      <button
        v-if="showShareButton"
        data-testid="share-results-btn"
        class="px-6 py-3 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition-colors"
        @click="$emit('shareResults')"
      >
        Share Results
      </button>

      <button
        data-testid="back-to-home-btn"
        class="px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors"
        @click="$emit('backToHome')"
      >
        Back to Home
      </button>
    </div>

    <!-- Screen Reader Announcements -->
    <div aria-live="polite" class="sr-only">
      Test completed with {{ scorePercentage }}% score. {{ statusText }}.
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TestSession } from '@/types/test-session';

import { computed } from 'vue';

interface Props {
  session: TestSession;
  passThreshold?: number;
  showQuestionReview?: boolean;
  showSaveButton?: boolean;
  showShareButton?: boolean;
  showDetailedMetrics?: boolean;
}

interface Emits {
  (e: 'retakeTest'): void;
  (e: 'saveResults', session: TestSession): void;
  (e: 'shareResults'): void;
  (e: 'backToHome'): void;
}

const props = withDefaults(defineProps<Props>(), {
  passThreshold: 70,
  showQuestionReview: false,
  showSaveButton: false,
  showShareButton: false,
  showDetailedMetrics: false,
});

defineEmits<Emits>();

const answeredQuestions = computed(() => {
  return Object.keys(props.session.answers).length;
});

const correctAnswers = computed(() => {
  let correct = 0;
  for (const [questionHash, userAnswer] of Object.entries(props.session.answers)) {
    const question = props.session.questions.find(q => q.hash === questionHash);
    if (question && userAnswer === question.answer) {
      correct++;
    }
  }
  return correct;
});

const incorrectAnswers = computed(() => {
  return answeredQuestions.value - correctAnswers.value;
});

const totalQuestions = computed(() => {
  return props.session.questions.length;
});

const scorePercentage = computed(() => {
  if (totalQuestions.value === 0)
    return 0;
  return Math.round((correctAnswers.value / totalQuestions.value) * 100);
});

const completionRate = computed(() => {
  if (totalQuestions.value === 0)
    return 0;
  return Math.round((answeredQuestions.value / totalQuestions.value) * 100);
});

const isPassed = computed(() => {
  return scorePercentage.value >= props.passThreshold;
});

const statusText = computed(() => {
  return isPassed.value ? 'PASSED' : 'FAILED';
});

const statusClass = computed(() => {
  return isPassed.value ? 'bg-green-500 status-pass' : 'bg-red-500 status-fail';
});

const scoreColorClass = computed(() => {
  if (scorePercentage.value >= 80)
    return 'text-green-600';
  if (scorePercentage.value >= 60)
    return 'text-yellow-600';
  return 'text-red-600';
});

const timeSpentFormatted = computed(() => {
  if (!props.session.endTime) {
    return 'In progress';
  }

  const startTime = new Date(props.session.startTime);
  const endTime = new Date(props.session.endTime);
  const diffMs = endTime.getTime() - startTime.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);

  if (diffSeconds < 60) {
    return `${diffSeconds}s`;
  }

  const minutes = Math.floor(diffSeconds / 60);
  const seconds = diffSeconds % 60;

  if (minutes < 60) {
    return `${minutes}m ${seconds}s`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}m ${seconds}s`;
});

const averageTimePerQuestion = computed(() => {
  if (!props.session.endTime || answeredQuestions.value === 0) {
    return '0s';
  }

  const startTime = new Date(props.session.startTime);
  const endTime = new Date(props.session.endTime);
  const diffMs = endTime.getTime() - startTime.getTime();
  const avgSeconds = Math.floor(diffMs / 1000 / answeredQuestions.value);

  return `${avgSeconds}s`;
});

const timeEfficiency = computed(() => {
  if (!props.session.config.timeLimit || !props.session.endTime) {
    return 0;
  }

  const startTime = new Date(props.session.startTime);
  const endTime = new Date(props.session.endTime);
  const timeUsed = endTime.getTime() - startTime.getTime();
  const timeAllowed = props.session.config.timeLimit * 1000; // Convert to ms

  return Math.round((timeUsed / timeAllowed) * 100);
});

function isQuestionCorrect(questionHash: string): boolean {
  const userAnswer = props.session.answers[questionHash];
  const question = props.session.questions.find(q => q.hash === questionHash);
  return question ? userAnswer === question.answer : false;
}

function getQuestionReviewClass(questionHash: string): string {
  return isQuestionCorrect(questionHash) ? 'answer-correct border-green-200 bg-green-50' : 'answer-incorrect border-red-200 bg-red-50';
}

function getOptionClass(questionHash: string, optionKey: string, correctAnswer: string): string {
  const userAnswer = props.session.answers[questionHash];
  const isCorrectOption = optionKey === correctAnswer;
  const isUserChoice = optionKey === userAnswer;

  if (isCorrectOption) {
    return 'bg-green-500 border-green-500';
  }
  if (isUserChoice && !isCorrectOption) {
    return 'bg-red-500 border-red-500';
  }
  return 'border-gray-300';
}

function getOptionTextClass(questionHash: string, optionKey: string, correctAnswer: string): string {
  const userAnswer = props.session.answers[questionHash];
  const isCorrectOption = optionKey === correctAnswer;
  const isUserChoice = optionKey === userAnswer;

  if (isCorrectOption) {
    return 'font-semibold text-green-700';
  }
  if (isUserChoice && !isCorrectOption) {
    return 'font-semibold text-red-700';
  }
  return 'text-gray-700';
}

function getUserAnswerDisplay(questionHash: string): string {
  const userAnswer = props.session.answers[questionHash];
  const question = props.session.questions.find(q => q.hash === questionHash);
  if (!question || !userAnswer)
    return 'No answer';

  const optionText = question.options[userAnswer as keyof typeof question.options];
  return `${userAnswer.toUpperCase()}: ${optionText}`;
}

function getCorrectAnswerDisplay(question: { answer: string; options: Record<string, string> }): string {
  const optionText = question.options[question.answer as keyof typeof question.options];
  return `${question.answer.toUpperCase()}: ${optionText}`;
}

function getQuestionExplanation(question: any): string {
  // For now, return a placeholder since explanation is not in the current question type
  return `The correct answer is ${question.answer.toUpperCase()}.`;
}

function formatTime(date: Date | undefined): string {
  if (!date)
    return 'N/A';
  return new Date(date).toLocaleTimeString();
}
</script>

<style scoped>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.answer-correct {
  /* Additional styles for correct answers */
}

.answer-incorrect {
  /* Additional styles for incorrect answers */
}

.status-pass {
  /* Additional styles for pass status */
}

.status-fail {
  /* Additional styles for fail status */
}
</style>
