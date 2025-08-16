<template>
  <div class="test-session-timer" role="timer">
    <!-- Timer Display -->
    <div
      data-testid="timer-display"
      class="timer-display"
      :class="timerStateClasses"
      :aria-label="`Time remaining: ${formattedTime}`"
    >
      {{ formattedTime }}
    </div>

    <!-- Progress Bar -->
    <div class="timer-progress-container">
      <div
        data-testid="timer-progress"
        class="timer-progress-bar"
        :style="{ width: `${progressPercentage}%` }"
        :aria-label="`${progressPercentage.toFixed(0)}% of time remaining`"
        role="progressbar"
        :aria-valuenow="progressPercentage"
        aria-valuemin="0"
        aria-valuemax="100"
      />
    </div>

    <!-- Screen Reader Announcements -->
    <div aria-live="polite" class="sr-only">
      <span v-if="shouldAnnounceTime">{{ timeAnnouncement }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';

// Props
interface Props {
  totalTimeMs: number;
  isRunning: boolean;
  warningThreshold?: number;
  criticalThreshold?: number;
}

const props = withDefaults(defineProps<Props>(), {
  warningThreshold: 0.25, // 25% of time remaining
  criticalThreshold: 0.1, // 10% of time remaining
});

// Emits
const emit = defineEmits<{
  timeUpdate: [remainingTimeMs: number];
  timeExpired: [];
  elapsedTime: [elapsedTimeMs: number];
}>();

// State
const remainingTimeMs = ref(props.totalTimeMs);
const intervalId = ref<NodeJS.Timeout | null>(null);
const lastAnnouncedMinute = ref(-1);

// Computed
const formattedTime = computed(() => {
  return formatTime(remainingTimeMs.value);
});

const progressPercentage = computed(() => {
  if (props.totalTimeMs === 0) {
    return 0;
  }
  return Math.max(0, (remainingTimeMs.value / props.totalTimeMs) * 100);
});

const timeRatio = computed(() => {
  if (props.totalTimeMs === 0) {
    return 0;
  }
  return remainingTimeMs.value / props.totalTimeMs;
});

const timerStateClasses = computed(() => {
  const classes: string[] = [];

  if (props.isRunning) {
    if (timeRatio.value <= props.criticalThreshold) {
      classes.push('timer-critical');
    } else if (timeRatio.value <= props.warningThreshold) {
      classes.push('timer-warning');
    }
  }

  return classes;
});

const shouldAnnounceTime = computed(() => {
  const currentMinute = Math.floor(remainingTimeMs.value / 60000);
  return currentMinute !== lastAnnouncedMinute.value && remainingTimeMs.value > 0;
});

const timeAnnouncement = computed(() => {
  const minutes = Math.floor(remainingTimeMs.value / 60000);
  if (minutes === 1) {
    return '1 minute remaining';
  } else if (minutes > 1) {
    return `${minutes} minutes remaining`;
  } else if (remainingTimeMs.value <= 30000 && remainingTimeMs.value > 0) {
    const seconds = Math.ceil(remainingTimeMs.value / 1000);
    return `${seconds} seconds remaining`;
  }
  return '';
});

// Methods
function formatTime(timeMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(timeMs / 1000));

  if (totalSeconds >= 3600) {
    // Hours format: HH:MM:SS
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  } else {
    // Minutes format: MM:SS
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}

function startTimer(): void {
  if (intervalId.value) {
    clearInterval(intervalId.value);
  }

  intervalId.value = setInterval(() => {
    if (remainingTimeMs.value > 0) {
      remainingTimeMs.value -= 1000;
      emit('timeUpdate', remainingTimeMs.value);

      // Update announcement tracking
      const currentMinute = Math.floor(remainingTimeMs.value / 60000);
      if (currentMinute !== lastAnnouncedMinute.value) {
        lastAnnouncedMinute.value = currentMinute;
      }

      if (remainingTimeMs.value <= 0) {
        remainingTimeMs.value = 0;
        stopTimer();
        emit('timeExpired');
      }
    }
  }, 1000);
}

function stopTimer(): void {
  if (intervalId.value) {
    clearInterval(intervalId.value);
    intervalId.value = null;
  }
}

// Watchers
watch(() => props.isRunning, (newIsRunning) => {
  if (newIsRunning) {
    startTimer();
  } else {
    stopTimer();
  }
});

watch(() => props.totalTimeMs, (newTotalTime, oldTotalTime) => {
  if (oldTotalTime !== undefined && newTotalTime !== oldTotalTime) {
    // Timer was reset - emit elapsed time
    const elapsedTime = oldTotalTime - remainingTimeMs.value;
    if (elapsedTime > 0) {
      emit('elapsedTime', elapsedTime);
    }
  }

  remainingTimeMs.value = newTotalTime;
  lastAnnouncedMinute.value = -1; // Reset announcement tracking
});

// Lifecycle
onMounted(() => {
  if (props.isRunning) {
    startTimer();
  }
});

onBeforeUnmount(() => {
  stopTimer();
});
</script>

<style scoped>
.test-session-timer {
  @apply flex flex-col items-center space-y-2;
}

.timer-display {
  @apply text-2xl font-mono font-bold text-gray-800 transition-colors duration-300;
}

.timer-display.timer-warning {
  @apply text-yellow-600;
}

.timer-display.timer-critical {
  @apply text-red-600;
}

.timer-progress-container {
  @apply w-full max-w-xs h-2 bg-gray-200 rounded-full overflow-hidden;
}

.timer-progress-bar {
  @apply h-full bg-blue-500 transition-all duration-300;
}

.timer-display.timer-warning + .timer-progress-container .timer-progress-bar {
  @apply bg-yellow-500;
}

.timer-display.timer-critical + .timer-progress-container .timer-progress-bar {
  @apply bg-red-500;
}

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
</style>
