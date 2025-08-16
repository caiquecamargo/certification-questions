<template>
  <section>
    <h1 class="text-2xl font-bold">
      {{ type }}
    </h1>

    <c-question v-if="questions.length" :question="questions[0]" />
  </section>
</template>

<script setup lang="ts">
import type { CertificationQuestion } from '@/types';
import { onMounted, ref } from 'vue';
import { useCertifications } from '@/composables/use-certifications';
import { CertificationTypes } from '@/types/enums';

const { type = CertificationTypes.LPI_LINUX_ESSENTIALS } = defineProps<{
  type?: CertificationTypes;
}>();

definePage({
  name: 'certifications',
  props: true,
});

const certifications = useCertifications(type);
const questions = ref<CertificationQuestion[]>([]);

onMounted(async () => {
  questions.value = await certifications.get();
});
</script>
