<template>
  <!-- Native download link; the animation only plays on top of it -->
  <a
    ref="root"
    :href="href"
    :download="filename"
    class="btn-primary relative h-9 w-[10.5rem] shrink-0 overflow-hidden px-4 text-sm"
    @click="play"
  >
    <span ref="fill" class="absolute inset-0 origin-left scale-x-0 bg-on-primary/15" aria-hidden="true"></span>
    <span class="relative flex items-center gap-2">
      <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <g v-show="state !== 'done'">
          <path d="M3.75 15.75v2.25A2.25 2.25 0 0 0 6 20.25h12A2.25 2.25 0 0 0 20.25 18v-2.25" />
          <path ref="arrow" d="M12 3.75v11.25m0 0-4.5-4.5M12 15l4.5-4.5" />
        </g>
        <path v-show="state === 'done'" ref="check" d="m4.5 12.75 6 6 9-13.5" pathLength="1" />
      </svg>
      <span ref="label" aria-live="polite">{{ labels[state] }}</span>
    </span>
  </a>
</template>

<script setup>
import { ref, nextTick, onBeforeUnmount } from 'vue';
import { gsap } from 'gsap';

defineProps({
  href: { type: String, required: true },
  filename: { type: String, default: '' }
});

const labels = { idle: 'Download PDF', downloading: 'Downloading…', done: 'Saved' };
const state = ref('idle');

const root = ref(null);
const fill = ref(null);
const arrow = ref(null);
const check = ref(null);
const label = ref(null);
let tl;
let resetTimer;

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const reset = () => {
  state.value = 'idle';
  gsap.set(fill.value, { scaleX: 0 });
};

const play = () => {
  if (state.value !== 'idle') return; // the download still happens; just don't restart the animation

  if (reduced()) {
    state.value = 'done';
    resetTimer = setTimeout(reset, 2000);
    return;
  }

  state.value = 'downloading';
  tl?.kill();
  tl = gsap.timeline({ onComplete: () => (resetTimer = setTimeout(reset, 1800)) });

  tl.to(root.value, { scale: 0.96, duration: 0.1, ease: 'power2.out' })
    .to(root.value, { scale: 1, duration: 0.35, ease: 'back.out(3)' })
    // Arrow drops into the tray twice while the fill sweeps across
    .fromTo(arrow.value, { y: 0, autoAlpha: 1 }, { y: 7, autoAlpha: 0, duration: 0.35, ease: 'power2.in', repeat: 2 }, 0)
    .fromTo(fill.value, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
    .add(async () => {
      gsap.set(arrow.value, { y: 0, autoAlpha: 1 });
      state.value = 'done';
      await nextTick();
      gsap.fromTo(check.value, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' });
      gsap.fromTo(label.value, { y: 6, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'power2.out' });
    })
    .to(fill.value, { autoAlpha: 0, duration: 0.4 }, '+=0.2')
    .set(fill.value, { autoAlpha: 1, scaleX: 0 });
};

onBeforeUnmount(() => {
  tl?.kill();
  clearTimeout(resetTimer);
});
</script>
