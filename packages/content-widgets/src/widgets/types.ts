import type { MountedWidget } from "../mount/mountSvelte";

export interface WidgetModule {
  tag: string;
  mount: (element: HTMLElement) => MountedWidget | void;
}
