<script lang="ts">
  import { safeCssSize, safeResourceUrl } from "./contentWidgetRenderUtils";

  let {
    src = "",
    title,
    width,
    height,
  }: {
    src?: string;
    title?: string;
    width?: string | number;
    height?: string | number;
  } = $props();

  let resolvedSrc = $derived(safeResourceUrl(src));
  let resolvedWidth = $derived(safeCssSize(width));
  let resolvedHeight = $derived(safeCssSize(height));
</script>

<div class="xhhao-com-pdf">
  {#if title}
    <div class="xhhao-com-pdf__header">
      <svg class="xhhao-com-pdf__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
      <span class="xhhao-com-pdf__title">{title}</span>
      {#if resolvedSrc}
        <a class="xhhao-com-pdf__download" href={resolvedSrc} download target="_blank" rel="noopener noreferrer" title="下载 PDF" aria-label="下载 PDF">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        </a>
      {/if}
    </div>
  {/if}
  {#if resolvedSrc}
    <div class="xhhao-com-pdf__body" style:width={resolvedWidth} style:height={resolvedHeight}>
      <iframe src={resolvedSrc} title={title || "PDF 预览"} loading="lazy"></iframe>
    </div>
    <div class="xhhao-com-pdf__actions">
      <a class="xhhao-com-pdf__fallback" href={resolvedSrc} target="_blank" rel="noopener noreferrer">
        在新窗口打开 PDF
      </a>
      <a class="xhhao-com-pdf__fallback" href={resolvedSrc} download target="_blank" rel="noopener noreferrer">
        下载 PDF
      </a>
    </div>
  {:else}
    <div class="xhhao-com-pdf__empty">请设置有效的 PDF 文件地址</div>
  {/if}
</div>
