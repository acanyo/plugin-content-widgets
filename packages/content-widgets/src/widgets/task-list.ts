import "../styles/base.scss";
import "../styles/content-components/_task-list.scss";
import TaskList from "../components/TaskList.svelte";
import { directSubItems, innerHtml } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseBooleanAttr } from "../mount/parseProps";

export const tag = "xhhao-com-task-list";

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-task", tag).map((item) => ({
    checked: parseBooleanAttr(item, "checked"),
    content: innerHtml(item),
  }));
  return mountComponent(element, TaskList, { items });
}
