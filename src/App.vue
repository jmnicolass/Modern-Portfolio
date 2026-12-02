<template>
  <div class="min-h-screen overflow-x-clip text-foreground">
    <div class="aurora" aria-hidden="true"></div>
    <!-- Resume modal -->
    <BaseModal
      :open="showResumeModal"
      eyebrow="Résumé"
      :title="profile.name"
      panel-class="max-w-5xl h-[90vh]"
      body-class="h-[calc(90vh-77px)] bg-background"
      @close="showResumeModal = false"
    >
      <template #header-actions>
        <DownloadButton :href="resumePdfUrl" filename="Jan_Marco_Nicolas_Resume.pdf" />
      </template>
      <iframe :src="resumePdfUrl" class="h-full w-full" frameborder="0" type="application/pdf" title="Résumé"></iframe>
    </BaseModal>

    <!-- Project modal -->
    <BaseModal
      :open="showProjectModal"
      :eyebrow="selectedProject?.category"
      :title="selectedProject?.title"
      panel-class="max-w-3xl"
      @close="showProjectModal = false"
    >
      <div class="space-y-7">
        <p class="max-w-prose text-[17px] leading-relaxed text-secondary">{{ selectedProject?.description }}</p>

        <div v-if="selectedProject?.images" class="space-y-3">
          <div class="flex items-baseline justify-between">
            <h4 class="text-sm font-medium">Screens</h4>
            <span class="font-mono text-xs text-muted-foreground">{{ selectedProject.images.length }} {{ selectedProject.images.length === 1 ? 'image' : 'images' }}</span>
          </div>
          <div class="group/gallery relative">
            <div ref="galleryContainer" class="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-1">
              <button v-for="(img, index) in selectedProject.images" :key="index"
                class="aspect-video w-72 flex-shrink-0 cursor-zoom-in snap-center overflow-hidden rounded-xl border border-line bg-surface"
                :aria-label="`Open screen ${index + 1} full size`"
                @click="openFullscreenImage(img)">
                <img :src="img" class="h-full w-full object-cover object-top" :alt="`${selectedProject.title} screen ${index + 1}`" />
              </button>
            </div>
            <template v-if="selectedProject.images.length > 2">
              <button @click="scrollLeft"
                class="absolute left-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-foreground text-background opacity-0 transition-opacity group-hover/gallery:opacity-100 md:grid"
                aria-label="Scroll gallery left">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button @click="scrollRight"
                class="absolute right-2 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-foreground text-background opacity-0 transition-opacity group-hover/gallery:opacity-100 md:grid"
                aria-label="Scroll gallery right">
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </template>
          </div>
        </div>

        <div>
          <h4 class="mb-3 text-sm font-medium">Built with</h4>
          <div class="flex flex-wrap gap-2">
            <TechTag v-for="tech in selectedProject?.technologies" :key="tech">{{ tech }}</TechTag>
          </div>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row">
          <a v-if="selectedProject?.link && selectedProject.link !== '#'" :href="selectedProject.link" target="_blank"
            rel="noopener noreferrer"
            class="btn-primary flex-1">
            Visit live site
          </a>
          <button @click="showProjectModal = false"
            class="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </BaseModal>

    <!-- Certificate modal -->
    <BaseModal
      :open="showCertificateModal"
      :eyebrow="selectedCertificate?.organization"
      :title="selectedCertificate?.title"
      panel-class="max-w-4xl"
      @close="showCertificateModal = false"
    >
      <img :src="selectedCertificate?.image" :alt="selectedCertificate?.title"
        class="h-auto w-full rounded-xl border border-line bg-background" />
      <a v-if="selectedCertificate?.verifyLink" :href="selectedCertificate?.verifyLink" target="_blank"
        rel="noopener noreferrer"
        class="btn-primary mt-5">
        Verify credential
      </a>
    </BaseModal>

    <!-- Fullscreen image viewer -->
    <Transition name="modal">
      <div v-if="showFullscreenModal"
        class="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 p-4 md:p-12"
        role="dialog" aria-modal="true"
        @click="showFullscreenModal = false">
        <button @click="showFullscreenModal = false"
          class="absolute right-6 top-6 z-10 grid h-11 w-11 place-items-center rounded-full bg-white text-black transition-opacity hover:opacity-80"
          aria-label="Close full-size image">
          <span class="text-2xl leading-none">&times;</span>
        </button>
        <div class="flex h-full w-full items-center justify-center" @click.stop>
          <img :src="selectedFullscreenImage" alt="" class="max-h-full max-w-full rounded-xl object-contain animate-scale-in" />
        </div>
      </div>
    </Transition>

    <!-- Top bar: floating, turns to glass once the page scrolls -->
    <header class="sticky top-3 z-30 px-3 sm:top-4 sm:px-5">
      <div
        class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-2xl pl-3 pr-2 transition-[background-color,box-shadow] sm:pl-4"
        :class="scrolled ? 'glass-strong' : 'border border-transparent'"
      >
        <a href="#top" class="flex min-w-0 items-center gap-2.5 text-[15px] font-medium" :aria-label="`${profile.name}, back to top`">
          <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary text-xs font-semibold text-on-primary" aria-hidden="true">JM</span>
          <span class="truncate">{{ profile.name }}</span>
        </a>
        <nav class="hidden items-center gap-1 rounded-xl border border-line bg-card/70 p-1 md:flex" aria-label="Sections">
          <a v-for="link in navLinks" :key="link.href" :href="link.href"
            class="rounded-lg px-3 py-1.5 text-sm text-secondary transition-colors hover:bg-surface hover:text-foreground">{{ link.label }}</a>
        </nav>
        <div class="flex shrink-0 items-center gap-1.5">
          <button type="button" @click="darkMode = !darkMode"
            class="grid h-9 w-9 place-items-center rounded-lg text-secondary transition-colors hover:bg-surface hover:text-foreground"
            :aria-label="darkMode ? 'Switch to light mode' : 'Switch to dark mode'">
            <svg v-if="darkMode" class="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m0 14v2m9-9h-2M5 12H3m15.364-6.364-1.414 1.414M7.05 16.95l-1.414 1.414m12.728 0-1.414-1.414M7.05 7.05 5.636 5.636M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" />
            </svg>
            <svg v-else class="h-[18px] w-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>
          <button type="button" class="btn-primary h-9 px-4 text-sm" @click="openResumeModal">Résumé</button>
        </div>
      </div>
    </header>

    <main id="top" class="mx-auto max-w-6xl px-4 sm:px-6">
      <!-- Hero: text on the page, portrait in a frame with two floating glass chips -->
      <section class="relative isolate grid items-center gap-14 pb-12 pt-10 sm:pt-16 lg:min-h-[calc(100svh-6rem)] lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:pb-16 lg:pt-6"
        aria-labelledby="hero-title">
        <div class="watermark pointer-events-none absolute bottom-0 left-1/2 -z-10 w-screen -translate-x-1/2 select-none overflow-hidden text-center" aria-hidden="true">
          <span data-watermark class="block translate-y-[18%]">Marco</span>
        </div>
        <div>
          <p data-hero="fade" class="inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 text-sm text-secondary">
            <span class="relative flex h-2 w-2" aria-hidden="true">
              <span data-ping class="absolute inset-0 rounded-full bg-positive"></span>
              <span class="relative h-2 w-2 rounded-full bg-positive"></span>
            </span>
            Open to full-time roles
          </p>
          <h1 id="hero-title" class="mt-6 text-[42px] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[56px] xl:text-[60px]" :aria-label="heroWords.map((w) => w.text).join(' ')">
            <span v-for="(word, i) in heroWords" :key="i" class="mr-[0.22em] inline-block overflow-hidden pb-[0.1em] align-top last:mr-0" aria-hidden="true">
              <span data-word class="inline-block" :class="word.accent ? 'text-accent' : ''">{{ word.text }}</span>
            </span>
          </h1>
          <p data-hero="fade" class="mt-5 max-w-[36rem] text-pretty text-lg leading-[1.6] text-secondary">
            I'm {{ profile.preferredName }}, a {{ profile.title.toLowerCase() }} shipping production software since 2024. I work from the database to the interface with Vue, React and Laravel, and I build AI-assisted workflows that help teams plan, test and review every change.
          </p>
          <div data-hero="fade" class="mt-8 flex flex-wrap gap-3">
            <button type="button" class="btn-primary" @click="openResumeModal">View résumé</button>
            <a href="#work" class="btn-secondary">See my work</a>
          </div>
          <p data-hero="fade" class="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
            <BaseIcon name="mapPin" class="h-4 w-4 shrink-0" />
            {{ profile.location }}
          </p>
        </div>

        <figure data-hero="portrait" class="relative mx-auto w-full max-w-[25rem] lg:max-w-none">
          <div class="card rounded-[28px] p-2">
            <div class="overflow-hidden rounded-[21px]">
              <img
                data-parallax
                :src="profileImageUrl"
                :alt="`Portrait of ${profile.name}`"
                class="aspect-[4/5] w-full scale-[1.1] object-cover object-top will-change-transform"
                draggable="false"
                fetchpriority="high"
              />
            </div>
          </div>

          <!-- Now / Latest sit under the photo so nothing covers the face -->
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            <div data-chip class="card flex items-center gap-3 rounded-2xl p-2 pr-4">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface text-secondary" aria-hidden="true">
                <BaseIcon name="briefcase" class="h-[18px] w-[18px]" />
              </span>
              <span class="min-w-0">
                <span class="block font-mono text-[11px] text-muted-foreground">Now</span>
                <span class="block truncate text-sm font-medium">{{ workLog[0].title }}</span>
              </span>
            </div>
            <!-- GSAP animates the wrapper so it never fights the card's CSS hover transition -->
            <div data-chip>
            <button type="button"
              class="card card-interactive group flex w-full items-center gap-3 rounded-2xl p-2 pr-4 text-left"
              @click="openProjectModal(latestProject)">
              <span class="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-line bg-surface">
                <img :src="latestProject.images[0]" alt="" class="h-full w-full object-cover object-top" decoding="async" />
              </span>
              <span class="min-w-0 flex-1">
                <span class="block font-mono text-[11px] text-muted-foreground">Latest project</span>
                <span class="block truncate text-sm font-medium">{{ latestProject.title }}</span>
              </span>
              <BaseIcon name="arrowUpRight" class="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
            </button>
            </div>
          </div>
        </figure>
      </section>

      <ToolMarquee :groups="skills" class="-mx-4 sm:-mx-6" />

      <dl v-reveal class="card mt-8 grid grid-cols-2 lg:grid-cols-4">
        <div v-for="(item, i) in trustStrip" :key="item.label"
          class="flex flex-col-reverse justify-end p-5 sm:p-7"
          :class="[i % 2 === 1 ? 'border-l border-line' : '', i > 1 ? 'border-t border-line lg:border-t-0' : '', i === 2 ? 'lg:border-l' : '']">
          <dt class="mt-2 text-sm leading-snug text-secondary">{{ item.label }}</dt>
          <dd class="text-[30px] font-semibold leading-none tracking-[-0.02em] tabular-nums sm:text-[40px]">
            <span v-if="/^\d+/.test(item.value)" :data-count="parseInt(item.value)" :data-suffix="item.value.replace(/^\d+/, '')">{{ item.value }}</span>
            <template v-else>{{ item.value }}</template>
          </dd>
        </div>
      </dl>


      <BaseSection id="work" index="01" label="Work" title="Selected work" description="Projects I built end to end, from a live booking platform to native desktop apps">
        <div class="grid gap-4 md:grid-cols-2">
          <ProjectCard
            v-for="(project, i) in projects"
            :key="project.id"
            v-reveal="(i % 2) * 50"
            :project="project"
            :featured="i === 0"
            :class="i === 0 ? 'md:col-span-2' : ''"
            @inspect="openProjectModal"
          />
        </div>
      </BaseSection>

      <BaseSection id="experience" index="02" aside title="Experience and education" description="Shipping production web software full time since 2024">
        <div class="space-y-4">
          <div v-for="(group, i) in timelineGroups" :key="group.title" v-reveal="i * 50" class="card p-6 sm:p-8">
            <div class="mb-6 flex items-baseline justify-between gap-4 border-b border-line pb-4">
              <h3 class="text-base font-medium">{{ group.title }}</h3>
              <p class="text-sm text-muted-foreground">{{ group.caption }}</p>
            </div>
            <TimelineItem
              v-for="(entry, j) in group.items"
              :key="entry.id"
              :title="entry.title"
              :subtitle="entry.subtitle"
              :meta="entry.meta"
              :highlights="entry.highlights"
              :current="group.wide && j === 0"
            />
          </div>
        </div>
      </BaseSection>

      <BaseSection id="credentials" index="03" aside title="Credentials" description="Select an item with a certificate to view it">
        <div class="grid items-start gap-4 xl:grid-cols-2">
          <div v-for="(group, i) in credentialGroups" :key="group.title" v-reveal="i * 50" class="card p-2">
            <div class="flex items-baseline justify-between gap-4 px-4 pb-3 pt-4">
              <h3 class="text-base font-medium">{{ group.title }}</h3>
              <p class="font-mono text-xs text-muted-foreground">{{ group.items.length }} {{ group.unit }}</p>
            </div>
            <ul>
              <li v-for="item in group.items" :key="item.id">
                <component
                  :is="item.image ? 'button' : 'div'"
                  :type="item.image ? 'button' : undefined"
                  class="group/row flex w-full items-center justify-between gap-4 rounded-xl px-4 py-3 text-left transition-colors"
                  :class="item.image ? 'hover:bg-surface' : ''"
                  @click="item.image ? openCertificateModal(item) : null"
                >
                  <span class="min-w-0">
                    <span class="block text-[15px] font-medium">{{ item.title }}</span>
                    <span class="block truncate text-sm text-secondary">{{ item.organization }} · {{ item.year }}</span>
                  </span>
                  <BaseIcon v-if="item.image" name="chevronRight"
                    class="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover/row:text-foreground" />
                </component>
              </li>
            </ul>
          </div>
        </div>
      </BaseSection>

      <BaseSection index="04" aside title="Tools" description="What I build with day to day">
        <ToolStack :groups="skills" />
      </BaseSection>

      <!-- Contact: pitch on the left, ways to reach me on the right -->
      <section id="contact" v-reveal class="card my-16 grid gap-10 p-6 sm:my-24 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-14"
        aria-labelledby="contact-title">
        <div>
          <p class="font-mono text-xs text-muted-foreground">05 / Contact</p>
          <h2 id="contact-title" class="mt-3 text-balance text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[44px]">Hiring a developer? Let's talk</h2>
          <p class="mt-4 max-w-xl text-pretty text-lg leading-relaxed text-secondary">
            I'm looking for a full-time role where I can build and ship web software with a strong team. Send me a note about the role and I'll reply within 24 hours.
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <a :href="emailLink.url" class="btn-primary">Email me about a role</a>
            <button type="button" class="btn-secondary" @click="openResumeModal">View résumé</button>
          </div>
        </div>
        <ul class="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          <li>
            <a :href="emailLink.url" class="group/link flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-card">
              <span class="min-w-0">
                <span class="block text-sm text-muted-foreground">Email</span>
                <span class="block truncate font-mono text-sm">{{ emailAddress }}</span>
              </span>
              <BaseIcon name="arrowUpRight" class="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover/link:text-foreground" />
            </a>
          </li>
          <li v-for="link in socialLinks" :key="link.id">
            <a :href="link.url" target="_blank" rel="noopener noreferrer" class="group/link flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-card">
              <span class="min-w-0">
                <span class="block text-sm text-muted-foreground">{{ link.label }}</span>
                <span class="block truncate text-sm">{{ link.url.replace(/^https?:\/\/(www\.)?/, '') }}</span>
              </span>
              <BaseIcon name="arrowUpRight" class="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover/link:text-foreground" />
            </a>
          </li>
          <li class="flex items-center justify-between gap-4 px-5 py-4">
            <span class="min-w-0">
              <span class="block text-sm text-muted-foreground">Location</span>
              <span class="block truncate text-sm">{{ profile.location }}</span>
            </span>
            <BaseIcon name="mapPin" class="h-4 w-4 shrink-0 text-muted-foreground" />
          </li>
        </ul>
      </section>
    </main>

    <footer class="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 pb-24 pt-2 text-sm text-muted-foreground sm:flex-row sm:justify-between sm:px-6 sm:pb-8">
      <p>© 2026 {{ profile.name }}</p>
      <div class="flex items-center gap-6">
        <button type="button" class="py-2 transition-colors hover:text-foreground" @click="openResumeModal">Résumé (PDF)</button>
        <a v-for="link in socialLinks" :key="link.id" :href="link.url" target="_blank" rel="noopener noreferrer"
          class="py-2 transition-colors hover:text-foreground">{{ link.label }}</a>
      </div>
    </footer>

    <ChatWidget
      :profile="profile"
      :avatar="profileImageUrl"
      :skills="skills"
      :projects="projects"
      :experience="experience"
      :education="education"
      :awards="awards"
      :certifications="certifications"
      :social-links="socialLinks"
      :email="emailLink.url"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import BaseSection from './components/BaseSection.vue';
