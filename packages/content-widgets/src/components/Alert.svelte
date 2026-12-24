<script lang="ts">
  import { alertIcons } from "./icons/alertIcons";
  import { safeImage } from "./contentWidgetRenderUtils";
  import { getSyncSvgSanitizer, loadSvgSanitizer } from "./svgSanitizerBridge";

  type AlertType = "tip" | "info" | "question" | "warning" | "error";

  const alertConfig: Record<AlertType, { color: string; title: string }> = {
    tip: { color: "#2fb579", title: "提醒" },
    info: { color: "#64748b", title: "信息" },
    question: { color: "#2f8df4", title: "问题" },
    warning: { color: "#f59e0b", title: "警告" },
    error: { color: "#ef4444", title: "错误" },
  };

  let {
    type = "tip",
    title,
    icon,
    card = false,
    gradient = true,
    content = "",
  }: {
    type?: AlertType;
    title?: string;
    icon?: string;
    card?: boolean;
    gradient?: boolean;
    content?: string;
  } = $props();

  let config = $derived(alertConfig[type] || alertConfig.tip);
  let normalizedCustomIcon = $derived(typeof icon === "string" ? icon.trim() : "");
  let customIconLooksLikeSvg = $derived(/^<svg(?:\s|>)/i.test(normalizedCustomIcon));
  let asyncSanitizedSvg = $state("");

  $effect(() => {
    const raw = normalizedCustomIcon;
    if (!customIconLooksLikeSvg) {
      asyncSanitizedSvg = "";
      return;
    }

    const sync = getSyncSvgSanitizer();
    if (sync) {
      asyncSanitizedSvg = sync(raw);
      return;
    }

    let cancelled = false;
    asyncSanitizedSvg = "";
    void loadSvgSanitizer().then((sanitize) => {
      if (!cancelled) {
        asyncSanitizedSvg = sanitize(raw);
      }
    });
    return () => {
      cancelled = true;
    };
  });

  let sanitizedCustomSvg = $derived.by(() => {
    if (!customIconLooksLikeSvg) {
      return "";
    }
    const sync = getSyncSvgSanitizer();
    return sync ? sync(normalizedCustomIcon) : asyncSanitizedSvg;
  });
  let customIconImage = $derived(safeImage(normalizedCustomIcon));
  let failedIconImage = $state("");
  let customIconText = $derived(
    normalizedCustomIcon && !customIconLooksLikeSvg && !customIconImage ? normalizedCustomIcon : "",
  );
  let builtInIcon = $derived(alertIcons[type] || alertIcons.tip);
</script>

<div
  class={`xhhao-com-alert xhhao-com-alert-type-${type}${card ? " xhhao-com-alert-card" : ""}${gradient ? "" : " xhhao-com-alert-no-gradient"}`}
  style:--xhhao-com-primary={config.color}
>
  <div class="xhhao-com-alert-title">
    <span class="xhhao-com-alert-title-icon" aria-hidden="true">
      {#if sanitizedCustomSvg}
        {@html sanitizedCustomSvg}
      {:else if customIconImage && failedIconImage !== customIconImage}
        <img
          src={customIconImage}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          onerror={() => (failedIconImage = customIconImage)}
        />
      {:else if customIconText}
        {customIconText}
      {:else}
        {@html builtInIcon}
      {/if}
    </span>
    {title || config.title}
  </div>
  <div class="xhhao-com-alert-body">
    {@html content}
  </div>
</div>
