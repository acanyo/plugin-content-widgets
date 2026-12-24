<script lang="ts" setup>
import '@/styles/content-widget-editor.css'
import { NodeViewWrapper, nodeViewProps } from '@halo-dev/richtext-editor'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  getContentWidgetDefinitionByTagName,
  getContentWidgetEditorFields,
} from '@/editor/content-widget-registry'
import { registerContentWidgetOutsideInteraction } from '@/editor/content-widget-outside-interaction'
import type { ContentWidgetNodeAttrs } from '@/editor/content-widget-types'
import ContentWidgetEditorField from './ContentWidgetEditorField.vue'
import ContentWidgetRenderer from './ContentWidgetRenderer.vue'

const props = defineProps(nodeViewProps)
const isInline = computed(() => props.node.type.name.includes('Inline'))
const widget = computed(() => ({
  tagName: props.node.attrs.tagName,
  attributes: props.node.attrs.attributes || {},
  innerHTML: props.node.attrs.innerHTML || '',
  title: props.node.attrs.title,
}))
const fields = computed(() => getContentWidgetEditorFields(widget.value.tagName))
const hasEditableFields = computed(() => fields.value.length > 0)
const definition = computed(() => getContentWidgetDefinitionByTagName(widget.value.tagName))
const title = computed(() => definition.value?.title || widget.value.title || '文章组件')
const interactionRoot = ref<HTMLElement | null>(null)
const editorOpen = ref(false)
const externalOverlayOpen = ref(false)
let unregisterOutsideInteraction: (() => void) | undefined

watch(
  () => props.selected,
  (selected, prevSelected) => {
    if (selected) {
      editorOpen.value = true
    } else if (prevSelected) {
      editorOpen.value = false
    }
  },
  { immediate: true },
)

function closeEditor() {
  editorOpen.value = false
}

function openEditor() {
  editorOpen.value = true
}

function setExternalOverlayOpen(visible: boolean) {
  externalOverlayOpen.value = visible
}

function isTextEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  if (target instanceof HTMLTextAreaElement || target.isContentEditable) {
    return true
  }
  if (target instanceof HTMLInputElement) {
    return !['checkbox', 'radio', 'button', 'submit', 'reset', 'color'].includes(target.type)
  }
  return false
}

function handleEditorKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.stopPropagation()
    event.preventDefault()
    closeEditor()
    return
  }

  const isUndoRedo =
    (event.metaKey || event.ctrlKey) &&
    (event.key.toLowerCase() === 'z' || (!event.metaKey && event.key.toLowerCase() === 'y'))

  if (isUndoRedo && !isTextEditableTarget(event.target)) {
    return
  }

  event.stopPropagation()
}

function syncOutsideInteraction() {
  unregisterOutsideInteraction?.()
  unregisterOutsideInteraction = undefined

  if (!editorOpen.value || !interactionRoot.value) return

  unregisterOutsideInteraction = registerContentWidgetOutsideInteraction({
    root: () => interactionRoot.value,
    close: closeEditor,
    shouldIgnore: () => externalOverlayOpen.value,
  })
}

watch(editorOpen, syncOutsideInteraction, { flush: 'post' })
onMounted(syncOutsideInteraction)

onBeforeUnmount(() => {
  unregisterOutsideInteraction?.()
})

function updateWidget(nextWidget: ContentWidgetNodeAttrs) {
  const position = props.getPos()
  const nextAttrs = {
    tagName: nextWidget.tagName,
    attributes: nextWidget.attributes || {},
    innerHTML: nextWidget.innerHTML || '',
    title: nextWidget.title || props.node.attrs.title,
  }

  if (typeof position !== 'number') {
    props.updateAttributes(nextAttrs)
    return
  }

  props.editor.commands.command(({ tr }) => {
    const node = tr.doc.nodeAt(position)

    if (!node || node.type.name !== props.node.type.name) {
      return false
    }

    tr.setNodeMarkup(position, undefined, {
      ...props.node.attrs,
      ...nextAttrs,
    })
    return true
  })
}
</script>

