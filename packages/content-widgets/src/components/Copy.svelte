<script lang="ts">
  import { onDestroy } from "svelte";
  import { copyText } from "./clipboard";
  import { checkIcon, copyIcon } from "./icons/copyIcons";

  let { code = "", prompt = "$" }: { code?: string; prompt?: string | boolean } = $props();
  let status = $state<"idle" | "copied" | "failed">("idle");
  let resetTimer: number | undefined;

  let showPrompt = $derived(typeof prompt === "string" && prompt !== "");
  let statusText = $derived(
    status === "copied" ? "已复制" : status === "failed" ? "复制失败" : "复制",
  );

  async function copyCode() {
    if (!code) {
      return;
    }

    const ok = await copyText(code);
    status = ok ? "copied" : "failed";
    if (resetTimer !== undefined) {
      window.clearTimeout(resetTimer);
    }
    resetTimer = window.setTimeout(() => {
      status = "idle";
      resetTimer = undefined;
    }, 2000);
  }

  onDestroy(() => {
    if (resetTimer !== undefined) {
      window.clearTimeout(resetTimer);
    }
  });
</script>

<code class="xhhao-com-copy">
  {#if showPrompt}
    <span class="xhhao-com-copy-prompt">{prompt}</span>
  {/if}
  <span class="xhhao-com-copy-code">{code}</span>
  <button
    class="xhhao-com-copy-btn"
    type="button"
    onclick={copyCode}
    aria-label={statusText}
    title={statusText}
  >
    <span class="xhhao-com-copy-icon" aria-hidden="true">{@html status === "copied" ? checkIcon : copyIcon}</span>
    <span class="xhhao-com-copy-status" aria-live="polite">{statusText}</span>
  </button>
</code>
