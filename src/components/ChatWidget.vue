<template>
  <div>
    <!-- Dim the page behind the sheet on phones -->
    <Transition name="fade">
      <div v-if="open" class="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] sm:hidden" aria-hidden="true" @click="open = false"></div>
    </Transition>

    <Transition name="chat">
      <section
        v-if="open"
        class="fixed inset-x-0 bottom-0 z-50 flex h-[85svh] flex-col overflow-hidden rounded-t-3xl glass-strong sm:inset-x-auto sm:bottom-24 sm:right-6 sm:h-[34rem] sm:max-h-[calc(100svh-8rem)] sm:w-[23rem] sm:rounded-3xl sm:shadow-[0_24px_64px_rgb(0_0_0/0.25)]"
        role="dialog"
        aria-modal="false"
        aria-label="Chat with Marco's assistant"
        @keydown.esc="open = false"
      >
        <!-- Grab handle (phones) -->
        <div class="flex justify-center pt-2 sm:hidden" aria-hidden="true">
          <span class="h-1 w-10 rounded-full bg-line"></span>
        </div>

        <header class="flex items-center gap-3 border-b border-line px-4 py-3">
          <span class="relative shrink-0">
            <img :src="avatar" alt="" class="h-10 w-10 rounded-full bg-surface object-cover object-top" />
            <span class="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-background bg-positive"></span>
          </span>
          <div class="min-w-0 flex-1 leading-tight">
            <p class="truncate font-medium">{{ name }}'s assistant</p>
            <p class="truncate text-xs text-muted-foreground">Online · replies instantly</p>
          </div>
          <button
            type="button"
            class="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            aria-label="Close chat"
            @click="open = false"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
          </button>
        </header>

        <div ref="scroller" class="no-scrollbar flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
          <div v-for="(msg, i) in messages" :key="i" class="msg flex" :class="msg.role === 'user' ? 'justify-end' : 'justify-start'">
            <div class="max-w-[85%]">
              <div
                class="whitespace-pre-line px-3.5 py-2.5 text-[15px] leading-relaxed"
                :class="msg.role === 'user'
                  ? 'rounded-2xl rounded-br-md bg-primary text-on-primary'
                  : 'rounded-2xl rounded-bl-md bg-surface text-foreground'"
              >{{ msg.text }}</div>
              <div v-if="msg.links && msg.links.length" class="mt-2 flex flex-wrap gap-1.5">
                <a
                  v-for="link in msg.links"
                  :key="link.url + link.label"
                  :href="link.url"
                  :target="isExternal(link.url) ? '_blank' : undefined"
                  :rel="isExternal(link.url) ? 'noopener noreferrer' : undefined"
                  class="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-surface"
                  @click="onLink(link.url)"
                >
                  {{ link.label }}
                  <svg class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M7 17 17 7M17 7H8M17 7v9" /></svg>
                </a>
              </div>
            </div>
          </div>

          <div v-if="typing" class="flex justify-start" aria-label="Assistant is typing">
            <div class="flex items-center gap-1 rounded-2xl rounded-bl-md bg-surface px-4 py-3.5">
              <span class="dot"></span><span class="dot" style="animation-delay: 0.15s"></span><span class="dot" style="animation-delay: 0.3s"></span>
            </div>
          </div>
        </div>

        <div class="no-scrollbar flex gap-1.5 overflow-x-auto px-4 pb-2">
          <button
            v-for="q in quickReplies"
            :key="q"
            type="button"
            class="shrink-0 rounded-md border border-line px-3 py-1.5 text-sm text-secondary transition-colors hover:bg-surface hover:text-foreground disabled:opacity-50"
            :disabled="typing"
            @click="send(q)"
          >
            {{ q }}
          </button>
        </div>

        <form class="px-4 pb-4 pt-1" @submit.prevent="send(draft)">
          <div class="flex items-center gap-2 rounded-full border border-line bg-surface/60 py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-foreground/40">
            <input
              ref="input"
              v-model="draft"
              type="text"
              enterkeyhint="send"
              placeholder="Ask about experience, projects, skills…"
              aria-label="Type your question"
              class="min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-on-primary transition-[filter] hover:brightness-110 disabled:opacity-30"
              :disabled="!draft.trim() || typing"
              aria-label="Send message"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m0 0-6 6m6-6 6 6" /></svg>
            </button>
          </div>
        </form>
      </section>
    </Transition>

    <button
      type="button"
      class="fixed bottom-4 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-primary text-on-primary shadow-[0_10px_28px_-6px_rgb(var(--shadow)/0.45)] transition-[opacity,transform] hover:opacity-90 active:scale-[0.97] sm:bottom-6 sm:right-6 sm:h-14 sm:w-14"
      :class="open ? 'max-sm:hidden' : ''"
      :aria-label="open ? 'Close chat' : 'Chat with Marco\'s assistant'"
      :aria-expanded="open"
      @click="toggle"
    >
      <svg v-if="!open" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h8M8 14h5m-9 6 1.5-3A8.5 8.5 0 1 1 20 12a8.5 8.5 0 0 1-13.5 6.9L4 20z" />
      </svg>
      <svg v-else class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue';

