import type { XhhaoComContentWidgetsApi } from "../index";
import type { WidgetModule } from "../widgets/types";
import { widgetLoaders } from "./registry";

const tags = Object.keys(widgetLoaders);
const tagSet = new Set(tags);
const selector = tags.join(",");

const moduleCache = new Map<string, Promise<WidgetModule>>();
const elementTasks = new WeakMap<Element, Promise<void>>();

function handleIntersect(entries: IntersectionObserverEntry[], observer: IntersectionObserver) {
  for (const entry of entries) {
    if (!entry.isIntersecting) {
      continue;
    }
    observer.unobserve(entry.target);
    void mountElement(entry.target as HTMLElement).catch((error) =>
      reportMountError(entry.target as HTMLElement, error),
    );
  }
}

const observer =
  typeof IntersectionObserver === "undefined"
    ? null
    : new IntersectionObserver(handleIntersect, { rootMargin: "200px 0px" });

function loadWidget(tag: string): Promise<WidgetModule> {
  let cached = moduleCache.get(tag);
  if (!cached) {
    cached = widgetLoaders[tag]().catch((error) => {
      moduleCache.delete(tag);
      throw error;
    });
    moduleCache.set(tag, cached);
  }
  return cached;
}

function findTopLevelWidgets(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll(selector)).filter((node): node is HTMLElement => {
    if (!(node instanceof HTMLElement)) {
      return false;
    }
    let parent = node.parentElement;
    while (parent && parent !== root) {
      if (tagSet.has(parent.tagName.toLowerCase())) {
        return false;
      }
      parent = parent.parentElement;
    }
    return true;
  });
}

function mountElement(element: HTMLElement): Promise<void> {
  const existing = elementTasks.get(element);
  if (existing) {
    return existing;
  }
  const task = doMount(element).catch((error) => {
    elementTasks.delete(element);
    throw error;
  });
  elementTasks.set(element, task);
  return task;
}

async function doMount(element: HTMLElement): Promise<void> {
  const tag = element.tagName.toLowerCase();
  if (!widgetLoaders[tag]) {
    return;
  }

  observer?.unobserve(element);

  if (!element.isConnected) {
    return;
  }
  const widget = await loadWidget(tag);
  if (!element.isConnected) {
    return;
  }

  // 先挂载父容器，再递归挂载插槽内的子组件，避免 innerHTML 序列化销毁子组件的事件与状态
  const mounted = widget.mount(element);
  if (!mounted?.wrapper.isConnected) {
    return;
  }

  const nested = findTopLevelWidgets(mounted.wrapper);
  await Promise.all(
    nested.map((child) =>
      mountElement(child).catch((error) => reportMountError(child, error)),
    ),
  );
}

function reportMountError(element: HTMLElement, error: unknown) {
  if (element.isConnected) {
    element.style.visibility = "visible";
  }
  console.warn("[content-widgets] failed to mount widget", error);
}

function scan(root: ParentNode = document) {
  for (const element of findTopLevelWidgets(root)) {
    if (elementTasks.has(element)) {
      continue;
    }
    if (observer) {
      observer.observe(element);
    } else {
      void mountElement(element).catch((error) => reportMountError(element, error));
    }
  }
}

function scanWhenReady() {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => scan(), { once: true });
    return;
  }
  scan();
}

const api: XhhaoComContentWidgetsApi = {
  mount: (root: ParentNode = document) => scan(root),
};

window.XhhaoComContentWidgets = api;
document.addEventListener("pjax:complete", () => scan());
scanWhenReady();
