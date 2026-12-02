<script setup lang="ts">
  import { ref, computed } from 'vue';
  import type { Editor } from '@tiptap/vue-3';
  import { Button, Tooltip, Icon } from '@/components';
  import { PopoverRoot, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
  import { Input } from '@/components/ui/input';
  import { cn } from '@/utils';
  import { mergeLabels } from '@/utils/labels';
  import { defaultEditorToolbarLabels, type EditorToolbarLabels } from './labels';
  import {
    type ToolbarItem,
    getHistoryGroup,
    getHeadingsGroup,
    getMarksGroup,
    getBlocksGroup,
  } from './toolbarItems';

  const props = withDefaults(
    defineProps<{
      editor?: Editor;
      disabled?: boolean;
      testId: string;
      labels?: Partial<EditorToolbarLabels>;
    }>(),
    {
      editor: undefined,
      disabled: false,
      labels: undefined,
    }
  );
  const text = computed(() => mergeLabels(defaultEditorToolbarLabels, props.labels));

  const isLinkOpen = ref(false);
  const linkUrl = ref('');

  function openLinkPopover() {
    if (!props.editor) return;
    const previousUrl = props.editor.getAttributes('link').href || '';
    linkUrl.value = previousUrl;
    isLinkOpen.value = true;
  }

  function applyLink() {
    if (!props.editor) return;
    if (linkUrl.value.trim() === '') {
      props.editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      let formattedUrl = linkUrl.value.trim();
      if (!/^https?:\/\//i.test(formattedUrl) && !/^mailto:/i.test(formattedUrl)) {
        formattedUrl = `https://${formattedUrl}`;
      }
      props.editor.chain().focus().extendMarkRange('link').setLink({ href: formattedUrl }).run();
    }
    isLinkOpen.value = false;
  }

  function removeLink() {
    if (!props.editor) return;
    props.editor.chain().focus().extendMarkRange('link').unsetLink().run();
    linkUrl.value = '';
    isLinkOpen.value = false;
  }

  const groups = computed<ToolbarItem[][]>(() => {
    const ed = props.editor;
    if (!ed) return [];
    return [getHistoryGroup(ed), getHeadingsGroup(ed), getMarksGroup(ed), getBlocksGroup(ed)];
  });
</script>

<template>
  <div
    v-if="editor"
    class="bg-bg-surface/50 border-border-disabled/50 flex flex-wrap items-center gap-1 rounded-t-xl border-b p-1.5"
  >
    <template v-for="(group, groupIndex) in groups" :key="groupIndex">
      <div class="flex items-center gap-0.5">
        <Tooltip v-for="item in group" :key="item.id">
          <template #trigger>
            <Button
              type="button"
              :variant="item.isActive?.() ? 'default' : 'ghost'"
              :outline="!!item.isActive?.()"
              size="icon-sm"
              :disabled="disabled || (item.disabled ? item.disabled() : false)"
              :test-id="`${testId}-${item.id}-btn`"
              :class="
                cn(
                  'size-7 p-0',
                  item.isActive?.() && 'bg-bg-primary-default/20 text-primary-400 font-bold',
                  item.class
                )
              "
              @click="item.action()"
            >
              <Icon :icon="item.icon" />
            </Button>
          </template>
          {{ text[item.id] }}
        </Tooltip>
      </div>

      <div class="bg-border-disabled/50 mx-1 h-4 w-px" />
    </template>

    <!-- Link & Clear Formatting -->
    <div class="flex items-center gap-0.5">
      <PopoverRoot v-model:open="isLinkOpen">
        <PopoverTrigger as-child>
          <div>
            <Tooltip>
              <template #trigger>
                <Button
                  type="button"
                  :variant="editor.isActive('link') ? 'default' : 'ghost'"
                  :outline="editor.isActive('link')"
                  size="icon-sm"
                  :disabled="disabled"
                  :test-id="`${testId}-link-btn`"
                  :class="
                    cn(
                      'size-7 p-0',
                      editor.isActive('link') &&
                        'bg-bg-primary-default/20 text-primary-400 font-bold'
                    )
                  "
                  @click="openLinkPopover"
                >
                  <Icon icon="hugeicons--link-01" />
                </Button>
              </template>
              {{ text.link }}
            </Tooltip>
          </div>
        </PopoverTrigger>

        <PopoverContent class="w-80 p-3" align="start">
          <div class="space-y-3">
            <div class="text-text-default text-xs font-semibold">{{ text.linkTitle }}</div>
            <Input
              v-model="linkUrl"
              placeholder="https://example.com"
              class="h-9 text-xs"
              @keydown.enter.prevent="applyLink"
            />
            <div class="flex items-center justify-end gap-2">
              <Button
                v-if="editor?.isActive('link')"
                type="button"
                variant="danger"
                outline
                size="sm"
                :test-id="`${testId}-link-remove-btn`"
                class="h-7 px-2 text-xs"
                @click="removeLink"
              >
                {{ text.linkRemove }}
              </Button>
              <Button
                type="button"
                variant="default"
                size="sm"
                :test-id="`${testId}-link-apply-btn`"
                class="h-7 px-3 text-xs"
                @click="applyLink"
              >
                {{ text.linkApply }}
              </Button>
            </div>
          </div>
        </PopoverContent>
      </PopoverRoot>

      <Tooltip>
        <template #trigger>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            :disabled="disabled"
            :test-id="`${testId}-clear-formatting-btn`"
            class="size-7 p-0"
            @click="editor.chain().focus().clearNodes().unsetAllMarks().run()"
          >
            <Icon icon="hugeicons--text-clear" />
          </Button>
        </template>
        {{ text.clearFormatting }}
      </Tooltip>
    </div>
  </div>
</template>
