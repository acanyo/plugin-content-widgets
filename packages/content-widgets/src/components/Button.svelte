<script lang="ts">
  import { safeImage, safeOptionalHref } from "./contentWidgetRenderUtils";
  import { getSyncSvgSanitizer, loadSvgSanitizer } from "./svgSanitizerBridge";

  type ButtonType = "primary" | "secondary" | "ghost";

  let {
    href,
    target = "_self",
    type = "primary",
    icon,
    content = "",
  }: {
    href?: string;
    target?: string;
    type?: ButtonType;
    icon?: string;
    content?: string;
  } = $props();

  let resolvedHref = $derived(safeOptionalHref(href));
  let rel = $derived(target === "_blank" ? "noopener noreferrer" : undefined);
  let normalizedIcon = $derived(typeof icon === "string" ? icon.trim() : "");
  let iconLooksLikeSvg = $derived(/^<svg(?:\s|>)/i.test(normalizedIcon));
  let asyncSanitizedSvg = $state("");

  $effect(() => {
    const raw = normalizedIcon;
    if (!iconLooksLikeSvg) {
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

  let sanitizedIconSvg = $derived.by(() => {
    if (!iconLooksLikeSvg) {
      return "";
    }
    const sync = getSyncSvgSanitizer();
    return sync ? sync(normalizedIcon) : asyncSanitizedSvg;
  });
  let iconImage = $derived(safeImage(normalizedIcon));
  let failedIconImage = $state("");
  let activeIconImage = $derived(iconImage && failedIconImage !== iconImage ? iconImage : "");
  let iconText = $derived(
    normalizedIcon && !iconLooksLikeSvg && !iconImage ? normalizedIcon : "",
  );
  let hasIcon = $derived(Boolean(sanitizedIconSvg || activeIconImage || iconText));
</script>

{#if resolvedHref}
  <a class={`xhhao-com-button xhhao-com-button-type-${type}`} href={resolvedHref} {target} {rel}>
    {#if hasIcon}
      <span class="xhhao-com-button-icon" aria-hidden="true">
        {#if sanitizedIconSvg}{@html sanitizedIconSvg}{:else if activeIconImage}<img src={activeIconImage} alt="" loading="lazy" referrerpolicy="no-referrer" onerror={() => (failedIconImage = iconImage)} />{:else}{iconText}{/if}
      </span>
    {/if}
    <span class="xhhao-com-button-content">{@html content}</span>
  </a>
{:else}
  <span class={`xhhao-com-button xhhao-com-button-type-${type}`}>
    {#if hasIcon}
      <span class="xhhao-com-button-icon" aria-hidden="true">
        {#if sanitizedIconSvg}{@html sanitizedIconSvg}{:else if activeIconImage}<img src={activeIconImage} alt="" loading="lazy" referrerpolicy="no-referrer" onerror={() => (failedIconImage = iconImage)} />{:else}{iconText}{/if}
      </span>
    {/if}
    <span class="xhhao-com-button-content">{@html content}</span>
  </span>
{/if}
