<template>
  <article class="card card-interactive group flex flex-col p-2" :class="featured ? 'md:flex-row md:items-stretch' : ''">
    <!-- Screenshot framed as a small browser window -->
    <button
      type="button"
      class="relative block w-full shrink-0 overflow-hidden rounded-[13px] border border-line bg-surface text-left" :class="featured ? 'md:w-[58%]' : ''"
      :aria-label="`View details for ${project.title}`"
      @click="$emit('inspect', project)"
    >
      <span class="flex items-center gap-1.5 border-b border-line bg-card px-3 py-2">
        <span class="h-2 w-2 rounded-full bg-line"></span>
        <span class="h-2 w-2 rounded-full bg-line"></span>
        <span class="h-2 w-2 rounded-full bg-line"></span>
        <span v-if="host" class="ml-2 truncate font-mono text-[11px] text-muted-foreground">{{ host }}</span>
        <span v-if="project.images && project.images.length > 1" class="ml-auto shrink-0 font-mono text-[11px] text-muted-foreground">
          {{ project.images.length }} screens
        </span>
      </span>
      <span class="block aspect-[16/10] overflow-hidden">
        <img
          v-if="project.images && project.images.length"
          :src="project.images[0]"
          :alt="`${project.title} preview`"
          class="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          loading="lazy"
        />
      </span>
    </button>

    <div class="flex flex-1 flex-col px-4 pb-4 pt-5" :class="featured ? 'md:justify-center md:px-8 md:py-8' : ''">
      <p v-if="project.category" class="flex items-center gap-2 text-sm text-muted-foreground">
        <span v-if="featured" class="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-xs">Featured</span>
        {{ project.category }}
      </p>
      <h3 class="mt-1 font-medium" :class="featured ? 'text-xl md:text-[28px] md:leading-tight' : 'text-xl'">{{ project.title }}</h3>
      <p class="mt-3 text-[15px] leading-relaxed text-secondary" :class="featured ? 'line-clamp-4 md:line-clamp-6' : 'line-clamp-3'">{{ project.description }}</p>

      <p class="mt-4 font-mono text-xs leading-5 text-muted-foreground">
        {{ project.technologies.slice(0, 4).join(' · ') }}<span v-if="project.technologies.length > 4"> · +{{ project.technologies.length - 4 }}</span>
      </p>

      <div class="mt-6 flex items-center gap-2 md:mt-auto md:pt-6">
        <button type="button" class="btn-secondary h-10 flex-1 text-sm" @click="$emit('inspect', project)">
          View details
        </button>
        <a
          v-if="project.link && project.link !== '#'"
          :href="project.link"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="`Open ${project.title} live site`"
          class="btn-secondary h-10 w-10 px-0"
        >
          <BaseIcon name="arrowUpRight" class="h-4 w-4" />
        </a>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import BaseIcon from './BaseIcon.vue';

const props = defineProps({
  project: { type: Object, required: true },
  featured: { type: Boolean, default: false }
});

defineEmits(['inspect']);

const host = computed(() => {
  try {
    return new URL(props.project.link).host.replace(/^www\./, '');
  } catch {
    return '';
  }
});
</script>
