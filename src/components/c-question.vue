<template>
  <div class="rounded-xl bg-gray-950 in-data-stack:mt-0 in-data-stack:rounded-none in-[figure]:-mx-1 in-[figure]:-mb-1 in-data-stack:[:first-child>&amp;]:rounded-t-xl in-data-stack:[:first-child>&amp;]:*:rounded-t-xl in-data-stack:[:last-child>&amp;]:rounded-b-xl in-data-stack:[:last-child>&amp;]:*:rounded-b-xl max-w-4xl mx-auto">
    <div class="rounded-xl p-1 text-sm scheme-dark in-data-stack:rounded-none dark:bg-white/5 dark:inset-ring dark:inset-ring-white/10 in-data-stack:dark:inset-ring-0 not-prose">
      <div class="px-3 pt-0.5 pb-1.5 text-xs/5 text-gray-400 dark:text-white/50">
        BASH
      </div>
      <div
        class="p-8"
      >
        <code>
          <fieldset>
            <legend class="text-sm/6 font-semibold text-gray-100">{{ question.question }}</legend>
            <div class="mt-6 space-y-6">
              <div v-for="([option, title], index) in Object.entries(question.options)" :key="index" class="flex items-center">
                <input
                  :id="`${question.hash}-${option}`"
                  name="notification-method"
                  type="radio"
                  :checked="option === selectedOption"
                  class="relative size-4 appearance-none rounded-full border border-gray-300 bg-white before:absolute before:inset-1 before:rounded-full before:bg-white not-checked:before:hidden checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:border-gray-300 disabled:bg-gray-100 disabled:before:bg-gray-400 forced-colors:appearance-auto forced-colors:before:hidden"
                  @change="selectedOption = option"
                >
                <label :for="`${question.hash}-${option}`" class="ml-3 block text-sm/6 font-medium text-gray-100">
                  <strong>{{ option }}</strong> - {{ title }}
                </label>
              </div>
            </div>
          </fieldset>
        </code>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CertificationQuestionWithHash } from '@/types';
import { ref, watch, watchEffect } from 'vue';

const { question, selectedAnswer } = defineProps<{
  question: CertificationQuestionWithHash;
  selectedAnswer?: string;
}>();

const emit = defineEmits<{
  (e: 'selected', selected: string): void;
}>();

const selectedOption = ref<string>();

// Watch for external changes to selectedAnswer
watchEffect(() => {
  selectedOption.value = selectedAnswer;
});

watch(selectedOption, (newValue) => {
  if (newValue) {
    emit('selected', newValue);
  }
});
</script>
