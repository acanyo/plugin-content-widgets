export function innerHtml(element: Element): string {
  return element.innerHTML;
}

export function textContent(element: Element): string {
  return element.textContent || "";
}

export function directSubItems(
  element: HTMLElement,
  itemTag: string,
  containerTag: string,
): HTMLElement[] {
  return Array.from(element.querySelectorAll<HTMLElement>(itemTag)).filter(
    (item) => item.closest(containerTag) === element,
  );
}

export function splitCsv(value: unknown): string[] {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