<template>
  <NodeViewWrapper
    :as="isInline ? 'span' : 'div'"
    class="content-widget-node"
    :class="{
      'content-widget-node--inline': isInline,
      'content-widget-node--selected': selected || editorOpen,
    }"
  >
    <component
      :is="isInline ? 'span' : 'div'"
      ref="interactionRoot"
      class="content-widget-node__interaction-root"
      @click="openEditor"
    >
      <ContentWidgetRenderer
        class="content-widget-node__preview"
        :widget="widget"
        :inline="isInline"
      />

      <component
        :is="isInline ? 'span' : 'div'"
        v-if="editorOpen"
        class="content-widget-node__editor"
        :class="{ 'content-widget-node__editor--inline': isInline }"
        contenteditable="false"
        @pointerdown.stop
        @mousedown.stop
        @click.stop
        @input.stop
        @focusin.stop
        @focusout.stop
        @keydown="handleEditorKeydown"
        @keyup.stop
      >
        <span class="content-widget-node__editor-head">
          <strong>{{ title }}</strong>
          <span class="content-widget-node__head-actions">
            <span class="content-widget-node__kind">{{ isInline ? '行内组件' : '块级组件' }}</span>
            <button
              type="button"
              class="content-widget-node__close"
              aria-label="收起配置面板"
              title="收起配置面板"
              @click="closeEditor"
            >
              ×
            </button>
          </span>
        </span>

        <template v-if="hasEditableFields">
          <ContentWidgetEditorField
            v-for="field in fields"
            :key="field.name"
            :widget="widget"
            :field="field"
            :inline="isInline"
            :class="{ 'content-widget-node__field--half': field.layout === 'half' }"
            @update="updateWidget"
            @overlay-change="setExternalOverlayOpen"
          />
        </template>
        <span v-else class="content-widget-node__editor-empty">这个组件无需配置。</span>
      </component>
    </component>
  </NodeViewWrapper>
</template>

<style scoped>
@layer halo-plugins.content-widgets {
  .content-widget-node {
    display: block;
    position: relative;
    margin: 0.5em 0;
    border-radius: var(--ui-radius-lg);
    min-width: 0;
    line-height: normal;
  }

  .content-widget-node--inline {
    display: inline;
    align-items: center;
    margin: 0 0.15em;
    vertical-align: baseline;
  }

  .content-widget-node--selected {
    outline: 2px solid color-mix(in oklab, var(--ui-color-ring) 45%, transparent);
    outline-offset: 3px;
  }

  .content-widget-node__preview {
    display: block;
    min-width: 0;
    pointer-events: none;
  }

  .content-widget-node--inline .content-widget-node__preview {
    display: inline;
  }

  .content-widget-node__editor {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
    margin-top: 10px;
    padding: 12px;
    border: 1px solid var(--cw-editor-border);
    border-radius: var(--ui-radius-lg);
    background: var(--cw-editor-bg);
    box-shadow: none;
  }

  .content-widget-node__editor--inline {
    position: absolute;
    z-index: 20;
    top: calc(100% + 8px);
    left: 0;
    width: min(560px, calc(100vw - 48px));
    margin-top: 0;
    background: var(--cw-editor-elevated);
    box-shadow: var(--ui-shadow-md);
  }

  .content-widget-node__editor-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-width: 0;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--cw-editor-border);
  }

  .content-widget-node__interaction-root {
    display: contents;
  }

  .content-widget-node__editor-head,
  .content-widget-node__editor-empty,
  .content-widget-node__editor > :not(.content-widget-node__field--half) {
    grid-column: 1 / -1;
  }

  @media (max-width: 640px) {
    .content-widget-node__editor {
      grid-template-columns: minmax(0, 1fr);
    }

    .content-widget-node__field--half {
      grid-column: 1 / -1;
    }
  }

  .content-widget-node__editor-head strong {
    color: var(--cw-editor-text);
    font-size: 13px;
    font-weight: 600;
    line-height: 1.4;
  }

  .content-widget-node__head-actions {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: 0 0 auto;
  }

  .content-widget-node__kind {
    flex: 0 0 auto;
    color: var(--cw-editor-muted);
    font-weight: 400;
    font-size: 12px;
    line-height: 1.4;
  }

  .content-widget-node__close {
    display: inline-grid;
    place-items: center;
    width: 22px;
    height: 22px;
    padding: 0;
    border: none;
    border-radius: var(--ui-radius-md);
    background: transparent;
    color: var(--cw-editor-muted);
    font-size: 16px;
    line-height: 1;
    cursor: pointer;
  }

  .content-widget-node__close:hover {
    background: var(--cw-editor-hover);
    color: var(--cw-editor-text);
  }

  .content-widget-node__editor-empty {
    color: var(--cw-editor-muted);
    font-size: 12px;
    line-height: 1.5;
  }
}
</style>
