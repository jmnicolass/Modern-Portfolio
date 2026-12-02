<template>
  <div>
    <div class="mb-6 flex">
      <div class="no-scrollbar inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1" role="tablist" aria-label="Filter tools">
        <button
          v-for="tab in tabs"
          :key="tab"
          type="button"
          role="tab"
          :aria-selected="active === tab"
          class="h-8 shrink-0 rounded-md px-3 text-sm transition-colors"
          :class="active === tab ? 'bg-card font-medium text-foreground shadow-[0_1px_3px_rgb(var(--shadow)/0.12)]' : 'text-secondary hover:text-foreground'"
          @click="active = tab"
        >
          {{ tab }}
        </button>
      </div>
    </div>

    <TransitionGroup tag="ul" name="tool" class="relative grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      <li
        v-for="tool in visible"
        :key="tool.name"
        class="card group/tool flex items-center gap-3 p-3"
      >
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-surface">
          <svg v-if="tool.path" viewBox="0 0 24 24" class="tool-logo h-5 w-5" aria-hidden="true">
            <path v-if="tool.stroke" :d="tool.path" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
            <path v-else :d="tool.path" fill="currentColor" />
          </svg>
          <span v-else class="font-mono text-xs text-muted-foreground">{{ tool.name[0] }}</span>
        </span>
        <span class="min-w-0">
          <span class="block truncate text-[15px] font-medium">{{ tool.name }}</span>
          <span class="block truncate text-sm text-muted-foreground">{{ tool.category }}</span>
        </span>
      </li>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { logos } from '../data/toolLogos';

const props = defineProps({
  groups: { type: Array, required: true } // [{ category, items: [name] }]
});


const tools = computed(() =>
  props.groups.flatMap((group) =>
    group.items.map((name) => ({
      name,
      category: group.category,
      path: logos[name]?.path,
      stroke: !!logos[name]?.stroke,
      color: logos[name] ? `#${logos[name].hex}` : 'currentColor'
    }))
  )
);

const tabs = computed(() => ['All', ...props.groups.map((g) => g.category)]);
const active = ref('All');
const visible = computed(() =>
  active.value === 'All' ? tools.value : tools.value.filter((t) => t.category === active.value)
);
</script>

<style scoped>
.no-scrollbar {
  scrollbar-width: none;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.tool-logo {
  color: rgb(var(--muted-foreground));
  transition: color 160ms cubic-bezier(0.22, 1, 0.36, 1);
}

.group\/tool:hover .tool-logo {
  color: rgb(var(--foreground));
}

.tool-move,
.tool-enter-active,
.tool-leave-active {
  transition:
    opacity 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.tool-enter-from,
.tool-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

.tool-leave-active {
  position: absolute;
}
</style>
