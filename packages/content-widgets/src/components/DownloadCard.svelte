<script lang="ts">
  import { copyText } from "./clipboard";
  import { safeOptionalHref } from "./contentWidgetRenderUtils";

  export interface DownloadMirrorItem {
    label: string;
    href: string;
    code?: string;
    primary?: boolean;
  }

  interface Props {
    title?: string;
    description?: string;
    version?: string;
    size?: string;
    updated?: string;
    code?: string;
    sha256?: string;
    href?: string;
    buttonText?: string;
    items?: DownloadMirrorItem[];
  }

  let {
    title = "资源下载",
    description = "",
    version = "",
    size = "",
    updated = "",
    code = "",
    sha256 = "",
    href = "",
    buttonText = "立即下载",
    items = [],
  }: Props = $props();

  let copiedKey = $state("");
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  let resolvedItems = $derived.by(() => {
    const normalized = items
      .map((item, idx) => ({
        label: item.label.trim() || `下载源 ${idx + 1}`,
        href: safeOptionalHref(item.href),
        code: (item.code || "").trim(),
        primary: Boolean(item.primary),
      }))
      .filter((item) => item.href || item.label);

    if (normalized.length > 0) {
      if (!normalized.some((item) => item.primary)) {
        normalized[0].primary = true;
      }
      return normalized;
    }

    const fallbackHref = safeOptionalHref(href);
    if (fallbackHref) {
      return [
        {
          label: buttonText.trim() || "立即下载",
          href: fallbackHref,
          code: "",
          primary: true,
        },
      ];
    }
    return [];
  });

  async function handleCopy(key: string, value: string) {
    if (!value) return;
    const ok = await copyText(value);
    if (!ok) return;
    copiedKey = key;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copiedKey = "";
    }, 1800);
  }
</script>

<div class="xhhao-com-download-card">
  <div class="xhhao-com-download-card-head">
    <div class="xhhao-com-download-card-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
        <polyline points="7 10 12 15 17 10"></polyline>
        <line x1="12" y1="15" x2="12" y2="3"></line>
      </svg>
    </div>
    <div class="xhhao-com-download-card-info">
      <div class="xhhao-com-download-card-title-row">
        <strong class="xhhao-com-download-card-title">{title}</strong>
        {#if version}
          <span class="xhhao-com-download-card-pill xhhao-com-download-card-pill-version">{version}</span>
        {/if}
        {#if size}
          <span class="xhhao-com-download-card-pill">{size}</span>
        {/if}
        {#if updated}
          <span class="xhhao-com-download-card-meta">更新于 {updated}</span>
        {/if}
      </div>
      {#if description}
        <p class="xhhao-com-download-card-desc">{description}</p>
      {/if}
    </div>
  </div>

  {#if code || sha256}
    <div class="xhhao-com-download-card-extras">
      {#if code}
        <div class="xhhao-com-download-card-code-box">
          <span class="xhhao-com-download-card-extra-label">提取码</span>
          <code class="xhhao-com-download-card-code">{code}</code>
          <button
            type="button"
            class="xhhao-com-download-card-copy"
            onclick={() => handleCopy("main-code", code)}
          >
            {copiedKey === "main-code" ? "已复制" : "复制"}
          </button>
        </div>
      {/if}
      {#if sha256}
        <div class="xhhao-com-download-card-code-box xhhao-com-download-card-sha">
          <span class="xhhao-com-download-card-extra-label">SHA-256</span>
          <code class="xhhao-com-download-card-code">{sha256}</code>
          <button
            type="button"
            class="xhhao-com-download-card-copy"
            onclick={() => handleCopy("sha256", sha256)}
          >
            {copiedKey === "sha256" ? "已复制" : "复制"}
          </button>
        </div>
      {/if}
    </div>
  {/if}

  {#if resolvedItems.length > 0}
    <div class="xhhao-com-download-card-actions">
      {#each resolvedItems as item, index (`${item.label}-${index}`)}
        <div class="xhhao-com-download-card-action-group">
          {#if item.href}
            <a
              class="xhhao-com-download-card-btn"
              class:is-primary={item.primary}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{item.label}</span>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4.5 11.5L11.5 4.5"></path>
                <path d="M6 4.5H11.5V10"></path>
              </svg>
            </a>
          {:else}
            <span class="xhhao-com-download-card-btn is-disabled">{item.label}</span>
          {/if}
          {#if item.code}
            <button
              type="button"
              class="xhhao-com-download-card-item-code"
              title="点击复制提取码"
              onclick={() => handleCopy(`item-${index}`, item.code)}
            >
              {copiedKey === `item-${index}` ? "已复制" : `码: ${item.code}`}
            </button>
          {/if}
        </div>
      {/each}
    </div>
  {/if}
</div>
