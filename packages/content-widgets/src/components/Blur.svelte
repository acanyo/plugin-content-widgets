<script lang="ts">
  let { content = "" }: { content?: string } = $props();
  let revealed = $state(false);

  function toggle() {
    revealed = !revealed;
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      revealed = !revealed;
    }
  }
</script>

<span
  class={`xhhao-com-blur${revealed ? " xhhao-com-blur-revealed" : ""}`}
  role="button"
  tabindex="0"
  aria-pressed={revealed}
  aria-label={revealed ? "隐藏模糊内容" : "显示模糊内容"}
  onclick={toggle}
  onkeydown={handleKeydown}
>{@html content}</span>
