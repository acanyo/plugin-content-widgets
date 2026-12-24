import "../styles/base.scss";
import "../styles/content-components/_image-compare.scss";
import ImageCompare from "../components/ImageCompare.svelte";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-image-compare";

export function mount(element: HTMLElement) {
  return mountComponent(
    element,
    ImageCompare,
    parseProps(element, { numbers: ["initial"] }),
  );
}
