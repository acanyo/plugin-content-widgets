<script lang="ts">
  import { marked } from "marked";
  import { contentWidgetIcons } from "./icons/contentWidgetIcons";
  import ContentWidgetIcon from "./ContentWidgetIcon.svelte";
  import { sanitizeMarkdownHtml } from "./sanitizeContentWidgetHtml";
  import {
    safeAppearance,
    safeColor,
    type ContentWidgetAppearance,
  } from "./contentWidgetRenderUtils";

  type AdmonitionType = "tip" | "info" | "warning" | "danger" | "success" | "question" | "example" | "quote" | "bug";

  const presets: Record<AdmonitionType, { title: string; accent: string; background: string; text: string; icon: string }> = {
    tip: { title: "提醒", accent: "#00bfa5", background: "#f0fdfa", text: "#134e4a", icon: "lightbulb" },
    info: { title: "信息", accent: "#0ea5e9", background: "#f0f9ff", text: "#0c4a6e", icon: "info" },
    warning: { title: "警告", accent: "#f59e0b", background: "#fffbeb", text: "#78350f", icon: "warning" },
    danger: { title: "危险", accent: "#ef4444", background: "#fef2f2", text: "#7f1d1d", icon: "error" },
    success: { title: "成功", accent: "#22c55e", background: "#f0fdf4", text: "#14532d", icon: "check-circle" },
    question: { title: "问题", accent: "#6366f1", background: "#eef2ff", text: "#312e81", icon: "question" },
    example: { title: "示例", accent: "#8b5cf6", background: "#f5f3ff", text: "#4c1d95", icon: "code" },
    quote: { title: "引用", accent: "#64748b", background: "#f8fafc", text: "#334155", icon: "quote" },
    bug: { title: "Bug", accent: "#f43f5e", background: "#fff1f2", text: "#881337", icon: "bug" },
  };

  let {
    type = "tip",
    title,
    showTitle = false,
    collapsible = false,
    defaultOpen = false,
    accentColor,
    backgroundColor,
    textColor,
    appearance = "custom",
    icon,
    iconName,
    content = "这里写提示内容。",
  }: {
    type?: AdmonitionType;
    title?: string;
    showTitle?: boolean;
    collapsible?: boolean;
    defaultOpen?: boolean;
    accentColor?: string;
    backgroundColor?: string;
    textColor?: string;
    appearance?: ContentWidgetAppearance;
    icon?: string;
    iconName?: string;
    content?: string;
  } = $props();

  let preset = $derived(presets[type] || presets.tip);
  let resolvedAppearance = $derived(safeAppearance(appearance));
  let customIcon = $derived(typeof icon === "string" ? icon.trim() : "");
  let builtInIcon = $derived(
    iconName === "none" ? "" : contentWidgetIcons[iconName || preset.icon] || "",
  );
  let hasIcon = $derived(Boolean(customIcon || builtInIcon));
  let shouldShowTitle = $derived(
    showTitle || Boolean(typeof title === "string" && title.trim() !== ""),
  );
  function normalizeMarkdownContent(raw: string) {
    const cleaned = raw.replace(/^[\u200B-\u200F\uFEFF]+/, "");
    const lines = cleaned.replace(/\r\n?/g, "\n").split("\n");
    const nonEmpty = lines.filter((line) => line.trim().length > 0);
    if (nonEmpty.length === 0) {
      return "";
    }
    const minIndent = Math.min(
      ...nonEmpty.map((line) => {
        const match = line.match(/^[ \t]*/);
        return match ? match[0].length : 0;
      }),
    );
    return (minIndent > 0 ? lines.map((line) => line.slice(minIndent)) : lines)
      .join("\n")
      .trim();
  }

  let renderedContent = $derived(
    sanitizeMarkdownHtml(
      marked.parse(normalizeMarkdownContent(content), {
        async: false,
        breaks: true,
        gfm: true,
      }),
    ),
  );
</script>

<aside
  class={`xhhao-com-admonition xhhao-com-admonition-type-${type} xhhao-com-admonition-appearance-${resolvedAppearance}`}
  style:--xhhao-com-admonition-accent-source={safeColor(accentColor, preset.accent)}
  style:--xhhao-com-admonition-bg-source={safeColor(backgroundColor, preset.background)}
  style:--xhhao-com-admonition-text-source={safeColor(textColor, preset.text)}
>
  {#if collapsible}
    <details open={defaultOpen}>
      <summary class="xhhao-com-admonition-title">
        {#if hasIcon}
          <span class="xhhao-com-admonition-icon" aria-hidden="true">
            <ContentWidgetIcon {customIcon} {builtInIcon} />
          </span>
        {/if}
        <strong>{title || preset.title}</strong>
        <span class="xhhao-com-admonition-chevron" aria-hidden="true">⌄</span>
      </summary>
      <div class="xhhao-com-admonition-body">{@html renderedContent}</div>
    </details>
  {:else}
    {#if shouldShowTitle}
      <div class="xhhao-com-admonition-title">
        {#if hasIcon}
          <span class="xhhao-com-admonition-icon" aria-hidden="true">
            <ContentWidgetIcon {customIcon} {builtInIcon} />
          </span>
        {/if}
        <strong>{title || preset.title}</strong>
      </div>
    {/if}
    <div class="xhhao-com-admonition-body">{@html renderedContent}</div>
  {/if}
</aside>
