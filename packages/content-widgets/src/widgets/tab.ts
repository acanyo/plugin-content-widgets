import "../styles/base.scss";
import "../styles/content-components/_tabs.scss";
import Tab from "../components/Tab.svelte";
import { directSubItems, innerHtml, splitCsv } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { asBoolean, asNumber, parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-tab";

export function mount(element: HTMLElement) {
  const props = parseProps(element, { booleans: ["center"], numbers: ["active"] });
  const csvTabs = splitCsv(props.tabs);
  const panelElements = directSubItems(element, "xhhao-com-tab-panel", tag);
  const panels = panelElements.map((panel) => ({
    content: innerHtml(panel),
  }));
  const tabs = panelElements.length
    ? panelElements.map(
        (panel, index) => panel.getAttribute("title")?.trim() || csvTabs[index] || `标签 ${index + 1}`,
      )
    : csvTabs;
  return mountComponent(element, Tab, {
    tabs,
    panels,
    center: asBoolean(props.center),
    active: asNumber(props.active, 1),
  });
}
