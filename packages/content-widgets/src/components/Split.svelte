<script lang="ts">
  import { safeCssSize } from "./contentWidgetRenderUtils";

  let {
    cols = 2,
    gap = "1rem",
    items = [],
  }: {
    cols?: number | string;
    gap?: string;
    items?: string[];
  } = $props();

  let gridTemplateColumns = $derived.by(() => {
    const raw = String(cols ?? "").trim();
    if (/^\d+$/.test(raw)) {
      const count = Math.max(1, Math.min(12, Number(raw)));
      return `repeat(${count}, minmax(0, 1fr))`;
    }
    const minSize = safeCssSize(raw);
    if (minSize) {
      return `repeat(auto-fill, minmax(min(${minSize}, 100%), 1fr))`;
    }
    return "repeat(2, minmax(0, 1fr))";
  });

  let resolvedGap = $derived(safeCssSize(gap) || "1rem");
</script>

<div
  class="xhhao-com-split"
  style:--xhhao-com-split-cols={gridTemplateColumns}
  style:gap={resolvedGap}
>
  {#each items as item}
    <div>{@html item}</div>
  {/each}
</div>
