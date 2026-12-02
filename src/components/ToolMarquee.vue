<template>
  <!-- Endless strip of tools; GSAP moves the track, two copies make the loop seamless -->
  <div ref="root" class="relative overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]"
    aria-label="Tools I use">
    <div ref="track" class="flex w-max will-change-transform">
      <ul v-for="copy in 2" :key="copy" class="flex shrink-0 gap-3 pr-3" :aria-hidden="copy === 2 ? 'true' : undefined">
        <li v-for="tool in tools" :key="tool.name"
          class="flex items-center gap-2.5 rounded-full border border-line bg-card py-2 pl-2.5 pr-4 text-sm font-medium">
          <span class="grid h-7 w-7 place-items-center rounded-full bg-surface">
            <svg v-if="tool.path" viewBox="0 0 24 24" class="h-4 w-4 text-secondary" aria-hidden="true">
              <path v-if="tool.stroke" :d="tool.path" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
              <path v-else :d="tool.path" fill="currentColor" />
            </svg>
          </span>
          {{ tool.name }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { logos } from '../data/toolLogos';

const props = defineProps({
  groups: { type: Array, required: true }
});

const tools = computed(() =>
  props.groups.flatMap((g) => g.items.map((name) => ({ name, path: logos[name]?.path, stroke: !!logos[name]?.stroke })))
);

const root = ref(null);
const track = ref(null);
let tween;
let watcher;

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  tween = gsap.to(track.value, { xPercent: -50, duration: 45, ease: 'none', repeat: -1, paused: true });
  // Only animate while the strip is on screen
  watcher = ScrollTrigger.create({
    trigger: root.value,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => (self.isActive ? tween.play() : tween.pause())
  });
  // Slow down while hovered so a name can be read
  track.value.addEventListener('mouseenter', () => gsap.to(tween, { timeScale: 0.2, duration: 0.6 }));
  track.value.addEventListener('mouseleave', () => gsap.to(tween, { timeScale: 1, duration: 0.6 }));
});

onBeforeUnmount(() => {
  watcher?.kill();
  tween?.kill();
});
</script>
