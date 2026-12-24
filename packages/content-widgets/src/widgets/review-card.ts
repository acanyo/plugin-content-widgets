import "../styles/base.scss";
import "../styles/content-components/_review-card.scss";
import ReviewCard from "../components/ReviewCard.svelte";
import { directSubItems, textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-review-card";

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-review-item", tag).map((item) => ({
    type: item.getAttribute("type") === "con" ? ("con" as const) : ("pro" as const),
    text: textContent(item).trim(),
  }));

  return mountComponent(element, ReviewCard, {
    ...parseProps(element, { numbers: ["score", "maxScore"] }),
    items,
  });
}
