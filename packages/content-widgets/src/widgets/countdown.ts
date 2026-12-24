import "../styles/base.scss";
import "../styles/content-components/_countdown.scss";
import Countdown from "../components/Countdown.svelte";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-countdown";

export function mount(element: HTMLElement) {
  return mountComponent(
    element,
    Countdown,
    parseProps(element, { booleans: ["showSeconds", "compact"] }),
  );
}
