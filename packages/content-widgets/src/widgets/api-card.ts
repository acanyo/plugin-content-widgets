import "../styles/base.scss";
import "../styles/content-components/_api-card.scss";
import ApiCard from "../components/ApiCard.svelte";
import { directSubItems, textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { parseBooleanAttr, parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-api-card";

export function mount(element: HTMLElement) {
  const params = directSubItems(element, "xhhao-com-api-param", tag).map((item) => ({
    name: item.getAttribute("name") || "",
    in: item.getAttribute("in") || "query",
    type: item.getAttribute("type") || "string",
    required: parseBooleanAttr(item, "required"),
    description: textContent(item).trim(),
  }));

  return mountComponent(element, ApiCard, {
    ...parseProps(element),
    params,
  });
}