import BaseModal from './components/BaseModal.vue';
import TechTag from './components/TechTag.vue';
import ProjectCard from './components/ProjectCard.vue';
import TimelineItem from './components/TimelineItem.vue';
import ChatWidget from './components/ChatWidget.vue';
import BaseIcon from './components/BaseIcon.vue';
import ToolStack from './components/ToolStack.vue';
import ToolMarquee from './components/ToolMarquee.vue';
import DownloadButton from './components/DownloadButton.vue';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import profileImageUrl from './assets/profile/Profile-sharp.png';

// Light-first: stored choice wins; else honor an OS dark preference.
const getInitialDark = () => {
  try {
    const stored = localStorage.getItem('theme');
    if (stored) return stored === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
};

const darkMode = ref(getInitialDark());

watch(
  darkMode,
  (val) => {
    const root = document.documentElement;
    root.classList.toggle('dark', val);
    try {
      localStorage.setItem('theme', val ? 'dark' : 'light');
    } catch {
      /* no-op */
    }
  },
  { immediate: true }
);

const showResumeModal = ref(false);
const showProjectModal = ref(false);
const showCertificateModal = ref(false);
const selectedProject = ref(null);
const selectedCertificate = ref(null);
const showFullscreenModal = ref(false);
const selectedFullscreenImage = ref('');
const resumePdfUrl = ref('/resume/JMTN-Resume.pdf');
const galleryContainer = ref(null);

const profile = ref({
  name: 'Jan Marco Nicolas',
  preferredName: 'Marco',
  location: 'Biñan City, Laguna, Philippines',
  title: 'Full-Stack Developer',
  bio: 'Full-stack developer with a BS in Information Technology, cum laude, and production experience at Qstrike Innovations since 2024. I build with Vue, React, Laravel and TypeScript, and I design the AI-assisted workflows my team uses to plan, test and review every change.'
});

const openResumeModal = () => {
  showResumeModal.value = true;
};

const openProjectModal = (project) => {
  selectedProject.value = project;
  showProjectModal.value = true;
};

const openCertificateModal = (achievement) => {
  selectedCertificate.value = achievement;
  showCertificateModal.value = true;
};

const openFullscreenImage = (img) => {
  selectedFullscreenImage.value = img;
  showFullscreenModal.value = true;
};

const scrollRight = () => {
  if (galleryContainer.value) {
    const itemWidth = 288 + 12;
    galleryContainer.value.scrollBy({ left: itemWidth, behavior: 'smooth' });
  }
};

const scrollLeft = () => {
  if (galleryContainer.value) {
    const itemWidth = 288 + 12;
    galleryContainer.value.scrollBy({ left: -itemWidth, behavior: 'smooth' });
  }
};

const socialLinks = ref([
  { id: 1, icon: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/jan-marco-nicolas-a3996a206' },
  { id: 4, icon: 'github', label: 'GitHub', url: 'https://github.com/jmnicolass' },
]);

const education = ref([
  { id: 1, degree: 'Bachelor of Science in Information Technology', school: 'Polytechnic University of the Philippines, Biñan Campus', year: '2024' },
  { id: 2, degree: 'Technical Vocational Livelihood, Programming', school: 'AMA University, Biñan Campus', year: '2019' }
]);

const experience = ref([
  {
    id: 1,
    position: 'Associate Software Engineer',
    company: 'Qstrike Innovations Phils., OPC',
    duration: 'Jul 2024 – Present',
    highlights: [
      {
        title: 'AI Style Assistant',
        text: 'Built the assistant on the company website that helps customers explore and choose styles'
      },
      {
        title: 'Development workflow',
        text: 'Built the AI-assisted front-end development workflow the team uses with Claude Code: plan-first commands for bugs and features, manual test plans, done checks, branch reviews, tech specs and guardrail hooks, so every change is planned, verified and reviewed before it reaches a pull request'
      },
      {
        title: 'Release automation',
        text: 'Automated the company\'s npm package releases with two Claude Code skills: one publishes alpha pre-releases from staging and opens the release PR, the other publishes the official version from main and opens the sync PR back to staging'
      },
      {
        title: 'Bug fixing',
        text: 'Demonstrated strong problem-solving skills by identifying and resolving software defects and performing bug fixes, ensuring application stability'
      }
    ]
  },
  { id: 2, position: 'Software Engineer Intern', company: 'Qstrike Innovations Phils., OPC', duration: 'Mar 2024 – Jun 2024' }
]);

const achievements = ref([
  { id: 10, title: 'AI Exploration Initiative Awardee', organization: 'Qstrike Innovations Phils., OPC', year: 'November 2026', image: '/certificates/AI-Exploration-Initiative-November-2026.webp' },
  { id: 1, title: 'Titanium Skills Award Q1', organization: 'Qstrike Innovations Phils., OPC', year: 'April 2026', image: '/certificates/Titanium-Skils-Award-Q1-2026.jpg' },
  { id: 2, title: 'Titanium Skills Award Q4', organization: 'Qstrike Innovations Phils., OPC', year: 'December 2025', image: '/certificates/Titanium-Skils-Award-Q4.jpg' },
  { id: 3, title: 'Titanium Skills Award Q1', organization: 'Qstrike Innovations Phils., OPC', year: 'April 2025', image: '/certificates/Titanium-Skils-Award-Q1.jpg' },
  { id: 4, title: 'Best in Capstone', organization: 'Polytechnic University of the Philippines, Biñan Campus', year: '2024', image: null },
  { id: 5, title: 'Cum Laude', organization: 'Polytechnic University of the Philippines, Biñan Campus', year: '2024', image: null },
  { id: 6, title: 'Claude 101', organization: 'Anthropic', year: '2026', image: '/certificates/claude-101-certificate.png', verifyLink: 'https://verify.skilljar.com/c/m24jgs9hi7vu' },
  { id: 7, title: 'Claude Code 101', organization: 'Anthropic', year: '2026', image: '/certificates/claude-code-101-certificate.png', verifyLink: 'https://verify.skilljar.com/c/duyoposq4uxo' },
  { id: 8, title: 'Claude Code in Action', organization: 'Anthropic', year: '2026', image: '/certificates/claude-code-in-action-certificate.png', verifyLink: 'https://verify.skilljar.com/c/bwhcpee79543' },
  { id: 9, title: 'AI Foundations', organization: 'OpenAI', year: '2026', image: '/certificates/ai-foundations.png', verifyLink: 'https://academy.openai.com/public/certificate/ktijflw7fd' }
]);

const awards = computed(() => achievements.value.filter((a) => !a.verifyLink));
const certifications = computed(() => achievements.value.filter((a) => !!a.verifyLink));
const emailLink = computed(() => ({ url: 'mailto:jmncls08@gmail.com' }));
const emailAddress = computed(() => emailLink.value.url.replace(/^mailto:/, ''));

// Languages, frameworks and tools used across the projects below
const skills = ref([
  { category: 'Frontend', items: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'Vue.js', 'React', 'Svelte', 'Tailwind CSS', 'UIKit'] },
  { category: 'Backend', items: ['PHP', 'Laravel', 'Node.js'] },
  { category: 'Database', items: ['MySQL', 'SQLite'] },
  { category: 'Desktop', items: ['Swift', 'SwiftUI', 'Rust', 'Tauri'] },
  { category: 'Tools', items: ['Vite', 'Git'] },
  { category: 'AI', items: ['Claude', 'ChatGPT'] }
]);

const projects = ref([
  {
    id: 1,
    title: 'JE Travel & Tours',
    category: 'Booking platform for a travel agency',
    description: 'A travel agency needed to take bookings online and stop juggling packages, promos and income by hand. I built their booking platform end to end: customizable travel packages, seasonal promotions, and an admin dashboard that tracks bookings and income in one place.',
    technologies: ['Vue JS', 'Laravel', 'MySQL', 'Tailwind CSS'],
    link: 'https://jetravelandtours.com',
    images: [
      '/project-JE-travel-and-tours/1.png'
    ]
  },
  {
    id: 2,
    title: 'JMOS',
    category: 'Online store',
    description: 'A full-stack online store with a premium, "industrial executive" look. I built the custom Laravel 11 API and the React + TypeScript storefront, with a focus on fast page loads and a polished shopping experience.',
    technologies: ['React 18', 'TypeScript', 'Vite', 'Tailwind CSS', 'Laravel 11 (PHP)', 'MySQL'],
    link: 'https://jmos.vercel.app/',
    images: [
      '/project-jmos/1.png'
    ]
  },
  {
    id: 3,
    title: 'WealthWarp',
    category: 'Personal finance app',
    description: 'A budgeting and expense tracker with secure user accounts (Laravel Sanctum), a REST API and a polished, animated dashboard. Built end to end, from the API and authentication to the charts.',
    technologies: ['Vue JS', 'Vite', 'Pinia', 'Tailwind CSS', 'Axios', 'Laravel 12 (PHP)', 'Laravel Sanctum', 'MySQL', 'RESTful API'],
    link: 'https://wealthwarp-tracker.vercel.app',
    images: [
      '/project-wealthwrap/1.png',
      '/project-wealthwrap/2.png',
      '/project-wealthwrap/3.png',
      '/project-wealthwrap/4.png',
      '/project-wealthwrap/5.png',
      '/project-wealthwrap/6.png',
      '/project-wealthwrap/7.png',
      '/project-wealthwrap/8.png'
    ]
  },
  {
    id: 4,
    title: 'CoreDesk',
    category: 'Native macOS app',
    description: 'A private, local-first workspace for developers on the Mac: tickets, work hours, notes, reminders, bookmarks and a Touch ID–protected vault for API keys. No account, no cloud and no tracking; everything stays on your machine, with encrypted backups and instant full-text search.',
    technologies: ['Swift 6', 'SwiftUI', 'SQLite (GRDB)', 'Keychain', 'Touch ID', 'CryptoKit'],
    link: '#',
    images: [
      '/project-coredesk/1.png',
      '/project-coredesk/2.png',
      '/project-coredesk/3.png',
      '/project-coredesk/4.png',
      '/project-coredesk/5.png',
      '/project-coredesk/6.png',
      '/project-coredesk/7.png',
      '/project-coredesk/8.png'
    ]
  },
  {
    id: 5,
    title: 'Notchboard',
    category: 'Desktop app for macOS and Windows',
    description: 'A small bar at the top of the screen that lives in the MacBook notch, or draws its own on any other display. Hover it and it opens into a board with music, clipboard history, a file shelf, reminders, notifications, widgets and live status for coding agents like Claude Code. Pairs your own Mac and PC to share the clipboard, and keeps everything on the device.',
    technologies: ['Tauri 2', 'Rust', 'Svelte 5', 'TypeScript', 'Vite', 'macOS', 'Windows'],
    link: 'https://notchboard-one.vercel.app/',
    images: [
      '/project-notchboard/1.png',
      '/project-notchboard/2.png',
      '/project-notchboard/3.png',
      '/project-notchboard/4.png',
      '/project-notchboard/5.png',
      '/project-notchboard/6.png',
      '/project-notchboard/7.png'
    ]
  }
]);

// Small "work log" under the hero portrait, built from the data below.
const workLog = computed(() => {
  const now = experience.value[0];
  const latest = projects.value[projects.value.length - 1];
  return [
    { label: 'Now', title: now.position, detail: `Full time · since ${now.duration.split(' – ')[0]}` },
    { label: 'Latest', title: latest.title, detail: latest.category }
  ];
});

const heroWords = [
  { text: 'I' }, { text: 'build' }, { text: 'and' }, { text: 'ship' },
  { text: 'full-stack', accent: true }, { text: 'web' }, { text: 'apps' }
];

const latestProject = computed(() => projects.value[projects.value.length - 1]);

const trustStrip = computed(() => [
  { icon: 'clock', label: 'Years building production software', value: '2+' },
  { icon: 'cap', label: 'BS Information Technology', value: 'Cum Laude' },
  { icon: 'trophy', label: 'Titanium Skills Awards at Qstrike', value: String(awards.value.filter((a) => a.title.startsWith('Titanium')).length) },
  { icon: 'badge', label: 'AI certifications from Anthropic and OpenAI', value: String(certifications.value.length) }
]);

const timelineGroups = computed(() => [
  {
    title: 'Work',
    wide: true,
    caption: 'Qstrike Innovations',
    items: experience.value.map((e) => ({ id: e.id, title: e.position, subtitle: e.company, meta: e.duration, highlights: e.highlights }))
  },
  {
    title: 'Education',
    caption: 'Degrees and training',
    items: education.value.map((e) => ({ id: e.id, title: e.degree, subtitle: e.school, meta: e.year }))
  }
]);

const credentialGroups = computed(() => [
  { title: 'Awards', icon: 'trophy', unit: 'awards', items: awards.value },
  { title: 'Certifications', icon: 'badge', unit: 'verified certificates', items: certifications.value }
]);


const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'Experience', href: '#experience' },
  { label: 'Credentials', href: '#credentials' },
  { label: 'Contact', href: '#contact' }
];

