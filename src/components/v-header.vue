<template>
  <header class="flex justify-between px-4 py-3 bg-primary">
    <div class="flex items-center justify-start">
      <slot name="start" />
    </div>

    <div class="flex items-center justify-center flex-1">
      <slot name="center" />
    </div>

    <div class="flex items-center justify-end">
      <slot name="end" />
    </div>
  </header>
</template>

<script setup lang="ts">
</script>
