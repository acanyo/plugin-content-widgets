import "../styles/base.scss";
import "../styles/content-components/_download-card.scss";
import DownloadCard from "../components/DownloadCard.svelte";
import { directSubItems, textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseBooleanAttr, parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-download-card";

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-download-item", tag).map((item) => ({
    label: item.getAttribute("label") || textContent(item).trim() || "下载",
    href: item.getAttribute("href") || "",
    code: item.getAttribute("code") || undefined,
    primary: parseBooleanAttr(item, "primary"),
  }));

  return mountComponent(element, DownloadCard, {
    ...parseProps(element),
    items,
  });
}
