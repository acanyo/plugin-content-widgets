<script lang="ts">
  import { onDestroy } from "svelte";
  import { copyText } from "./clipboard";
  import { checkIcon, copyIcon } from "./icons/copyIcons";

  export interface CommandItem {
    prompt?: string;
    content: string;
  }

  let { title = "", commands = [] }: { title?: string; commands?: CommandItem[] } = $props();
  let status = $state<"idle" | "copied" | "failed">("idle");
  let copiedLineIndex = $state<number | null>(null);
  let groupTimer: number | undefined;
  let lineTimer: number | undefined;

  let commandText = $derived(commands.map((item) => item.content).filter(Boolean).join("\n"));
  let statusText = $derived(
    status === "copied" ? "已复制" : status === "failed" ? "复制失败" : "复制",
  );

  async function copyAll() {
    if (!commandText) {
      return;
    }

    const ok = await copyText(commandText);
    status = ok ? "copied" : "failed";
    if (groupTimer !== undefined) {
      window.clearTimeout(groupTimer);
    }
    groupTimer = window.setTimeout(() => {
      status = "idle";
      groupTimer = undefined;
    }, 2000);
  }

  async function copyLine(index: number, content: string) {
    if (!content) {
      return;
    }

    const ok = await copyText(content);
    if (!ok) {
      return;
    }
    copiedLineIndex = index;
    if (lineTimer !== undefined) {
      window.clearTimeout(lineTimer);
    }
    lineTimer = window.setTimeout(() => {
      copiedLineIndex = null;
      lineTimer = undefined;
    }, 2000);
  }

  onDestroy(() => {
    if (groupTimer !== undefined) {
      window.clearTimeout(groupTimer);
    }
    if (lineTimer !== undefined) {
      window.clearTimeout(lineTimer);
    }
  });
</script>

<div class="xhhao-com-command-group">
  <div class="xhhao-com-command-group-head">
    {#if title}<strong>{title}</strong>{/if}
    <button
      class="xhhao-com-command-group-copy-all"
      type="button"
      onclick={copyAll}
      aria-label="复制命令组"
    >
      <span class="xhhao-com-command-group-copy-icon" aria-hidden="true">{@html status === "copied" ? checkIcon : copyIcon}</span>
      <span aria-live="polite">{statusText}</span>
    </button>
  </div>
  <div class="xhhao-com-command-group-body">
    {#each commands as item, index}
      <code class="xhhao-com-command-line">
        {#if item.prompt}<span>{item.prompt}</span>{/if}
        <b>{item.content}</b>
        {#if item.content}
          <button
            class="xhhao-com-command-line-copy"
            type="button"
            onclick={() => copyLine(index, item.content)}
            aria-label={copiedLineIndex === index ? "已复制该行命令" : "复制该行命令"}
            title={copiedLineIndex === index ? "已复制" : "复制"}
          >
            <span class="xhhao-com-command-group-copy-icon" aria-hidden="true">{@html copiedLineIndex === index ? checkIcon : copyIcon}</span>
          </button>
        {/if}
      </code>
    {/each}
  </div>
</div>
