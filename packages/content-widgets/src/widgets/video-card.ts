import "../styles/base.scss";
import "../styles/content-components/_video-card.scss";
import VideoCard from "../components/VideoCard.svelte";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-video-card";

export function mount(element: HTMLElement) {
  return mountComponent(
    element,
    VideoCard,
    parseProps(element, { booleans: ["autoplay", "loop", "muted"] }),
  );
}
