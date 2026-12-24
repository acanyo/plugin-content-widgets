<script lang="ts" setup>
import { mountCustomElements } from '@xhhao/content-widgets'
import '@xhhao/content-widgets/content-widgets.css'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { createSanitizedPreviewFragment } from '@/editor/content-widget-html'
import type { ContentWidgetNodeAttrs } from '@/editor/content-widget-types'

const props = withDefaults(
  defineProps<{
    widget: ContentWidgetNodeAttrs
    inline?: boolean
    passive?: boolean
  }>(),
  {
    inline: false,
    passive: false,
  },
)

const rootRef = ref<HTMLElement>()
let cleanupMountedWidgets: (() => void) | undefined
let disposed = false
let renderVersion = 0
let debounceTimer: ReturnType<typeof setTimeout> | undefined

function unmountCurrentWidgets() {
  cleanupMountedWidgets?.()
  cleanupMountedWidgets = undefined
}

const renderWidget = async () => {
  const version = ++renderVersion
  unmountCurrentWidgets()

  const root = rootRef.value
  if (disposed || !root) {
    return
  }

  root.replaceChildren(createSanitizedPreviewFragment(props.widget))
  await nextTick()

  if (disposed || version !== renderVersion || !rootRef.value || rootRef.value !== root) {
    return
  }

  cleanupMountedWidgets = mountCustomElements(root)
}

function scheduleRender() {
  if (debounceTimer !== undefined) {
    clearTimeout(debounceTimer)
  }
  debounceTimer = setTimeout(() => {
    debounceTimer = undefined
    void renderWidget()
  }, 120)
}

watch(
  () => props.widget,
  () => {
    scheduleRender()
  },
  { deep: true, flush: 'post' },
)

onMounted(() => {
  void renderWidget()
})

onBeforeUnmount(() => {
  disposed = true
  renderVersion += 1
  if (debounceTimer !== undefined) {
    clearTimeout(debounceTimer)
    debounceTimer = undefined
  }
  unmountCurrentWidgets()
})
</script>

<template>
  <component
    :is="inline ? 'span' : 'div'"
    ref="rootRef"
    class="content-widget-renderer"
    :inert="passive || undefined"
    :aria-hidden="passive ? 'true' : undefined"
    :class="{
      'content-widget-renderer--inline': inline,
      'content-widget-renderer--passive': passive,
    }"
  />
</template>

<style scoped>
@layer halo-plugins.content-widgets {
  .content-widget-renderer {
    display: block;
    min-width: 0;
  }

  .content-widget-renderer--inline {
    display: inline;
  }

  .content-widget-renderer--passive {
    pointer-events: none;
  }
}
</style>
