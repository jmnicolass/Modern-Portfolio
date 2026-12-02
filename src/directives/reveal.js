// v-reveal: GSAP ScrollTrigger rise-in as an element enters the viewport.
// v-reveal="100" adds a 100ms delay. Skipped entirely for reduced-motion users.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default {
  mounted(el, binding) {
    if (reduced()) return;
    el._reveal = gsap.from(el, {
      y: 32,
      autoAlpha: 0,
      duration: 0.9,
      ease: 'power3.out',
      delay: (Number(binding.value) || 0) / 1000,
      clearProps: 'transform,opacity,visibility',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  },
  unmounted(el) {
    el._reveal?.scrollTrigger?.kill();
    el._reveal?.kill();
  }
};
