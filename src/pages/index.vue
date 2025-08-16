<template>
  <div>
    <h1 class="text-center text-2xl mt-8 mb-4">
      Certificações disponíveis
    </h1>

    <section class="mx-12">
      <div
        v-for="certification of config"
        :key="certification.slug"
        class="flex flex-col w-96 h-120 p-8 rounded-4xl border-2 bg-gray-100 shadow hover:shadow-2xl cursor-pointer transition-shadow duration-300"
        @click="$router.push({ name: 'certifications', params: { type: certification.slug } })"
      >
        <h2 class="text-2xl font-bold mb-4">
          {{ certification.title }}
        </h2>
        <p class="mb-4 leading-relaxed">
          {{ certification.description }}
        </p>
        <div class="relative flex-1 flex items-center justify-center mb-4">
          <img class="absolute w-full h-auto" :src="certification.image" :alt="certification.title">
        </div>
        <a class="hover:underline" rel="noopener noreferrer" target="_blank" :href="certification.url">Saiba mais</a>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import config from '@/content/certifications-config.json';

definePage({
  name: 'home',
});
</script>