// Hairline under the top bar once the page scrolls.
const scrolled = ref(false);
const onScroll = () => {
  scrolled.value = window.scrollY > 8;
};
// GSAP motion: hero intro, floating chips, portrait parallax, number count-ups.
// Everything sits inside matchMedia so reduced-motion users get the static page.
gsap.registerPlugin(ScrollTrigger);
let motion;

const startMotion = () => {
  motion = gsap.matchMedia();
  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro
      .from('header', { y: -20, autoAlpha: 0, duration: 0.6 })
      .from('[data-word]', { yPercent: 115, duration: 0.9, stagger: 0.055 }, 0.1)
      .from('[data-hero="fade"]', { y: 18, autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 0.35)
      .from('[data-hero="portrait"]', { clipPath: 'inset(10% 10% 10% 10% round 28px)', scale: 0.96, autoAlpha: 0, duration: 1.1, ease: 'expo.out' }, 0.2)
      .from('[data-chip]', { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.1 }, 0.75)
      .from('[data-watermark]', { yPercent: 60, autoAlpha: 0, duration: 1.4, ease: 'expo.out' }, 0.3);

    // The status pulse only runs while the hero is on screen
    const ping = gsap.to('[data-ping]', { scale: 2.6, autoAlpha: 0, duration: 1.6, ease: 'power1.out', repeat: -1, repeatDelay: 0.4 });
    ScrollTrigger.create({
      trigger: '#hero-title',
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => (self.isActive ? ping.play() : ping.pause())
    });

    // Big "Marco" drifts slower than the page
    gsap.to('[data-watermark]', {
      yPercent: 30,
      ease: 'none',
      scrollTrigger: { trigger: '[data-watermark]', start: 'top bottom', end: 'bottom top', scrub: true }
    });

    gsap.to('[data-parallax]', {
      yPercent: 7,
      ease: 'none',
      scrollTrigger: { trigger: '[data-hero="portrait"]', start: 'top top', end: 'bottom top', scrub: true }
    });

    gsap.utils.toArray('[data-count]').forEach((el) => {
      const end = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const counter = { value: 0 };
      gsap.to(counter, {
        value: end,
        duration: 1.4,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: () => { el.textContent = Math.round(counter.value) + suffix; }
      });
    });
  });
};

onMounted(() => {
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  startMotion();
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  motion?.revert();
});
</script>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Fullscreen viewer transition (BaseModal owns the shared modal animation). */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.animate-scale-in {
  animation: scale-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes scale-in {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .modal-enter-active,
  .modal-leave-active,
  .animate-scale-in {
    transition: none;
    animation: none;
  }
}
</style>
