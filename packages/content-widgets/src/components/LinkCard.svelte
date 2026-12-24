<script lang="ts">
  import { contentWidgetIcons } from "./icons/contentWidgetIcons";
  import { getLinkCardPreset, type LinkCardPreset } from "./linkCardPresets";
  import ContentWidgetIcon from "./ContentWidgetIcon.svelte";
  import {
    safeAppearance,
    safeColor,
    safeHref,
    safeImage,
    type ContentWidgetAppearance,
  } from "./contentWidgetRenderUtils";

  type LinkCardLayout = "regular" | "compact" | "vertical" | "popover";
  const VALID_LAYOUTS = new Set<LinkCardLayout>(["regular", "compact", "vertical", "popover"]);

  let {
    preset = "github",
    layout = "regular",
    href,
    target = "_blank",
    label,
    title,
    description,
    accentColor,
    backgroundColor,
    textColor,
    icon,
    iconName,
    image,
    showImage = false,
    appearance = "custom",
  }: {
    preset?: LinkCardPreset;
    layout?: LinkCardLayout;
    href?: string;
    target?: string;
    label?: string;
    title?: string;
    description?: string;
    accentColor?: string;
    backgroundColor?: string;
    textColor?: string;
    icon?: string;
    iconName?: string;
    image?: string;
    showImage?: boolean;
    appearance?: ContentWidgetAppearance;
  } = $props();

  let config = $derived(getLinkCardPreset(preset));
  let resolvedAppearance = $derived(safeAppearance(appearance));
  let resolvedLayout = $derived.by<LinkCardLayout>(() => {
    const normalized = typeof layout === "string" ? layout.trim().toLowerCase() : "";
    return VALID_LAYOUTS.has(normalized as LinkCardLayout)
      ? (normalized as LinkCardLayout)
      : "regular";
  });
  let customIcon = $derived(typeof icon === "string" ? icon.trim() : "");
  let builtInIcon = $derived(
    iconName === "none" ? "" : contentWidgetIcons[iconName || config.icon] || "",
  );
  let hasIcon = $derived(Boolean(customIcon || builtInIcon));
  let imageUrl = $derived(safeImage(image));
  let failedImageUrl = $state("");
  let hasMedia = $derived(Boolean(showImage && imageUrl && failedImageUrl !== imageUrl));
  let resolvedHref = $derived(
    safeHref(typeof href === "string" && href.trim() ? href : config.href || "#"),
  );
  let resolvedTitle = $derived(title || config.title);
  let resolvedDescription = $derived(description || config.description);
  let resolvedLabel = $derived(label || config.label);
  let hostLabel = $derived.by(() => {
    if (resolvedHref.startsWith("/")) {
      if (typeof window !== "undefined" && window.location?.hostname) {
        return window.location.hostname.replace(/^www\./i, "");
      }
      return resolvedHref;
    }
    try {
      const parsed = new URL(resolvedHref);
      return parsed.hostname.replace(/^www\./i, "");
    } catch {
      return "";
    }
  });
  let rel = $derived(target === "_blank" ? "noopener noreferrer" : undefined);
  let accentStyle = $derived(safeColor(accentColor, config.accentColor));
  let bgStyle = $derived(
    backgroundColor || resolvedAppearance === "custom"
      ? safeColor(backgroundColor, config.backgroundColor)
      : undefined,
  );
  let textStyle = $derived(
    textColor || resolvedAppearance === "custom"
      ? safeColor(textColor, config.textColor)
      : undefined,
  );

  let popoverDismissed = $state(false);
  function handlePopoverKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      popoverDismissed = true;
    }
  }
</script>

