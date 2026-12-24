<script lang="ts">
  import { safeImage } from "./contentWidgetRenderUtils";
  import { getSyncSvgSanitizer, loadSvgSanitizer } from "./svgSanitizerBridge";

  let {
    customIcon = "",
    builtInIcon = "",
  }: {
    customIcon?: string;
    builtInIcon?: string;
  } = $props();

  let normalizedCustomIcon = $derived(typeof customIcon === "string" ? customIcon.trim() : "");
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
  let imageUrl = $derived(safeImage(normalizedCustomIcon));
  let failedImageUrl = $state("");
</script>

{#if sanitizedCustomSvg}
  {@html sanitizedCustomSvg}
{:else if imageUrl && failedImageUrl !== imageUrl}
  <img
    src={imageUrl}
    alt=""
    loading="lazy"
    referrerpolicy="no-referrer"
    onerror={() => (failedImageUrl = imageUrl)}
  />
{:else if normalizedCustomIcon && !customIconLooksLikeSvg && !imageUrl}
  {normalizedCustomIcon}
{:else if builtInIcon}
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{@html builtInIcon}</svg>
{/if}
