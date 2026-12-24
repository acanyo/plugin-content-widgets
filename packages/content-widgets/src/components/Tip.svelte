<script lang="ts">
  let { tip = "", content = "" }: { tip?: string; content?: string } = $props();
  let open = $state(false);
  let hasTip = $derived(typeof tip === "string" && tip.trim() !== "");

  function toggle() {
    if (!hasTip) {
      return;
    }
    open = !open;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (!hasTip) {
      return;
    }
    if (event.key === "Escape") {
      open = false;
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      open = !open;
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<span
  class={`xhhao-com-tip${open ? " xhhao-com-tip-open" : ""}`}
  role={hasTip ? "button" : undefined}
  tabindex={hasTip ? 0 : undefined}
  aria-expanded={hasTip ? open : undefined}
  onclick={toggle}
  onkeydown={handleKeydown}
  onblur={() => (open = false)}
><span class="xhhao-com-tip-trigger">{@html content}</span>{#if hasTip}<span class="xhhao-com-tip-bubble" role="tooltip">{tip}</span>{/if}</span>
