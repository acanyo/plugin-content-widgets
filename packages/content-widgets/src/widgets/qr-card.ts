import "../styles/base.scss";
import "../styles/content-components/_qr-card.scss";
import QrCard from "../components/QrCard.svelte";
import { directSubItems, textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-qr-card";

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-qr-item", tag).map((item) => ({
    label: item.getAttribute("label") || "",
    tip: item.getAttribute("tip") || textContent(item).trim() || undefined,
    image: item.getAttribute("image") || undefined,
    badge: item.getAttribute("badge") || undefined,
  }));

  return mountComponent(element, QrCard, {
    ...parseProps(element),
    items,
  });
}
