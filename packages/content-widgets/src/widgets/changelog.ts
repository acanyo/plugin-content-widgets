import "../styles/base.scss";
import "../styles/content-components/_changelog.scss";
import Changelog from "../components/Changelog.svelte";
import { directSubItems, textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-changelog";

type ChangelogItemType = "added" | "fixed" | "changed" | "breaking" | "removed" | "perf";

const VALID_TYPES = new Set<ChangelogItemType>([
  "added",
  "fixed",
  "changed",
  "breaking",
  "removed",
  "perf",
]);

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-changelog-item", tag).map((item) => {
    const rawType = (item.getAttribute("type") || "added").trim().toLowerCase() as ChangelogItemType;
    return {
      type: VALID_TYPES.has(rawType) ? rawType : ("added" as const),
      text: textContent(item).trim(),
    };
  });

  return mountComponent(element, Changelog, {
    ...parseProps(element),
    items,
  });
}
