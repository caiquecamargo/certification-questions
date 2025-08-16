<template>
  <v-header>
    <template #center>
      <nav>
        <ul class="flex space-x-4">
          <li v-for="item in menu" :key="item.name">
            <router-link class="uppercase bold hover:text-white transition-color duration-150" :to="{ name: item.name }">
              {{ item.title }}
            </router-link>
          </li>
        </ul>
      </nav>
    </template>
  </v-header>
</template>

<script setup lang="ts">
import type { MenuItem } from '@/types';

const menu: MenuItem[] = [
  { title: 'Início', name: 'home' },
  { title: 'Certificações', name: 'certifications' },
];
</script>
