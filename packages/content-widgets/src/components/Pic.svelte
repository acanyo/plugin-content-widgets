<script lang="ts">
  import { safeCssSize, safeImage } from "./contentWidgetRenderUtils";

  let {
    src = "",
    caption,
    alt,
    width,
    height,
  }: {
    src?: string;
    caption?: string;
    alt?: string;
    width?: string | number;
    height?: string | number;
  } = $props();

  let resolvedSrc = $derived(safeImage(src));
  let resolvedWidth = $derived(safeCssSize(width));
  let resolvedHeight = $derived(safeCssSize(height));
  let failedSrc = $state("");
</script>

<figure class="xhhao-com-pic">
  {#if resolvedSrc && failedSrc !== resolvedSrc}
    <img
      src={resolvedSrc}
      alt={alt || caption || ""}
      loading="lazy"
      decoding="async"
      style:width={resolvedWidth}
      style:height={resolvedHeight}
      onerror={() => (failedSrc = resolvedSrc)}
    />
  {:else if resolvedSrc}
    <div class="xhhao-com-pic-error" role="img" aria-label={alt || caption || "图片加载失败"}>
      图片加载失败
    </div>
  {:else}
    <div class="xhhao-com-pic-empty" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <circle cx="8.5" cy="9.5" r="1.5" />
        <path d="m21 16-5-5-4 4-2-2-5 5" />
      </svg>
      <span>请设置图片地址</span>
    </div>
  {/if}
  {#if caption}
    <figcaption>{caption}</figcaption>
  {/if}
</figure>
