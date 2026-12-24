import "../styles/base.scss";
import "../styles/content-components/_command-group.scss";
import CommandGroup from "../components/CommandGroup.svelte";
import { directSubItems, textContent } from "../mount/html";
import { mountComponent } from "../mount/mountSvelte";
import { asString, parseProps } from "../mount/parseProps";

export const tag = "xhhao-com-command-group";

export function mount(element: HTMLElement) {
  const props = parseProps(element);
  const commands = directSubItems(element, "xhhao-com-command", tag).map((item) => {
    const rawPrompt = item.getAttribute("prompt");
    const prompt =
      rawPrompt === null
        ? "$"
        : rawPrompt.trim().toLowerCase() === "false"
          ? ""
          : rawPrompt;
    return {
      prompt,
      content: textContent(item).trim(),
    };
  });
  return mountComponent(element, CommandGroup, { title: asString(props.title, ""), commands });
}
