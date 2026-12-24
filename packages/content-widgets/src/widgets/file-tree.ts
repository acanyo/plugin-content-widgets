import "../styles/base.scss";
import "../styles/content-components/_file-tree.scss";
import FileTree from "../components/FileTree.svelte";
import { textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-file-tree";

export function mount(element: HTMLElement) {
  return mountComponent(element, FileTree, {
    ...parseProps(element, { booleans: ["defaultOpen", "compact"] }),
    content: textContent(element),
  });
}
