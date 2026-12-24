import DOMPurify from "dompurify";
import { registerSyncSvgSanitizer } from "./svgSanitizerBridge";

const DANGEROUS_EMBED_TAGS = [
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "form",
  "link",
  "meta",
];

const UNSAFE_SVG_TAGS = [
  ...DANGEROUS_EMBED_TAGS,
  "a",
  "animate",
  "animateMotion",
  "animateTransform",
  "foreignObject",
  "image",
  "set",
  "use",
];

const WIDGET_CUSTOM_ELEMENTS = {
  tagNameCheck: /^xhhao-com-[a-z0-9-]+$/i,
  attributeNameCheck: (attr: string) =>
    /^[a-z][a-z0-9-]*$/i.test(attr) && !/^on/i.test(attr),
  allowCustomizedBuiltInElements: false,
};

export function sanitizeMarkdownHtml(value: string) {
  return String(
    DOMPurify.sanitize(value, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: DANGEROUS_EMBED_TAGS,
      FORBID_ATTR: ["style"],
      CUSTOM_ELEMENT_HANDLING: WIDGET_CUSTOM_ELEMENTS,
    }),
  );
}

export function sanitizeWidgetHtml(value: string) {
  return String(
    DOMPurify.sanitize(value, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: DANGEROUS_EMBED_TAGS,
      CUSTOM_ELEMENT_HANDLING: WIDGET_CUSTOM_ELEMENTS,
    }),
  );
}

export function sanitizeCustomSvg(value: string) {
  const sanitized = String(
    DOMPurify.sanitize(value, {
      USE_PROFILES: { svg: true, svgFilters: true },
      FORBID_TAGS: UNSAFE_SVG_TAGS,
      FORBID_ATTR: ["style", "href", "xlink:href"],
    }),
  ).trim();

  return /^<svg(?:\s|>)/i.test(sanitized) ? sanitized : "";
}

registerSyncSvgSanitizer(sanitizeCustomSvg);
