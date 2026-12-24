const HEX_COLOR = /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i;
const SAFE_HREF = /^(?:https?:\/\/|mailto:|tel:|#|\/(?!\/))/i;
const SAFE_RESOURCE_URL = /^(?:https?:\/\/|\/(?!\/))/i;
const SAFE_IMAGE = /^(?:https?:)?\/\/|^\//i;
const NUMERIC_CSS_SIZE = /^\d+(?:\.\d+)?$/;
const SAFE_CSS_SIZE =
  /^(?:\d+(?:\.\d+)?(?:px|%|em|rem|vw|vh|dvh|svh|ch|vmin|vmax)|auto|fit-content|max-content|min-content)$/i;
const APPEARANCES = new Set(["auto", "light", "dark", "custom"]);

export type ContentWidgetAppearance = "auto" | "light" | "dark" | "custom";

function normalizeString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

export function safeColor(value: string | undefined, fallback: string) {
  const normalized = normalizeString(value);
  return HEX_COLOR.test(normalized) ? normalized : fallback;
}

export function safeOptionalColor(value: string | undefined) {
  const normalized = normalizeString(value);
  return HEX_COLOR.test(normalized) ? normalized : undefined;
}

export function safeHref(value: string | undefined) {
  const normalized = normalizeString(value);
  return SAFE_HREF.test(normalized) ? normalized : "#";
}

export function safeOptionalHref(value: string | undefined) {
  const normalized = normalizeString(value);
  return SAFE_HREF.test(normalized) ? normalized : "";
}

export function safeResourceUrl(value: string | undefined) {
  const normalized = normalizeString(value);
  return SAFE_RESOURCE_URL.test(normalized) ? normalized : "";
}

export function safeImage(value: string | undefined) {
  const normalized = normalizeString(value);
  return SAFE_IMAGE.test(normalized) ? normalized : "";
}

export function safeCssSize(value: string | number | undefined) {
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? `${value}px` : undefined;
  }

  const normalized = normalizeString(value);
  if (!normalized) {
    return undefined;
  }

  if (NUMERIC_CSS_SIZE.test(normalized)) {
    return `${normalized}px`;
  }

  return SAFE_CSS_SIZE.test(normalized) ? normalized : undefined;
}

export function safeAppearance(
  value: string | undefined,
  fallback: ContentWidgetAppearance = "custom",
): ContentWidgetAppearance {
  const normalized = normalizeString(value).toLowerCase();
  return APPEARANCES.has(normalized) ? (normalized as ContentWidgetAppearance) : fallback;
}
