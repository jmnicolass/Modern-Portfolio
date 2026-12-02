<template>
  <!-- Stacked: heading above content. Aside: heading in a sticky left column on large screens. -->
  <section :aria-labelledby="headingId" class="py-16 sm:py-24"
    :class="aside ? 'lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12' : ''">
    <div v-reveal :class="aside ? 'mb-10 lg:sticky lg:top-28 lg:mb-0 lg:self-start' : 'mb-10 max-w-2xl'">
      <p v-if="index" class="font-mono text-xs text-muted-foreground">{{ index }} / {{ shortTitle }}</p>
      <h2 :id="headingId" class="mt-3 text-balance text-[32px] font-semibold leading-[1.12] tracking-[-0.025em]"
        :class="aside ? 'sm:text-[34px]' : 'sm:text-[40px]'">{{ title }}</h2>
      <p v-if="description" class="mt-3 text-pretty text-secondary" :class="aside ? 'text-base' : 'text-lg'">{{ description }}</p>
    </div>
    <div class="min-w-0">
      <slot />
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  index: { type: String, default: '' },
  aside: { type: Boolean, default: false },
  label: { type: String, default: '' }
});

const shortTitle = computed(() => props.label || props.title.split(' ')[0]);

const headingId = computed(
  () => 'section-' + props.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
);
</script>
