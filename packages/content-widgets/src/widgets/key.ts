import "../styles/base.scss";
import "../styles/content-components/_key.scss";
import Key from "../components/Key.svelte";
import { textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-key";

export function mount(element: HTMLElement) {
  const props = parseProps(element, { booleans: ["cmd", "ctrl", "shift", "alt"] });
  const fallbackText = textContent(element).trim();
  const hasExplicitKey =
    props.text !== undefined ||
    props.code !== undefined ||
    props.cmd ||
    props.ctrl ||
    props.shift ||
    props.alt;
  return mountComponent(
    element,
    Key,
    hasExplicitKey || !fallbackText ? props : { ...props, text: fallbackText },
    true,
  );
}
