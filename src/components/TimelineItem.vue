<template>
  <!-- One entry of a work log: mono date column, then the role and what shipped -->
  <div
    class="grid gap-x-6 gap-y-2 border-t border-line py-6 first:border-t-0 first:pt-0 last:pb-0"
    :class="stacked ? '' : 'sm:grid-cols-[9rem_1fr]'"
  >
    <p class="font-mono text-xs leading-6 text-muted-foreground">{{ meta }}</p>
    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h4 class="text-[17px] font-medium leading-6">{{ title }}</h4>
        <span v-if="current" class="inline-flex items-center gap-1.5 text-xs text-positive">
          <span class="h-1.5 w-1.5 rounded-full bg-positive" aria-hidden="true"></span>
          Current
        </span>
      </div>
      <p class="mt-1 text-sm text-secondary">{{ subtitle }}</p>
      <ul v-if="highlights.length" class="mt-6 space-y-5">
        <li v-for="(item, i) in highlights" :key="i">
          <p v-if="item.title" class="text-[15px] font-medium leading-6">{{ item.title }}</p>
          <p class="mt-1 text-[15px] leading-relaxed text-secondary">{{ item.text }}</p>
          <span v-if="item.links?.length" class="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            <a v-for="link in item.links" :key="link.url" :href="link.url" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center gap-1 py-1 text-sm font-medium text-foreground underline-offset-4 hover:underline">
              {{ link.label }}
              <BaseIcon name="arrowUpRight" class="h-3 w-3" />
            </a>
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import BaseIcon from './BaseIcon.vue';

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, required: true },
  meta: { type: String, required: true },
  highlights: { type: Array, default: () => [] },
  stacked: { type: Boolean, default: false },
  current: { type: Boolean, default: false }
});
</script>
