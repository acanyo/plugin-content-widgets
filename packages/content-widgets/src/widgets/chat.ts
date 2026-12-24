import "../styles/base.scss";
import "../styles/content-components/_chat.scss";
import Chat from "../components/Chat.svelte";
import { directSubItems, innerHtml } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseBooleanAttr } from "../mount/parseProps";

export const tag = "xhhao-com-chat";

export function mount(element: HTMLElement) {
  const items = directSubItems(element, "xhhao-com-chat-item", tag).map((item) => ({
    name: item.getAttribute("name") || "",
    avatar: item.getAttribute("avatar") || undefined,
    badge: item.getAttribute("badge") || undefined,
    content: innerHtml(item),
    self: parseBooleanAttr(item, "self"),
    system: parseBooleanAttr(item, "system"),
  }));
  return mountComponent(element, Chat, { items });
}
