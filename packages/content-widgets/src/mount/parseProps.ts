export type ParsedProps = Record<string, string | number | boolean>;

export interface ParsePropsOptions {
  booleans?: readonly string[];
  numbers?: readonly string[];
}

export function parseProps(
  element: HTMLElement,
  options: ParsePropsOptions = {},
): ParsedProps {
  const props: ParsedProps = {};
  const booleanSet = options.booleans ? new Set(options.booleans) : undefined;
  const numberSet = options.numbers ? new Set(options.numbers) : undefined;

  for (const attr of Array.from(element.attributes)) {
    const key = toCamelCase(attr.name);
    const raw = attr.value;

    if (booleanSet?.has(key)) {
      const parsed = parseBooleanValue(raw, attr.name);
      if (parsed !== undefined) {
        props[key] = parsed;
      }
      continue;
    }

    if (numberSet?.has(key)) {
      const parsed = parseNumberValue(raw);
      if (parsed !== undefined) {
        props[key] = parsed;
      }
      continue;
    }

    if (raw !== "") {
      props[key] = raw;
    }
  }

  return props;
}

export function parseBooleanAttr(
  element: Element,
  name: string,
  fallback = false,
): boolean {
  if (!element.hasAttribute(name)) {
    return fallback;
  }

  const parsed = parseBooleanValue(element.getAttribute(name) ?? "", name);
  return parsed ?? fallback;
}

export function asString(value: ParsedProps[string], fallback?: string): string;
export function asString(value: ParsedProps[string], fallback: undefined): string | undefined;
export function asString(value: ParsedProps[string], fallback?: string): string | undefined {
  if (value === undefined || value === null || typeof value === "boolean") {
    return fallback;
  }

  return String(value);
}

export function asNumber(value: ParsedProps[string], fallback = 0): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }

  if (typeof value === "string") {
    const parsed = parseNumberValue(value);
    return parsed ?? fallback;
  }

  return fallback;
}

export function asBoolean(value: ParsedProps[string], fallback = false): boolean {
  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "string") {
    const parsed = parseBooleanValue(value);
    return parsed ?? fallback;
  }

  return fallback;
}

function parseBooleanValue(value: string, attrName?: string): boolean | undefined {
  const normalized = value.trim().toLowerCase();
  if (normalized === "" || normalized === "true") {
    return true;
  }

  if (attrName && normalized === attrName.toLowerCase()) {
    return true;
  }

  if (normalized === "false") {
    return false;
  }

  return undefined;
}

function parseNumberValue(value: string): number | undefined {
  const normalized = value.trim();
  if (normalized === "") {
    return undefined;
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toCamelCase(value: string): string {
  return value.replace(/-([a-z])/g, (_match, char: string) => char.toUpperCase());
}