const props = defineProps({
  profile: { type: Object, required: true },
  avatar: { type: String, default: '' },
  skills: { type: Array, default: () => [] },
  projects: { type: Array, default: () => [] },
  experience: { type: Array, default: () => [] },
  education: { type: Array, default: () => [] },
  awards: { type: Array, default: () => [] },
  certifications: { type: Array, default: () => [] },
  socialLinks: { type: Array, default: () => [] },
  email: { type: String, default: '' }
});

const name = props.profile.preferredName || (props.profile.name || '').split(' ')[0] || 'Marco';
const quickReplies = ['Experience', 'Projects', 'Tech stack', 'Credentials', 'Résumé', 'Contact'];

const open = ref(false);
const draft = ref('');
const typing = ref(false);
const scroller = ref(null);
const input = ref(null);

const messages = ref([
  {
    role: 'bot',
    text: `Hi, I'm ${name}'s assistant. Ask me about ${name}'s experience, projects, skills or credentials.`,
    links: []
  }
]);

const emailAddress = () => props.email.replace(/^mailto:/, '');
const isExternal = (url) => /^https?:/.test(url);
const contactLinks = () => [
  { label: 'Contact', url: '#contact' },
  ...(props.email ? [{ label: 'Email', url: props.email }] : []),
  ...props.socialLinks.map((s) => ({ label: s.label, url: s.url }))
];
const liveLink = (p) => (p.link && p.link !== '#' ? [{ label: `Open ${p.title}`, url: p.link }] : []);

// Whole-word / whole-phrase matching, so "hi" doesn't fire on "this" or "his".
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matcher = (q) => (...terms) => terms.some((t) => new RegExp(`(^|[^a-z0-9])${escape(t)}($|[^a-z0-9])`).test(q));

