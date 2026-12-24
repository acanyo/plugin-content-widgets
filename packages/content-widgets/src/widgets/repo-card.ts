import "../styles/base.scss";
import "../styles/content-components/_repo-card.scss";
import RepoCard from "../components/RepoCard.svelte";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-repo-card";

export function mount(element: HTMLElement) {
  return mountComponent(element, RepoCard, parseProps(element));
}