{#if resolvedLayout === "popover"}
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <span
    class={`xhhao-com-link-popover xhhao-com-link-card-appearance-${resolvedAppearance}${popoverDismissed ? " xhhao-com-link-popover-dismissed" : ""}`}
    style:--xhhao-com-link-card-accent-source={accentStyle}
    style:--xhhao-com-link-card-bg-source={bgStyle}
    style:--xhhao-com-link-card-text-source={textStyle}
    onmouseenter={() => (popoverDismissed = false)}
    onfocusin={() => (popoverDismissed = false)}
  >
    <a
      class="xhhao-com-link-popover-trigger"
      href={resolvedHref}
      {target}
      {rel}
      onkeydown={handlePopoverKeydown}
    >
      {#if hasIcon}
        <span class="xhhao-com-link-popover-trigger-icon" aria-hidden="true">
          <ContentWidgetIcon {customIcon} {builtInIcon} />
        </span>
      {/if}
      <span class="xhhao-com-link-popover-trigger-text">{resolvedTitle}</span>
    </a>
    <span class="xhhao-com-link-popover-panel">
      <a
        class={`xhhao-com-link-card xhhao-com-link-card-layout-vertical xhhao-com-link-card-appearance-${resolvedAppearance}${hasMedia ? " xhhao-com-link-card-has-media" : ""}`}
        href={resolvedHref}
        {target}
        {rel}
        onkeydown={handlePopoverKeydown}
      >
        <span class="xhhao-com-link-card-header">
          {#if hasIcon}
            <span class="xhhao-com-link-card-icon" aria-hidden="true">
              <ContentWidgetIcon {customIcon} {builtInIcon} />
            </span>
          {/if}
          <span class="xhhao-com-link-card-host">{hostLabel || resolvedLabel}</span>
        </span>
        {#if hasMedia}
          <span class="xhhao-com-link-card-media">
            <img
              src={imageUrl}
              alt=""
              loading="lazy"
              referrerpolicy="no-referrer"
              onerror={() => (failedImageUrl = imageUrl)}
            />
          </span>
        {/if}
        <span class="xhhao-com-link-card-copy">
          <strong class="xhhao-com-link-card-title">{resolvedTitle}</strong>
          <span class="xhhao-com-link-card-description">{resolvedDescription}</span>
        </span>
        <span class="xhhao-com-link-card-footer">
          {#if hasIcon}
            <span class="xhhao-com-link-card-icon" aria-hidden="true">
              <ContentWidgetIcon {customIcon} {builtInIcon} />
            </span>
          {/if}
          <span class="xhhao-com-link-card-label">{resolvedLabel}</span>
          {#if hostLabel}
            <span class="xhhao-com-link-card-host">{hostLabel}</span>
          {/if}
          <span class="xhhao-com-link-card-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
          </span>
        </span>
      </a>
    </span>
  </span>
{:else if resolvedLayout === "vertical"}
  <a
    class={`xhhao-com-link-card xhhao-com-link-card-layout-vertical xhhao-com-link-card-appearance-${resolvedAppearance}${hasMedia ? " xhhao-com-link-card-has-media" : ""}`}
    style:--xhhao-com-link-card-accent-source={accentStyle}
    style:--xhhao-com-link-card-bg-source={bgStyle}
    style:--xhhao-com-link-card-text-source={textStyle}
    href={resolvedHref}
    {target}
    {rel}
  >
    <span class="xhhao-com-link-card-header">
      {#if hasIcon}
        <span class="xhhao-com-link-card-icon" aria-hidden="true">
          <ContentWidgetIcon {customIcon} {builtInIcon} />
        </span>
      {/if}
      <span class="xhhao-com-link-card-host">{hostLabel || resolvedLabel}</span>
    </span>
    {#if hasMedia}
      <span class="xhhao-com-link-card-media">
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          onerror={() => (failedImageUrl = imageUrl)}
        />
      </span>
    {/if}
    <span class="xhhao-com-link-card-copy">
      <strong class="xhhao-com-link-card-title">{resolvedTitle}</strong>
      <span class="xhhao-com-link-card-description">{resolvedDescription}</span>
    </span>
    <span class="xhhao-com-link-card-footer">
      {#if hasIcon}
        <span class="xhhao-com-link-card-icon" aria-hidden="true">
          <ContentWidgetIcon {customIcon} {builtInIcon} />
        </span>
      {/if}
      <span class="xhhao-com-link-card-label">{resolvedLabel}</span>
      {#if hostLabel}
        <span class="xhhao-com-link-card-host">{hostLabel}</span>
      {/if}
      <span class="xhhao-com-link-card-arrow" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
      </span>
    </span>
  </a>
{:else if resolvedLayout === "compact"}
  <a
    class={`xhhao-com-link-card xhhao-com-link-card-layout-compact xhhao-com-link-card-appearance-${resolvedAppearance}`}
    style:--xhhao-com-link-card-accent-source={accentStyle}
    style:--xhhao-com-link-card-bg-source={bgStyle}
    style:--xhhao-com-link-card-text-source={textStyle}
    href={resolvedHref}
    {target}
    {rel}
  >
    {#if hasIcon}
      <span class="xhhao-com-link-card-icon" aria-hidden="true">
        <ContentWidgetIcon {customIcon} {builtInIcon} />
      </span>
    {/if}
    <strong class="xhhao-com-link-card-title">{resolvedTitle}</strong>
    <span class="xhhao-com-link-card-host">{hostLabel || resolvedLabel}</span>
    <span class="xhhao-com-link-card-arrow" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
    </span>
  </a>
{:else}
  <a
    class={`xhhao-com-link-card xhhao-com-link-card-layout-regular xhhao-com-link-card-appearance-${resolvedAppearance}${hasMedia ? " xhhao-com-link-card-has-media" : ""}`}
    style:--xhhao-com-link-card-accent-source={accentStyle}
    style:--xhhao-com-link-card-bg-source={bgStyle}
    style:--xhhao-com-link-card-text-source={textStyle}
    href={resolvedHref}
    {target}
    {rel}
  >
    <span class="xhhao-com-link-card-main">
      <span class="xhhao-com-link-card-copy">
        <strong class="xhhao-com-link-card-title">{resolvedTitle}</strong>
        <span class="xhhao-com-link-card-description">{resolvedDescription}</span>
      </span>
      <span class="xhhao-com-link-card-footer">
        {#if hasIcon}
          <span class="xhhao-com-link-card-icon" aria-hidden="true">
            <ContentWidgetIcon {customIcon} {builtInIcon} />
          </span>
        {/if}
        <span class="xhhao-com-link-card-label">{resolvedLabel}</span>
        {#if hostLabel}
          <span class="xhhao-com-link-card-host">{hostLabel}</span>
        {/if}
        <span class="xhhao-com-link-card-arrow" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>
        </span>
      </span>
    </span>
    {#if hasMedia}
      <span class="xhhao-com-link-card-media">
        <img
          src={imageUrl}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          onerror={() => (failedImageUrl = imageUrl)}
        />
      </span>
    {/if}
  </a>
{/if}
