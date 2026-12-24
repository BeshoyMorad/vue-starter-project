<script setup lang="ts">
  import { computed, nextTick, onMounted, ref, watch } from 'vue';
  import { Input } from '@/components/ui/input';
  import { cn } from '@/utils';
  import { mergeLabels } from '@/utils/labels';
  import {
    emojiGroupKeys,
    groupEmojis,
    loadEmojis,
    searchEmojis,
    selectionFor,
    type EmojiGroupKey,
    type EmojiItem,
    type EmojiSelection,
    type SkinTone,
  } from './emojiData';
  import { readRecentEmojis, rememberEmoji } from './recentEmojis';
  import { defaultEmojiPickerLabels } from './labels';
  import type { EmojiPickerPanelProps } from './types';

  const props = withDefaults(defineProps<EmojiPickerPanelProps>(), {
    modelValue: undefined,
    locale: 'en',
    columns: 8,
    skinTone: undefined,
    hideSkinTones: false,
    recent: true,
    recentKey: undefined,
    exclude: () => [],
    labels: undefined,
    testId: 'emoji-picker',
    class: undefined,
  });

  const emits = defineEmits<{
    (e: 'select', value: EmojiSelection): void;
    (e: 'update:skinTone', value: SkinTone): void;
  }>();

  const text = computed(() => mergeLabels(defaultEmojiPickerLabels, props.labels));

  type TabKey = EmojiGroupKey | 'recent';
  const GROUP_ICONS: Record<TabKey, string> = {
    recent: '🕘',
    smileys: '😀',
    people: '🧑',
    animals: '🐻',
    food: '🍔',
    travel: '✈️',
    activities: '⚽',
    objects: '💡',
    symbols: '🔣',
    flags: '🏁',
  };
  // A hand to show each tone on its button.
  const TONE_SAMPLES = ['✋', '✋🏻', '✋🏼', '✋🏽', '✋🏾', '✋🏿'];
  const tones: SkinTone[] = [0, 1, 2, 3, 4, 5];

  const items = ref<EmojiItem[]>([]);
  const status = ref<'loading' | 'ready' | 'error'>('loading');
  const query = ref('');
  const innerTone = ref<SkinTone>(props.skinTone ?? 0);
  const recentList = ref<EmojiSelection[]>(props.recent ? readRecentEmojis(props.recentKey) : []);
  const activeTab = ref<TabKey>(recentList.value.length ? 'recent' : 'smileys');
  const grid = ref<HTMLElement | null>(null);

  const tone = computed(() => props.skinTone ?? innerTone.value);
  const available = computed(() =>
    props.exclude.length ? items.value.filter((i) => !props.exclude.includes(i.emoji)) : items.value
  );
  const groups = computed(() => groupEmojis(available.value));
  const searching = computed(() => query.value.trim().length > 0);

  const shown = computed<EmojiSelection[]>(() => {
    if (searching.value) {
      return searchEmojis(available.value, query.value).map((i) => selectionFor(i, tone.value));
    }
    if (activeTab.value === 'recent') return recentList.value;
    return groups.value[activeTab.value].map((i) => selectionFor(i, tone.value));
  });

  const tabs = computed<TabKey[]>(() => [
    ...(props.recent && recentList.value.length ? (['recent'] as const) : []),
    ...emojiGroupKeys,
  ]);

  const load = async () => {
    status.value = 'loading';
    try {
      items.value = await loadEmojis(props.locale);
      status.value = 'ready';
    } catch {
      status.value = 'error';
    }
  };
  onMounted(load);
  watch(() => props.locale, load);

  const choose = (selection: EmojiSelection) => {
    if (props.recent) recentList.value = rememberEmoji(selection, props.recentKey);
    emits('select', selection);
  };

  const setTone = (value: SkinTone) => {
    innerTone.value = value;
    emits('update:skinTone', value);
  };

  const pickTab = async (key: TabKey) => {
    activeTab.value = key;
    query.value = '';
    await nextTick();
    if (grid.value) grid.value.scrollTop = 0;
  };

  // Arrow keys move through the grid (one tab stop for the whole grid).
  const move = (event: KeyboardEvent) => {
    const buttons = Array.from(grid.value?.querySelectorAll<HTMLButtonElement>('button') ?? []);
    const index = buttons.findIndex((b) => b === document.activeElement);
    if (index < 0) return;
    const rtl = grid.value ? getComputedStyle(grid.value).direction === 'rtl' : false;
    const step: Record<string, number> = {
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
      ArrowDown: props.columns,
      ArrowUp: -props.columns,
    };
    const target = (): number | null => {
      if (event.key in step) return index + (step[event.key] ?? 0);
      if (event.key === 'Home') return 0;
      if (event.key === 'End') return buttons.length - 1;
      return null;
    };
    const next = target();
    if (next === null) return;
    event.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, next))]?.focus();
  };
