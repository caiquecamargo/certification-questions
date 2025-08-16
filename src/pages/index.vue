<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b border-gray-200">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h1 class="text-3xl font-bold text-gray-900">
          Certification Questions
        </h1>
        <p class="mt-2 text-gray-600">
          Prepare for your IT certifications with interactive practice questions
        </p>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="loading" data-testid="loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>

      <!-- Error State -->
      <div v-else-if="error" data-testid="error-state" class="text-center py-12">
        <div class="text-red-600 mb-4">
          <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h2 class="text-lg font-medium text-gray-900 mb-2">
          Failed to load certifications
        </h2>
        <p class="text-gray-600">
          Please try refreshing the page
        </p>
      </div>

      <!-- Empty State -->
      <div v-else-if="certifications.length === 0" data-testid="empty-state" class="text-center py-12">
        <div class="text-gray-400 mb-4">
          <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <h2 class="text-lg font-medium text-gray-900 mb-2">
          No certifications available
        </h2>
        <p class="text-gray-600">
          Check back later for new certification options
        </p>
      </div>

      <!-- Certifications Grid -->
      <div v-else data-testid="certifications-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <router-link
          v-for="certification in certifications"
          :key="certification.id"
          :to="`/certifications/${certification.id}`"
          data-testid="certification-card"
          tabindex="0"
          class="group block bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden border border-gray-200 hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <!-- Image -->
          <div class="aspect-w-16 aspect-h-9 bg-gray-100">
            <img
              :src="certification.image"
              :alt="`${certification.title} certification logo`"
              class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
            >
          </div>

          <!-- Content -->
          <div class="p-6">
            <h2 class="text-xl font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
              {{ certification.title }}
            </h2>

            <p class="mt-2 text-gray-600 text-sm line-clamp-3">
              {{ certification.description }}
            </p>

            <!-- Stats -->
            <div class="mt-4 flex items-center justify-between text-sm text-gray-500">
              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {{ certification.defaultQuestionCount }} questões
              </div>

              <div class="flex items-center">
                <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {{ Math.round(certification.defaultTimeLimit / 60) }} minutos
              </div>
            </div>

            <!-- Call to Action -->
            <div class="mt-4 pt-4 border-t border-gray-100">
              <span class="text-blue-600 font-medium group-hover:text-blue-700 transition-colors duration-300">
                Começar prática →
              </span>
            </div>
          </div>
        </router-link>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import type { CertificationConfig } from '@/types/test-session';
import { onMounted, ref } from 'vue';
import { useCertificationsConfig } from '@/composables/use-certifications-config';

definePage({
  name: 'home',
});

const { getCertifications } = useCertificationsConfig();

const certifications = ref<CertificationConfig[]>([]);
const loading = ref(true);
const error = ref(false);

onMounted(async () => {
  try {
    certifications.value = await getCertifications();
  } catch (err) {
    console.error('Failed to load certifications:', err);
    error.value = true;
  } finally {
    loading.value = false;
  }
});
</script>
