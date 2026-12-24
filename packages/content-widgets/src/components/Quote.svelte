<script lang="ts">
  import { quoteIcon } from "./icons/quoteIcons";
  import { safeImage } from "./contentWidgetRenderUtils";
  import { getSyncSvgSanitizer, loadSvgSanitizer } from "./svgSanitizerBridge";

  let { icon, content = "" }: { icon?: string; content?: string } = $props();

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
</script>

<div class="xhhao-com-quote">
  <div class="xhhao-com-quote-icon">
    {#if sanitizedCustomSvg}
      <span aria-hidden="true">{@html sanitizedCustomSvg}</span>
    {:else if customIconImage && failedIconImage !== customIconImage}
      <img
        src={customIconImage}
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        onerror={() => (failedIconImage = customIconImage)}
      />
    {:else if customIconText}
      <span aria-hidden="true">{customIconText}</span>
    {:else}
      <span aria-hidden="true">{@html quoteIcon}</span>
    {/if}
  </div>
  <div class="xhhao-com-quote-content">{@html content}</div>
</div>
