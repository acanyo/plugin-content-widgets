<script lang="ts">
  import { safeImage } from "./contentWidgetRenderUtils";

  export interface QrItem {
    label: string;
    tip?: string;
    image?: string;
    badge?: string;
  }

  interface Props {
    title?: string;
    description?: string;
    items?: QrItem[];
  }

  let { title = "", description = "", items = [] }: Props = $props();

  let failedMap = $state<Record<number, boolean>>({});

  let safeItems = $derived(
    items.map((item, index) => ({
      label: item.label.trim() || `二维码 ${index + 1}`,
      tip: (item.tip || "").trim(),
      image: safeImage(item.image),
      badge: (item.badge || "").trim(),
    })),
  );
</script>

<section class="xhhao-com-qr-card" aria-label={title || "二维码卡片"}>
  {#if title || description}
    <header class="xhhao-com-qr-card-header">
      {#if title}
        <strong class="xhhao-com-qr-card-title">{title}</strong>
      {/if}
      {#if description}
        <p class="xhhao-com-qr-card-desc">{description}</p>
      {/if}
    </header>
  {/if}

  {#if safeItems.length > 0}
    <div class="xhhao-com-qr-card-grid" class:is-single={safeItems.length === 1}>
      {#each safeItems as item, index (`${item.label}-${index}`)}
        <div class="xhhao-com-qr-card-item">
          <div class="xhhao-com-qr-card-frame">
            {#if item.image && !failedMap[index]}
              <img
                src={item.image}
                alt={item.label}
                loading="lazy"
                referrerpolicy="no-referrer"
                onerror={() => {
                  failedMap = { ...failedMap, [index]: true };
                }}
              />
            {:else}
              <div class="xhhao-com-qr-card-placeholder" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="14" y="3" width="7" height="7" rx="1"></rect>
                  <rect x="3" y="14" width="7" height="7" rx="1"></rect>
                  <path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z"></path>
                </svg>
                <span>未设置图片</span>
              </div>
            {/if}
          </div>
          <div class="xhhao-com-qr-card-info">
            <div class="xhhao-com-qr-card-label-row">
              <strong class="xhhao-com-qr-card-label">{item.label}</strong>
              {#if item.badge}
                <span class="xhhao-com-qr-card-badge">{item.badge}</span>
              {/if}
            </div>
            {#if item.tip}
              <p class="xhhao-com-qr-card-tip">{item.tip}</p>
            {/if}
          </div>
        </div>
      {/each}
    </div>
  {:else}
    <div class="xhhao-com-qr-card-empty">请添加至少一个二维码项</div>
  {/if}
</section>