</script>

<template>
  <div
    :data-test-id="testId"
    data-slot="emoji-picker-panel"
    :class="cn('bg-bg-default flex w-80 max-w-full flex-col gap-2 p-2', props.class)"
  >
    <Input
      v-model="query"
      type="search"
      :aria-label="text.search"
      :placeholder="text.searchPlaceholder"
      :test-id="`${testId}-search`"
    />

    <div
      v-if="!searching"
      role="group"
      :aria-label="text.categories"
      class="border-border-default flex gap-1 overflow-x-auto border-b pb-1"
    >
      <button
        v-for="key in tabs"
        :key="key"
        type="button"
        :aria-label="key === 'recent' ? text.recent : text[key]"
        :title="key === 'recent' ? text.recent : text[key]"
        :aria-pressed="activeTab === key"
        :data-test-id="`${testId}-tab-${key}`"
        :class="
          cn(
            'focus-visible:ring-border-primary hover:bg-bg-hovered shrink-0 rounded-md px-2 py-1 text-lg focus-visible:ring-2 focus-visible:outline-none',
            activeTab === key && 'bg-bg-hovered'
          )
        "
        @click="pickTab(key)"
      >
        <span aria-hidden="true">{{ GROUP_ICONS[key] }}</span>
      </button>
    </div>

    <div
      v-if="status === 'loading'"
      role="status"
      class="text-text-caption p-4 text-center text-sm"
    >
      {{ text.loading }}
    </div>
    <div
      v-else-if="status === 'error'"
      role="alert"
      class="text-text-danger p-4 text-center text-sm"
    >
      {{ text.loadError }}
    </div>
    <div v-else-if="!shown.length" class="text-text-caption p-4 text-center text-sm">
      {{ text.noResults }}
    </div>
    <div
      v-else
      ref="grid"
      role="group"
      :aria-label="searching ? text.search : activeTab === 'recent' ? text.recent : text[activeTab]"
      class="grid max-h-56 gap-0.5 overflow-y-auto"
      :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }"
      @keydown="move"
    >
      <button
        v-for="(selection, index) in shown"
        :key="selection.hexcode"
        type="button"
        :aria-label="selection.label"
        :title="selection.label"
        :aria-pressed="modelValue === selection.emoji"
        :tabindex="index === 0 ? 0 : -1"
        :data-emoji="selection.emoji"
        :class="
          cn(
            'hover:bg-bg-hovered focus-visible:ring-border-primary flex aspect-square items-center justify-center rounded-md text-xl focus-visible:ring-2 focus-visible:outline-none',
            modelValue === selection.emoji && 'bg-bg-primary-default/15'
          )
        "
        @click="choose(selection)"
      >
        <span aria-hidden="true">{{ selection.emoji }}</span>
      </button>
    </div>

    <div
      v-if="!hideSkinTones"
      role="group"
      :aria-label="text.skinTone"
      class="border-border-default flex items-center justify-center gap-1 border-t pt-2"
    >
      <button
        v-for="value in tones"
        :key="value"
        type="button"
        :aria-label="text[`tone${value}`]"
        :title="text[`tone${value}`]"
        :aria-pressed="tone === value"
        :data-test-id="`${testId}-tone-${value}`"
        :class="
          cn(
            'focus-visible:ring-border-primary hover:bg-bg-hovered rounded-md px-1.5 py-0.5 text-base focus-visible:ring-2 focus-visible:outline-none',
            tone === value && 'bg-bg-hovered ring-border-primary ring-1'
          )
        "
        @click="setTone(value)"
      >
        <span aria-hidden="true">{{ TONE_SAMPLES[value] }}</span>
      </button>
    </div>
  </div>
</template>
