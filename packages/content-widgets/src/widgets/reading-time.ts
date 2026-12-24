import "../styles/base.scss";
import "../styles/content-components/_reading-time.scss";
import ReadingTime from "../components/ReadingTime.svelte";
import { textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { asNumber, parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-reading-time";

const ARTICLE_SELECTORS =
  "article, main, .post-content, .article-content, .entry-content, .markdown-body, .prose";

function extractArticleText(element: HTMLElement): string {
  const container = element.closest(ARTICLE_SELECTORS);
  if (!container) {
    return "";
  }

  const clone = container.cloneNode(true) as HTMLElement;
  clone
    .querySelectorAll("script, style, noscript, xhhao-com-reading-time, .xhhao-com-reading-time")
    .forEach((node) => node.remove());
  return clone.textContent || "";
}

export function mount(element: HTMLElement) {
  const props = parseProps(element, { numbers: ["minutes", "words"] });
  const inlineText = textContent(element).trim();
  const hasExplicitMetrics = props.minutes !== undefined || props.words !== undefined;
  const content = inlineText || (hasExplicitMetrics ? "" : extractArticleText(element));

  return mountComponent(
    element,
    ReadingTime,
    {
      ...props,
      minutes: props.minutes !== undefined ? asNumber(props.minutes) : undefined,
      words: props.words !== undefined ? asNumber(props.words) : undefined,
      content,
    },
    true,
  );
}
