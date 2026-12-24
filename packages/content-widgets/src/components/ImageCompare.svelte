<script lang="ts">
  import { safeImage } from "./contentWidgetRenderUtils";

  interface Props {
    before?: string;
    after?: string;
    beforeLabel?: string;
    afterLabel?: string;
    initial?: number;
    caption?: string;
    ratio?: "auto" | "16:9" | "4:3" | "1:1";
  }

  let {
    before = "",
    after = "",
    beforeLabel = "修改前",
    afterLabel = "修改后",
    initial = 50,
    caption = "",
    ratio = "16:9",
  }: Props = $props();

  const clampInitial = (val: number) => Math.min(100, Math.max(0, Number.isFinite(val) ? val : 50));
  let draggedPosition = $state<number | null>(null);
  let position = $derived(draggedPosition ?? clampInitial(initial));
  let dragging = $state(false);
  let stageEl = $state<HTMLDivElement | null>(null);
  let beforeFailed = $state(false);
  let afterFailed = $state(false);

  let beforeUrl = $derived(safeImage(before));
  let afterUrl = $derived(safeImage(after));
  let resolvedRatio = $derived(
    ratio === "16:9" || ratio === "4:3" || ratio === "1:1" || ratio === "auto" ? ratio : "16:9",
  );

  $effect(() => {
    beforeUrl;
    beforeFailed = false;
  });

  $effect(() => {
    afterUrl;
    afterFailed = false;
  });

  function updateFromClientX(clientX: number) {
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    draggedPosition = Math.min(100, Math.max(0, Math.round(pct * 10) / 10));
  }

  function handlePointerDown(event: PointerEvent) {
    if (!stageEl) return;
    dragging = true;
    stageEl.setPointerCapture?.(event.pointerId);
    updateFromClientX(event.clientX);
  }

  function handlePointerMove(event: PointerEvent) {
    if (!dragging) return;
    updateFromClientX(event.clientX);
  }

  function handlePointerUp(event: PointerEvent) {
    if (!dragging) return;
    dragging = false;
    stageEl?.releasePointerCapture?.(event.pointerId);
  }
</script>

<figure class="xhhao-com-image-compare">
  {#if beforeUrl && afterUrl && !beforeFailed && !afterFailed}
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      bind:this={stageEl}
      class="xhhao-com-image-compare-stage"
      class:is-dragging={dragging}
      data-ratio={resolvedRatio}
      style:--xhhao-com-ic-pos={`${position}%`}
      onpointerdown={handlePointerDown}
      onpointermove={handlePointerMove}
      onpointerup={handlePointerUp}
      onpointercancel={handlePointerUp}
    >
      <img
        class="xhhao-com-image-compare-img xhhao-com-image-compare-after"
        src={afterUrl}
        alt={afterLabel}
        draggable="false"
        referrerpolicy="no-referrer"
        onerror={() => (afterFailed = true)}
      />
      <div class="xhhao-com-image-compare-before-wrap">
        <img
          class="xhhao-com-image-compare-img xhhao-com-image-compare-before"
          src={beforeUrl}
          alt={beforeLabel}
          draggable="false"
          referrerpolicy="no-referrer"
          onerror={() => (beforeFailed = true)}
        />
      </div>

      {#if beforeLabel}
        <span class="xhhao-com-image-compare-label is-before">{beforeLabel}</span>
      {/if}
      {#if afterLabel}
        <span class="xhhao-com-image-compare-label is-after">{afterLabel}</span>
      {/if}

      <div class="xhhao-com-image-compare-divider" aria-hidden="true">
        <span class="xhhao-com-image-compare-handle">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M7.5 6.5L4 10l3.5 3.5"></path>
            <path d="M12.5 6.5L16 10l-3.5 3.5"></path>
          </svg>
        </span>
      </div>

      <input
        class="xhhao-com-image-compare-range"
        type="range"
        min="0"
        max="100"
        step="1"
        aria-label="拖动对比前后图片"
        value={position}
        oninput={(e) => {
          draggedPosition = clampInitial(Number((e.currentTarget as HTMLInputElement).value));
        }}
        onpointerdown={(e) => e.stopPropagation()}
      />
    </div>
  {:else}
    <div class="xhhao-com-image-compare-empty">
      请设置「修改前」与「修改后」两张有效图片地址
    </div>
  {/if}

  {#if caption}
    <figcaption class="xhhao-com-image-compare-caption">{caption}</figcaption>
  {/if}
</figure>
