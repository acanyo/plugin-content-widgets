import "../styles/base.scss";
import "../styles/content-components/_audio-card.scss";
import AudioCard from "../components/AudioCard.svelte";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-audio-card";

export function mount(element: HTMLElement) {
  return mountComponent(
    element,
    AudioCard,
    parseProps(element, { booleans: ["loop"] }),
  );
}
