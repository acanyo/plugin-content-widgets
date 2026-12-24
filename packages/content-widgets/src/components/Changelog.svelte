<script lang="ts">
  import { safeOptionalHref } from "./contentWidgetRenderUtils";

  export type ChangelogItemType = "added" | "fixed" | "changed" | "breaking" | "removed" | "perf";

  export interface ChangelogItem {
    type: ChangelogItemType;
    text: string;
  }

  interface Props {
    version?: string;
    date?: string;
    title?: string;
    tag?: string;
    href?: string;
    items?: ChangelogItem[];
  }

  const TYPE_LABELS: Record<ChangelogItemType, string> = {
    added: "新增",
    fixed: "修复",
    changed: "优化",
    breaking: "破坏性",
    removed: "移除",
    perf: "性能",
  };

  let {
    version = "v1.0.0",
    date = "",
    title = "",
    tag = "",
    href = "",
    items = [],
  }: Props = $props();

  let safeLink = $derived(safeOptionalHref(href));
  let validItems = $derived(
    items
      .map((item) => ({
        type: (item.type in TYPE_LABELS ? item.type : "added") as ChangelogItemType,
        text: item.text.trim(),
      }))
      .filter((item) => item.text.length > 0),
  );
</script>

<section class="xhhao-com-changelog" aria-label={title || version}>
  <header class="xhhao-com-changelog-header">
    <div class="xhhao-com-changelog-title-group">
      {#if version}
        <span class="xhhao-com-changelog-version">{version}</span>
      {/if}
      {#if title}
        <strong class="xhhao-com-changelog-title">{title}</strong>
      {/if}
      {#if tag}
        <span class="xhhao-com-changelog-tag">{tag}</span>
      {/if}
    </div>
    <div class="xhhao-com-changelog-meta">
      {#if date}
        <time class="xhhao-com-changelog-date">{date}</time>
      {/if}
      {#if safeLink}
        <a
          class="xhhao-com-changelog-link"
          href={safeLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          查看发布 ↗
        </a>
      {/if}
    </div>
  </header>

  {#if validItems.length > 0}
    <ul class="xhhao-com-changelog-list">
      {#each validItems as item, index (`${item.type}-${index}`)}
        <li class="xhhao-com-changelog-item">
          <span class={`xhhao-com-changelog-badge is-${item.type}`}>
            {TYPE_LABELS[item.type]}
          </span>
          <span class="xhhao-com-changelog-text">{item.text}</span>
        </li>
      {/each}
    </ul>
  {:else}
    <div class="xhhao-com-changelog-empty">请添加版本变更条目</div>
  {/if}
</section>