// Rule-based replies built only from the portfolio's own data.
const buildReply = (raw) => {
  const q = raw.toLowerCase().trim();
  const has = matcher(q);

  if (/^(hi|hello|hey|yo|good (morning|afternoon|evening))\b[\s!.?]*$/.test(q)) {
    return { text: `Hello. Ask me about ${name}'s experience, projects, skills or credentials.` };
  }

  if (has('thank', 'thanks', 'thx', 'appreciate it')) {
    return { text: "You're welcome! Anything else you'd like to know?" };
  }

  if (has('hire', 'hiring', 'interview', 'contact', 'email', 'reach', 'get in touch', 'talk', 'call', 'meeting')) {
    return {
      text: `Send ${name} a short note about the role at ${emailAddress()}. You'll get a reply within 24 hours.`,
      links: contactLinks()
    };
  }

  if (has('available', 'availability', 'open to work', 'looking', 'start date', 'notice', 'salary', 'relocate', 'remote', 'full-time', 'full time')) {
    return {
      text: `${name} is open to full-time roles and is based in ${props.profile.location}. Reach out to talk about the role, start date and terms.`,
      links: contactLinks().slice(0, 2)
    };
  }

  const project = props.projects.find((p) =>
    p.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2 && w !== 'tours').some((w) => has(w))
  );
  if (project) {
    return {
      text: `${project.title}${project.category ? ` (${project.category})` : ''}\n\nIn ${name}'s words: “${project.description}”\n\nBuilt with ${project.technologies.join(', ')}.`,
      links: [...liveLink(project), { label: 'See all work', url: '#work' }]
    };
  }

  if (has('what do you do', 'role', 'roles', 'position', 'specialty', 'focus', 'front end', 'frontend', 'back end', 'backend', 'full stack', 'full-stack')) {
    return {
      text: `${name} is a full-stack developer:

• Front ends in Vue and React with TypeScript
• APIs and back ends in Laravel with MySQL
• Native desktop apps in Swift and Tauri
• AI-assisted development workflows and release automation at Qstrike`,
      links: [{ label: 'See work', url: '#work' }, { label: 'See experience', url: '#experience' }]
    };
  }

  if (has('project', 'projects', 'portfolio', 'work', 'examples', 'clients', 'client')) {
    const lines = props.projects.map((p) => `• ${p.title}: ${p.category || ''}`);
    return {
      text: `Here's some of ${name}'s work:\n\n${lines.join('\n')}\n\nAsk about any of them by name.`,
      links: [...props.projects.flatMap(liveLink), { label: 'See all work', url: '#work' }]
    };
  }

  if (has('tech', 'tech stack', 'stack', 'skills', 'skill', 'language', 'languages', 'framework', 'tools', 'vue', 'react', 'laravel', 'php', 'ai', 'claude', 'chatgpt')) {
    const lines = props.skills.map((g) => `• ${g.category}: ${g.items.join(', ')}`);
    return { text: `${name}'s tech stack:\n\n${lines.join('\n')}` };
  }

  if (has('experience', 'job', 'jobs', 'career', 'company', 'employed', 'qstrike', 'background', 'workflow', 'automation', 'automate', 'release', 'npm')) {
    const lines = props.experience.map((e) => {
      const head = `• ${e.position}, ${e.company} (${e.duration})`;
      const notes = (e.highlights || []).map((h) => `  – ${h.title ? `${h.title}: ` : ''}${h.text}`);
      return [head, ...notes].join('\n');
    });
    return { text: `Work experience:\n\n${lines.join('\n')}`, links: [{ label: 'See experience', url: '#experience' }] };
  }

  if (has('education', 'school', 'study', 'degree', 'university', 'college')) {
    const lines = props.education.map((e) => `• ${e.degree}, ${e.school} (${e.year})`);
    return { text: `Education:\n\n${lines.join('\n')}` };
  }

  if (has('award', 'awards', 'awardee', 'achievement', 'achievements', 'cum laude', 'titanium', 'exploration')) {
    const lines = props.awards.map((a) => `• ${a.title}, ${a.organization} (${a.year})`);
    return { text: `Awards:\n\n${lines.join('\n')}`, links: [{ label: 'See credentials', url: '#credentials' }] };
  }

  if (has('cert', 'certs', 'certificate', 'certificates', 'certification', 'certifications', 'credential', 'credentials', 'course', 'courses')) {
    const lines = props.certifications.map((c) => `• ${c.title}, ${c.organization} (${c.year})`);
    const links = props.certifications.filter((c) => c.verifyLink).map((c) => ({ label: `Verify ${c.title}`, url: c.verifyLink }));
    return { text: `Certifications:\n\n${lines.join('\n')}`, links };
  }

  if (has('resume', 'résumé', 'cv')) {
    return { text: 'You can view and download the résumé from the "Résumé" button in the top bar or the footer.' };
  }

  if (has('location', 'where', 'based', 'country', 'timezone', 'time zone', 'philippines', 'overseas', 'abroad')) {
    return { text: `${name} is based in ${props.profile.location} and is open to full-time roles.` };
  }

  if (has('who', 'yourself', 'bio', 'about you', 'about marco', 'marco', 'jan')) {
    return { text: `${props.profile.name} is a ${props.profile.title.toLowerCase()} based in ${props.profile.location}.\n\nIn ${name}'s words: “${props.profile.bio}”` };
  }

  return {
    text: `I'm not sure about that one. Try asking about experience, projects, skills or credentials, or reach ${name} directly.`,
    links: contactLinks().slice(0, 2)
  };
};

const scrollToBottom = async () => {
  await nextTick();
  if (scroller.value) scroller.value.scrollTo({ top: scroller.value.scrollHeight, behavior: 'smooth' });
};

const send = (text) => {
  const content = (text || '').trim();
  if (!content || typing.value) return;
  messages.value.push({ role: 'user', text: content, links: [] });
  draft.value = '';
  typing.value = true;
  scrollToBottom();
  const reply = buildReply(content);
  const delay = Math.min(1200, 450 + reply.text.length * 4);
  window.setTimeout(() => {
    typing.value = false;
    messages.value.push({ role: 'bot', text: reply.text, links: reply.links || [] });
    scrollToBottom();
  }, delay);
};

// In-page links (#contact, #work…) close the sheet so the section is visible.
const onLink = (url) => {
  if (url.startsWith('#')) open.value = false;
};

const toggle = () => {
  open.value = !open.value;
};

watch(open, async (isOpen) => {
  if (!isOpen) return;
  scrollToBottom();
  // Focus the field on desktop only; on phones it would pop the keyboard over the sheet.
  if (window.matchMedia('(hover: hover)').matches) {
    await nextTick();
    input.value?.focus();
  }
});
</script>

<style scoped>
.chat-enter-active,
.chat-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.3s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.chat-enter-from,
.chat-leave-to {
  opacity: 0;
  transform: translateY(24px);
}

@media (min-width: 640px) {
  .chat-enter-from,
  .chat-leave-to {
    transform: translateY(12px) scale(0.97);
    transform-origin: bottom right;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.msg {
  animation: msg-in 0.3s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

@keyframes msg-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: rgb(var(--muted-foreground));
  animation: bounce 1s ease-in-out infinite;
}

@keyframes bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.5;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@media (prefers-reduced-motion: reduce) {
  .chat-enter-active,
  .chat-leave-active,
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }

  .msg,
  .dot {
    animation: none;
  }
}
</style>
