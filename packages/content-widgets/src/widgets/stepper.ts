import "../styles/base.scss";
import "../styles/content-components/_stepper.scss";
import Stepper from "../components/Stepper.svelte";
import { directSubItems, innerHtml } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";

export const tag = "xhhao-com-stepper";

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-step", tag).map((item) => ({
    title: item.getAttribute("title") || "",
    content: innerHtml(item),
  }));
  return mountComponent(element, Stepper, { items });
}
