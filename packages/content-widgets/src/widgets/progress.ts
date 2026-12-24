import "../styles/base.scss";
import "../styles/content-components/_progress.scss";
import Progress from "../components/Progress.svelte";
import { mountComponent } from "../mount/mountSvelte";
import { asBoolean, asNumber, asString, parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-progress";

export function mount(element: HTMLElement) {
  const props = parseProps(element, { booleans: ["showPercent"], numbers: ["value", "max"] });
  return mountComponent(element, Progress, {
    value: asNumber(props.value),
    max: asNumber(props.max, 100),
    color: asString(props.color, undefined),
    label: asString(props.label, undefined),
    showPercent: asBoolean(props.showPercent, true),
  });
}
