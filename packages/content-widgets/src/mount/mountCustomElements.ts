import { widgets } from "../widgets";

const widgetByTag = new Map(widgets.map((widget) => [widget.tag, widget]));
const widgetSelector = widgets.map((widget) => widget.tag).join(",");

function findTopLevelWidgets(container: ParentNode): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(widgetSelector)).filter((element) => {
    let parent = element.parentElement;
    while (parent && parent !== container) {
      if (widgetByTag.has(parent.tagName.toLowerCase())) {
        return false;
      }
      parent = parent.parentElement;
    }
    return true;
  });
}

export function mountCustomElements(root: ParentNode = document): () => void {
  const cleanups: Array<() => void> = [];

  const mountTree = (container: ParentNode) => {
    for (const element of findTopLevelWidgets(container)) {
      if (!element.isConnected) {
        continue;
      }

      const widget = widgetByTag.get(element.tagName.toLowerCase());
      if (!widget) {
        continue;
      }

      const mounted = widget.mount(element);
      if (mounted) {
        cleanups.push(mounted.unmount);
        mountTree(mounted.wrapper);
      }
    }
  };

  mountTree(root);

  return () => {
    for (let index = cleanups.length - 1; index >= 0; index -= 1) {
      cleanups[index]();
    }
  };
}
