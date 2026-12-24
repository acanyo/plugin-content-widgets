import "../styles/base.scss";
import "../styles/content-components/_timeline.scss";
import Timeline from "../components/Timeline.svelte";
import { directSubItems, innerHtml } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";

export const tag = "xhhao-com-timeline";

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-timeline-item", tag).map((item) => ({
    time: item.getAttribute("time") || "",
    content: innerHtml(item),
  }));
  return mountComponent(element, Timeline, { items });
}
